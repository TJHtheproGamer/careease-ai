package careease.push;

import careease.account.Account;
import careease.account.AccountService;
import careease.calendar.CalendarFile;
import careease.calendar.CalendarItem;
import careease.core.CareEaseSystem;
import careease.exception.DataFileException;
import careease.store.PushBook;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/**
 * Pop-up reminders without the person adding anything by hand. Once a minute it looks at every subscribed device,
 * builds that person's to-do with the same CalendarItem classes the phone calendar file uses (each medicine time;
 * a day and an hour before each doctor visit), and sends a Web Push for every alert whose time has just come,
 * in the device's own time zone. Medicines already ticked as taken today are skipped.
 *
 * The web server handles one request at a time; this thread takes the same lock before reading anyone's data.
 */
public class ReminderScheduler {
    private static final DateTimeFormatter HM = DateTimeFormatter.ofPattern("HH:mm");
    private static final String[] TOMORROW = {"Tomorrow at %s", "Esok pada %s", "明天 %s", "நாளை %s மணிக்கு"};
    private static final String[] IN_AN_HOUR = {"In 1 hour, at %s", "Dalam 1 jam, pada %s", "1小时后，%s", "1 மணி நேரத்தில், %s மணிக்கு"};
    private static final String[][] TEST = {
            {"Pop-up reminders are on", "You will get a pop-up like this at every medicine time and before each doctor visit."},
            {"Peringatan pop-up dihidupkan", "Anda akan menerima pop-up seperti ini pada setiap masa ubat dan sebelum setiap lawatan doktor."},
            {"弹出提醒已开启", "每到吃药时间和每次看诊前，您都会收到这样的提醒。"},
            {"பாப்-அப் நினைவூட்டல்கள் இயக்கப்பட்டன", "ஒவ்வொரு மருந்து நேரத்திலும் மருத்துவர் சந்திப்புக்கு முன்பும் இப்படி ஒரு நினைவூட்டல் வரும்."}};
    public static final int MAX_PER_TICK = 500;

    private final AccountService accounts;
    private final PushBook book;
    private final VapidKeys keys;
    private final Object lock;
    private Instant lastRun = Instant.now().minusSeconds(60);

    public ReminderScheduler(AccountService accounts, PushBook book, VapidKeys keys, Object lock) {
        this.accounts = accounts;
        this.book = book;
        this.keys = keys;
        this.lock = lock;
    }

    public PushBook getBook() { return book; }
    public VapidKeys getKeys() { return keys; }

    public void start() {
        Thread t = new Thread(this::loop, "pop-up reminders");
        t.setDaemon(true);
        t.start();
    }

    private void loop() {
        while (true) {
            try {
                long ms = System.currentTimeMillis();
                Thread.sleep(60_000 - ms % 60_000 + 2_000); // just after each new minute
                tick(Instant.now());
            } catch (InterruptedException e) {
                return;
            } catch (RuntimeException | DataFileException e) {
                System.out.println("Pop-up reminders: " + e.getMessage());
            }
        }
    }

    /** Sends everything that fell due since the last run. */
    public void tick(Instant now) throws DataFileException {
        PushSubscription[] to = new PushSubscription[MAX_PER_TICK];
        PushMessage[] what = new PushMessage[MAX_PER_TICK];
        int n;
        synchronized (lock) {
            n = collectDue(lastRun, now, to, what);
            lastRun = now;
        }
        if (n > 0) {
            System.out.println("Pop-up reminders: sending " + n);
        }
        send(to, what, n);
    }

    /**
     * Every alert with a time in (from, to], for every subscribed device. Fills the two arrays side by side and
     * returns how many. Call while holding the lock.
     */
    public int collectDue(Instant from, Instant to, PushSubscription[] outTo, PushMessage[] outWhat) throws DataFileException {
        int n = 0;
        for (int s = 0; s < book.size() && n < outTo.length; s++) {
            PushSubscription sub = book.get(s);
            Account a = accounts.getAccounts().findById(sub.getAccountId());
            if (a == null) {
                continue;
            }
            CareEaseSystem system = accounts.systemFor(a);
            ZoneId zone = sub.zone();
            LocalDateTime localNow = LocalDateTime.ofInstant(to, zone);
            CalendarFile todo = CalendarFile.build(system, "u" + a.getId(), null, sub.getLang(), localNow);
            for (int i = 0; i < todo.size() && n < outTo.length; i++) {
                if (todo.isDone(i)) {
                    continue;
                }
                CalendarItem item = todo.get(i);
                int[] alerts = item.alertsBefore();
                for (int k = 0; k < alerts.length && n < outTo.length; k++) {
                    Instant fire = item.start().minusMinutes(alerts[k]).atZone(zone).toInstant();
                    if (fire.isAfter(from) && !fire.isAfter(to)) {
                        outTo[n] = sub;
                        outWhat[n] = message(item, alerts[k], sub.getLang());
                        n++;
                    }
                }
            }
        }
        return n;
    }

    /** The pop-up for one alert: the same title as the calendar entry; for a visit, when it is. */
    public static PushMessage message(CalendarItem item, int minutesBefore, int lang) {
        String body = item.details();
        if (minutesBefore >= 12 * 60) {
            body = String.format(TOMORROW[lang], item.start().format(HM)) + "\n" + body;
        } else if (minutesBefore > 0) {
            body = String.format(IN_AN_HOUR[lang], item.start().format(HM)) + "\n" + body;
        }
        return new PushMessage(item.title(), body, item.openPath(),
                item.uid() + "-" + item.start().toLocalDate() + "-" + minutesBefore);
    }

    /** "Send a test": one pop-up to each of this person's devices; returns how many were accepted. */
    public int sendTest(int accountId, int lang) throws DataFileException {
        PushSubscription[] to = new PushSubscription[book.size()];
        PushMessage[] what = new PushMessage[book.size()];
        int n = 0;
        for (int i = 0; i < book.size(); i++) {
            if (book.get(i).getAccountId() == accountId) {
                to[n] = book.get(i);
                what[n++] = new PushMessage(TEST[lang][0], TEST[lang][1], "/dashboard", "careease-test");
            }
        }
        return send(to, what, n);
    }

    /** Sends outside the lock (the network can be slow), then forgets devices the push service says are gone. */
    private int send(PushSubscription[] to, PushMessage[] what, int n) throws DataFileException {
        int ok = 0;
        String[] gone = new String[n];
        int goneCount = 0;
        for (int i = 0; i < n; i++) {
            int status = WebPushSender.send(to[i], what[i], keys);
            if (WebPushSender.accepted(status)) {
                ok++;
            } else if (WebPushSender.gone(status)) {
                gone[goneCount++] = to[i].getEndpoint();
            }
        }
        if (goneCount > 0) {
            synchronized (lock) {
                for (int i = 0; i < goneCount; i++) {
                    book.remove(gone[i]);
                }
                book.save();
            }
        }
        return ok;
    }
}
