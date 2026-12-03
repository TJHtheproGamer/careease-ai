package careease.model;

import careease.util.JsonBuilder;

import java.time.LocalDate;

/**
 * A medication the user tracks. Dose and instructions are stored exactly as the user or prescription
 * wrote them: CareEase never calculates or changes a dose. Reminders live in a plain array, kept sorted by time.
 */
public class Medication {
    public static final int MAX_REMINDERS = 6;

    private final int id;
    private final String name;
    private final String dosage;
    private final String instructions;
    private final String source; // MANUAL or PRESCRIPTION
    private final Reminder[] reminders = new Reminder[MAX_REMINDERS];
    private int reminderCount;

    public Medication(int id, String name, String dosage, String instructions, String source) {
        this.id = id;
        this.name = name;
        this.dosage = dosage == null ? "" : dosage;
        this.instructions = instructions == null ? "" : instructions;
        this.source = source;
    }

    /** Adds a reminder, keeping the array in time order (insertion sort step). */
    public boolean addReminder(Reminder r) {
        if (reminderCount == MAX_REMINDERS) {
            return false;
        }
        int i = reminderCount - 1;
        while (i >= 0 && reminders[i].getTime().isAfter(r.getTime())) {
            reminders[i + 1] = reminders[i];
            i--;
        }
        reminders[i + 1] = r;
        reminderCount++;
        return true;
    }

    public Reminder findReminder(int reminderId) {
        for (int i = 0; i < reminderCount; i++) {
            if (reminders[i].getId() == reminderId) {
                return reminders[i];
            }
        }
        return null;
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public String getDosage() { return dosage; }
    public String getInstructions() { return instructions; }
    public String getSource() { return source; }
    public Reminder getReminder(int index) { return reminders[index]; }
    public int getReminderCount() { return reminderCount; }

    /** File format: id|name|dosage|instructions|source */
    public String toLine() {
        return id + "|" + name + "|" + dosage + "|" + instructions + "|" + source;
    }

    public static Medication fromLine(String[] f) {
        return new Medication(Integer.parseInt(f[0]), f[1], f[2], f[3], f.length > 4 ? f[4] : "MANUAL");
    }

    public void toJson(JsonBuilder j, LocalDate today) {
        j.beginObject().field("id", id).field("name", name)
                .field("dosage", dosage.isEmpty() ? null : dosage)
                .field("instructions", instructions.isEmpty() ? null : instructions)
                .field("source", source)
                .key("reminders").beginArray();
        for (int i = 0; i < reminderCount; i++) {
            reminders[i].toJson(j, today);
        }
        j.endArray().endObject();
    }
}
