package careease.model;

import careease.util.JsonBuilder;

import java.time.LocalDate;
import java.time.LocalTime;

/** One daily reminder time for a medication. "Taken" is tracked per day with {@link #takenOn}. */
public class Reminder {
    public static final String TAKEN = "TAKEN";
    public static final String DUE = "DUE";
    public static final String UPCOMING = "UPCOMING";

    private final int id;
    private final int medicationId;
    private final LocalTime time;
    private final String label;
    private LocalDate takenOn;

    public Reminder(int id, int medicationId, LocalTime time, String label, LocalDate takenOn) {
        this.id = id;
        this.medicationId = medicationId;
        this.time = time;
        this.label = label == null ? "" : label;
        this.takenOn = takenOn;
    }

    /** Business rule: TAKEN if marked today, DUE once its time has passed, otherwise UPCOMING. */
    public String status(LocalDate today, LocalTime now) {
        if (today.equals(takenOn)) {
            return TAKEN;
        }
        return time.isAfter(now) ? UPCOMING : DUE;
    }

    public int getId() { return id; }
    public int getMedicationId() { return medicationId; }
    public LocalTime getTime() { return time; }
    public String getLabel() { return label; }
    public LocalDate getTakenOn() { return takenOn; }
    public void setTakenOn(LocalDate day) { takenOn = day; }

    /** File format: id|medicationId|HH:mm|label|takenOn (yyyy-mm-dd or empty) */
    public String toLine() {
        return id + "|" + medicationId + "|" + time + "|" + label + "|" + (takenOn == null ? "" : takenOn.toString());
    }

    public static Reminder fromLine(String[] f) {
        return new Reminder(Integer.parseInt(f[0]), Integer.parseInt(f[1]), LocalTime.parse(f[2]), f[3],
                f[4].isEmpty() ? null : LocalDate.parse(f[4]));
    }

    public void toJson(JsonBuilder j, LocalDate today) {
        j.beginObject().field("id", id).field("time", time.toString())
                .field("label", label.isEmpty() ? null : label).field("takenToday", today.equals(takenOn)).endObject();
    }
}
