package careease.model;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** A clinic appointment the user wants to remember (read by the voice assistant). */
public class Appointment {
    private final int id;
    private final String title;
    private final String place;
    private final LocalDateTime when;
    private final String notes;
    private final int clinicId; // 0 = not booked through CareEase

    public Appointment(int id, String title, String place, LocalDateTime when, String notes) {
        this(id, title, place, when, notes, 0);
    }

    public Appointment(int id, String title, String place, LocalDateTime when, String notes, int clinicId) {
        this.id = id;
        this.title = title;
        this.place = place;
        this.when = when;
        this.notes = notes == null ? "" : notes;
        this.clinicId = clinicId;
    }

    public int getId() { return id; }
    public String getTitle() { return title; }
    public String getPlace() { return place; }
    public LocalDateTime getWhen() { return when; }
    public String getNotes() { return notes; }
    public int getClinicId() { return clinicId; }

    /** File format: id|title|place|yyyy-mm-ddThh:mm|notes|clinicId */
    public String toLine() {
        return id + "|" + title + "|" + place + "|" + when + "|" + notes + "|" + clinicId;
    }

    public static Appointment fromLine(String[] f) {
        return new Appointment(Integer.parseInt(f[0]), f[1], f[2], LocalDateTime.parse(f[3]), f.length > 4 ? f[4] : "",
                f.length > 5 ? Integer.parseInt(f[5]) : 0);
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("title", title).field("place", place)
                .field("when", when.toString()).field("notes", notes).field("clinicId", clinicId).endObject();
    }
}
