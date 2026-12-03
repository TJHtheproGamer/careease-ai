package careease.core;

import careease.model.Medication;
import careease.model.Reminder;
import careease.util.JsonBuilder;

import java.time.LocalTime;

/** One dose in today's schedule: a reminder, its medication, and its status right now. */
public class DoseEntry {
    private final Medication medication;
    private final Reminder reminder;
    private final String status;

    public DoseEntry(Medication medication, Reminder reminder, String status) {
        this.medication = medication;
        this.reminder = reminder;
        this.status = status;
    }

    public Medication getMedication() { return medication; }
    public Reminder getReminder() { return reminder; }
    public String getStatus() { return status; }
    public boolean isTaken() { return Reminder.TAKEN.equals(status); }
    public boolean isDue() { return Reminder.DUE.equals(status); }

    public String spokenTime() {
        return spoken(reminder.getTime());
    }

    /** 13:30 -> "1:30 PM" */
    public static String spoken(LocalTime t) {
        int h = t.getHour() % 12 == 0 ? 12 : t.getHour() % 12;
        return h + ":" + (t.getMinute() < 10 ? "0" : "") + t.getMinute() + (t.getHour() < 12 ? " AM" : " PM");
    }

    public void toJson(JsonBuilder j) {
        j.beginObject()
                .field("reminderId", reminder.getId())
                .field("medicationId", medication.getId())
                .field("medicationName", medication.getName())
                .field("dosage", medication.getDosage().isEmpty() ? null : medication.getDosage())
                .field("instructions", medication.getInstructions().isEmpty() ? null : medication.getInstructions())
                .field("time", reminder.getTime().toString())
                .field("label", reminder.getLabel().isEmpty() ? null : reminder.getLabel())
                .field("status", status)
                .endObject();
    }
}
