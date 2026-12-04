package careease.calendar;

import java.time.LocalDateTime;

/** A doctor visit: happens once, and the phone reminds a day before and an hour before. */
public class DoctorVisit extends CalendarItem {
    private static final String[] FOR = {"%s: %s", "%s: %s", "%s：%s", "%s: %s"};
    private static final String[] WHERE = {"Where: %s", "Di mana: %s", "地点：%s", "இடம்: %s"};

    private final String uid;
    private final String title;
    private final String place;
    private final String notes;
    private final LocalDateTime when;
    private final String forPerson;
    private final int lang;

    public DoctorVisit(String uid, String title, String place, String notes, LocalDateTime when, String forPerson, int lang) {
        this.uid = uid;
        this.title = title;
        this.place = place == null ? "" : place;
        this.notes = notes == null ? "" : notes;
        this.when = when;
        this.forPerson = forPerson;
        this.lang = lang;
    }

    @Override public String uid() { return uid; }

    @Override
    public String title() {
        return forPerson == null ? title : String.format(FOR[lang], forPerson, title);
    }

    @Override
    public String details() {
        String where = String.format(WHERE[lang], place);
        return notes.isEmpty() ? where : where + "\n" + notes;
    }

    @Override public LocalDateTime start() { return when; }
    @Override public int durationMinutes() { return 60; }
    @Override public boolean daily() { return false; }
    @Override public int[] alertsBefore() { return new int[]{24 * 60, 60}; }
    @Override public String openPath() { return "/medibridge/appointments"; }
}
