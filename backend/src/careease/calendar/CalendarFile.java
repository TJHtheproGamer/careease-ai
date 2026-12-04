package careease.calendar;

import careease.core.CareEaseSystem;
import careease.core.DoseEntry;
import careease.model.Appointment;
import careease.store.AppointmentBook;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

/**
 * Turns today's to-do (every medicine time and every coming doctor visit) into one calendar file the phone can add.
 * The phone's own calendar then pops up the alerts, even when CareEase is closed and without SMS costs.
 */
public class CalendarFile {
    private static final DateTimeFormatter UTC = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");
    private static final String[] NAME = {"CareEase reminders", "Peringatan CareEase", "CareEase 提醒", "CareEase நினைவூட்டல்கள்"};
    private static final String[] FAMILY_NAME = {"CareEase: %s", "CareEase: %s", "CareEase：%s", "CareEase: %s"};

    private final CalendarItem[] items;
    /** true for a medicine time already ticked as taken today (pop-up reminders skip it). */
    private final boolean[] done;
    private int count;
    private final String name;

    private CalendarFile(int capacity, String name) {
        this.items = new CalendarItem[capacity];
        this.done = new boolean[capacity];
        this.name = name;
    }

    /**
     * @param key       makes the entry ids unique to this phone (the account, or the account plus the carer)
     * @param forPerson null for the older person's own phone; their name for a family carer's phone
     */
    public static CalendarFile build(CareEaseSystem system, String key, String forPerson, int lang, LocalDateTime now) {
        int l = MedicineTime.safeLang(lang);
        DoseEntry[] doses = system.todaySchedule();
        Appointment[] visits = new Appointment[AppointmentBook.MAX];
        int visitCount = system.upcomingAppointments(now, visits);
        CalendarFile f = new CalendarFile(doses.length + visitCount,
                forPerson == null ? NAME[l] : String.format(FAMILY_NAME[l], forPerson));
        for (int i = 0; i < doses.length; i++) {
            DoseEntry d = doses[i];
            String dosage = d.getMedication().getDosage();
            String medicine = d.getMedication().getName() + (dosage == null || dosage.isEmpty() ? "" : " " + dosage);
            f.add(new MedicineTime("careease-" + key + "-dose-" + d.getReminder().getId() + "@careease",
                    medicine, d.getMedication().getInstructions(), d.getReminder().getTime(), now.toLocalDate(), forPerson, l), d.isTaken());
        }
        for (int i = 0; i < visitCount; i++) {
            Appointment a = visits[i];
            f.add(new DoctorVisit("careease-" + key + "-visit-" + a.getId() + "@careease",
                    a.getTitle(), a.getPlace(), a.getNotes(), a.getWhen(), forPerson, l), false);
        }
        return f;
    }

    private void add(CalendarItem item, boolean alreadyDone) {
        done[count] = alreadyDone;
        items[count++] = item;
    }

    public boolean isDone(int i) { return done[i]; }

    public int size() { return count; }
    public CalendarItem get(int i) { return items[i]; }

    /** The whole file, ready to send with the type text/calendar. */
    public String text(LocalDateTime nowUtc) {
        String stamp = nowUtc.format(UTC);
        StringBuilder out = new StringBuilder();
        CalendarItem.line(out, "BEGIN:VCALENDAR");
        CalendarItem.line(out, "VERSION:2.0");
        CalendarItem.line(out, "PRODID:-//CareEase AI//Reminders//EN");
        CalendarItem.line(out, "CALSCALE:GREGORIAN");
        CalendarItem.line(out, "METHOD:PUBLISH");
        CalendarItem.line(out, "X-WR-CALNAME:" + CalendarItem.escape(name));
        for (int i = 0; i < count; i++) {
            items[i].write(out, stamp);
        }
        CalendarItem.line(out, "END:VCALENDAR");
        return out.toString();
    }

    public static LocalDateTime utcNow() {
        return LocalDateTime.now(ZoneOffset.UTC);
    }
}
