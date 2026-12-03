package careease.garden;

import careease.util.JsonBuilder;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * One wellbeing activity the person finished in MindGarden. Activities (never feelings) grow the garden.
 * File line: TYPE|id|time|rewarded|...fields of the subclass   (rewarded = 1 when it earned seeds, drops or tokens)
 *
 * Inheritance hierarchy: WellbeingEntry <- CheckIn, BreathingSession, ThoughtSession, ChallengeDone
 */
public abstract class WellbeingEntry {
    private final int id;
    private final LocalDateTime time;
    private final boolean rewarded;

    protected WellbeingEntry(int id, LocalDateTime time, boolean rewarded) {
        this.id = id;
        this.time = time;
        this.rewarded = rewarded;
    }

    public int getId() { return id; }
    public LocalDateTime getTime() { return time; }
    public LocalDate getDate() { return time.toLocalDate(); }
    public boolean isRewarded() { return rewarded; }

    /** CHECKIN, BREATHING, THOUGHT or CHALLENGE. */
    public abstract String type();

    /** Short English line for the activity feed. Never contains what the person wrote. */
    public abstract String activityTitle();

    /** The subclass's own fields, already '|' separated (without a leading '|'). */
    protected abstract String extraFields();

    /** Adds the subclass's own JSON fields. */
    protected abstract void extraJson(JsonBuilder j, int lang);

    public String toLine() {
        return type() + "|" + id + "|" + time + "|" + (rewarded ? 1 : 0) + "|" + extraFields();
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("id", id).field("type", type()).field("time", time.toString()).field("rewarded", rewarded);
        extraJson(j, lang);
        j.endObject();
    }

    /** Creates the right subclass from a file line (factory). Older line formats are still understood. */
    public static WellbeingEntry fromLine(String[] f) {
        int id = Integer.parseInt(f[1]);
        LocalDateTime time = LocalDateTime.parse(f[2]);
        boolean rewarded = !"0".equals(f[3]);
        switch (f[0]) {
            case "CHECKIN": return CheckIn.read(id, time, rewarded, f);
            case "BREATHING": return BreathingSession.read(id, time, rewarded, f);
            case "THOUGHT": return ThoughtSession.read(id, time, rewarded, f);
            case "REFLECTION": return new ThoughtSession(id, time, rewarded, ThoughtSession.DRIFT, true, "GENERAL");
            case "CHALLENGE": return ChallengeDone.read(id, time, rewarded, f);
            default: throw new IllegalArgumentException("Unknown MindGarden entry type " + f[0]);
        }
    }

    static boolean isNumber(String s) {
        return s != null && s.matches("\\d+");
    }
}
