package careease.store;

import careease.exception.DataFileException;
import careease.model.Medication;
import careease.model.Reminder;

/**
 * The user's medications (medications.txt) and their reminder times (reminders.txt).
 * Plain array + counter; ids keep increasing so a deleted id is never reused.
 */
public class MedicationBook extends TextFileStore {
    public static final int MAX = 50;

    private Medication[] meds = new Medication[MAX];
    private int count;
    private int nextMedId = 1;
    private int nextReminderId = 1;
    private final ReminderFile reminderFile;

    public MedicationBook(String folder) {
        super(folder + "/medications.txt");
        reminderFile = new ReminderFile(folder + "/reminders.txt");
    }

    public int size() { return count; }
    public Medication get(int index) { return meds[index]; }
    public boolean isFull() { return count == MAX; }
    public int newMedicationId() { return nextMedId++; }
    public int newReminderId() { return nextReminderId++; }

    public void add(Medication m) {
        meds[count++] = m;
    }

    public Medication findById(int id) {
        for (int i = 0; i < count; i++) {
            if (meds[i].getId() == id) {
                return meds[i];
            }
        }
        return null;
    }

    /** Finds a reminder in any medication. */
    public Reminder findReminder(int reminderId) {
        for (int i = 0; i < count; i++) {
            Reminder r = meds[i].findReminder(reminderId);
            if (r != null) {
                return r;
            }
        }
        return null;
    }

    public boolean remove(int id) {
        for (int i = 0; i < count; i++) {
            if (meds[i].getId() == id) {
                for (int k = i; k < count - 1; k++) {
                    meds[k] = meds[k + 1];
                }
                meds[--count] = null;
                return true;
            }
        }
        return false;
    }

    @Override
    protected String header() {
        return "# id|name|dosage|instructions|source   (dosage and instructions exactly as written)";
    }

    @Override
    protected void clear() {
        meds = new Medication[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        Medication m = Medication.fromLine(f);
        meds[count++] = m;
        nextMedId = Math.max(nextMedId, m.getId() + 1);
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = meds[i].toLine();
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }

    @Override
    public void load() throws DataFileException {
        super.load();
        reminderFile.load();
    }

    @Override
    public void save() throws DataFileException {
        super.save();
        reminderFile.save();
    }

    /** reminders.txt: one line per reminder, attached to its medication when loaded. */
    private class ReminderFile extends TextFileStore {
        ReminderFile(String path) {
            super(path);
        }

        @Override
        protected String header() {
            return "# id|medicationId|HH:mm|label|takenOn (date last marked taken, or empty)";
        }

        @Override
        protected void clear() {
            // reminders live inside their Medication objects, which the outer store already cleared
        }

        @Override
        protected void readRecord(String[] f) {
            Reminder r = Reminder.fromLine(f);
            Medication m = findById(r.getMedicationId());
            if (m != null) {
                m.addReminder(r);
            }
            nextReminderId = Math.max(nextReminderId, r.getId() + 1);
        }

        @Override
        protected int writeRecords(String[] out) {
            int n = 0;
            for (int i = 0; i < count; i++) {
                for (int k = 0; k < meds[i].getReminderCount(); k++) {
                    out[n++] = meds[i].getReminder(k).toLine();
                }
            }
            return n;
        }

        @Override
        protected int recordCapacity() {
            return count * Medication.MAX_REMINDERS;
        }
    }
}
