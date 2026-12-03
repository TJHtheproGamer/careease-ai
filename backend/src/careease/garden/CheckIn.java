package careease.garden;

import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/** Daily emotional check-in: one of five feelings and an optional short note. One per day (choosing again updates it). */
public class CheckIn extends WellbeingEntry {
    public static final int MAX_NOTE = 200;

    private String emotion;
    private String note;

    public CheckIn(int id, LocalDateTime time, boolean rewarded, String emotion, String note) {
        super(id, time, rewarded);
        this.emotion = emotion;
        this.note = note;
    }

    public String getEmotion() { return emotion; }
    public String getNote() { return note; }

    public void update(String newEmotion, String newNote) {
        emotion = newEmotion;
        note = newNote;
    }

    /** Stressed and sad days show the gentle choices and where to find support. */
    public boolean needsSupport() {
        return Emotion.isHeavy(emotion);
    }

    /** The person can remove the written note and keep only the feeling. */
    public void forgetNote() {
        note = "";
    }

    @Override
    public String type() {
        return "CHECKIN";
    }

    @Override
    public String activityTitle() {
        return "Daily check-in";
    }

    @Override
    protected String extraFields() {
        return emotion + "|" + TextFile.encode(note);
    }

    @Override
    protected void extraJson(JsonBuilder j, int lang) {
        j.field("emotion", emotion).field("emotionName", Emotion.name(emotion, lang)).field("note", note);
    }

    static CheckIn read(int id, LocalDateTime time, boolean rewarded, String[] f) {
        String emotion = isNumber(f[4]) ? Emotion.fromOldMood(Integer.parseInt(f[4])) : f[4];
        if (Emotion.index(emotion) < 0) {
            throw new IllegalArgumentException("Unknown feeling " + f[4]);
        }
        return new CheckIn(id, time, rewarded, emotion, f.length > 5 ? TextFile.decode(f[5]) : "");
    }
}
