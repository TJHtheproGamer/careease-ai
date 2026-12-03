package careease.store;

import careease.care.CaregiverAlert;
import careease.care.MissedDoseAlert;

import java.time.LocalDate;

/** caregiver_alerts.txt: the outbox of messages for caregivers, oldest first. When full the oldest is dropped. */
public class AlertLog extends TextFileStore {
    public static final int MAX = 200;

    private CaregiverAlert[] items = new CaregiverAlert[MAX];
    private int count;
    private int nextId = 1;

    public AlertLog(String folder) {
        super(folder + "/caregiver_alerts.txt");
    }

    public int newId() { return nextId++; }
    public int size() { return count; }

    public void add(CaregiverAlert a) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = a;
    }

    /** Newest first. */
    public CaregiverAlert newest(int index) {
        return items[count - 1 - index];
    }

    public CaregiverAlert findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
    }

    public int unseen() {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (!items[i].isSeen()) {
                n++;
            }
        }
        return n;
    }

    /** True when a missed-dose alert for this reminder was already made on that day. */
    public boolean missedAlreadySent(int reminderId, LocalDate day) {
        for (int i = 0; i < count; i++) {
            if (items[i] instanceof MissedDoseAlert && ((MissedDoseAlert) items[i]).getReminderId() == reminderId
                    && items[i].getTime().toLocalDate().equals(day)) {
                return true;
            }
        }
        return false;
    }

    @Override
    protected String header() {
        return "# TYPE|id|time|seen|recipients|...  EMERGENCY:note  MISSED_DOSE:reminderId|medicine|due  APPOINTMENT:clinic|when";
    }

    @Override
    protected void clear() {
        items = new CaregiverAlert[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        CaregiverAlert a = CaregiverAlert.fromLine(f);
        nextId = Math.max(nextId, a.getId() + 1);
        add(a);
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = items[i].toLine();
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
