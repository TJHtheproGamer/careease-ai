package careease.store;

import careease.model.Appointment;

import java.time.LocalDateTime;

/** appointments.txt: clinic appointments the user wants to remember. */
public class AppointmentBook extends TextFileStore {
    public static final int MAX = 30;

    private Appointment[] items = new Appointment[MAX];
    private int count;
    private int nextId = 1;

    public AppointmentBook(String folder) {
        super(folder + "/appointments.txt");
    }

    public void add(String title, String place, LocalDateTime when, String notes) {
        add(title, place, when, notes, 0);
    }

    /** Adds an appointment; when full the oldest one is dropped. */
    public Appointment add(String title, String place, LocalDateTime when, String notes, int clinicId) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        Appointment a = new Appointment(nextId++, title, place, when, notes, clinicId);
        items[count++] = a;
        return a;
    }

    public int size() { return count; }
    public Appointment get(int i) { return items[i]; }

    /**
     * Copies every appointment that has not happened yet into {@code out}, soonest first (insertion sort),
     * and returns how many were copied.
     */
    public int upcoming(LocalDateTime now, Appointment[] out) {
        int n = 0;
        for (int i = 0; i < count && n < out.length; i++) {
            Appointment a = items[i];
            if (!a.getWhen().isAfter(now)) {
                continue;
            }
            int k = n;
            while (k > 0 && out[k - 1].getWhen().isAfter(a.getWhen())) {
                out[k] = out[k - 1];
                k--;
            }
            out[k] = a;
            n++;
        }
        return n;
    }

    /** The soonest appointment that has not happened yet, or null. */
    public Appointment next(LocalDateTime now) {
        Appointment best = null;
        for (int i = 0; i < count; i++) {
            if (items[i].getWhen().isAfter(now) && (best == null || items[i].getWhen().isBefore(best.getWhen()))) {
                best = items[i];
            }
        }
        return best;
    }

    @Override
    protected String header() {
        return "# id|title|place|yyyy-mm-ddThh:mm|notes|clinicId (0 = added by hand)";
    }

    @Override
    protected void clear() {
        items = new Appointment[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        Appointment a = Appointment.fromLine(f);
        items[count++] = a;
        nextId = Math.max(nextId, a.getId() + 1);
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
