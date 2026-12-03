package careease.garden;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/**
 * A finished "Rainy Thoughts" moment. Only what was chosen is stored here (kept or let drift, reflected or not, and
 * the theme), never the words: a kept thought is saved separately as a memory cloud that the person can delete.
 */
public class ThoughtSession extends WellbeingEntry {
    public static final String KEEP = "KEEP", DRIFT = "DRIFT";

    private final String choice;
    private final boolean reflected;
    private final String theme;

    public ThoughtSession(int id, LocalDateTime time, boolean rewarded, String choice, boolean reflected, String theme) {
        super(id, time, rewarded);
        this.choice = choice;
        this.reflected = reflected;
        this.theme = theme;
    }

    public String getChoice() { return choice; }
    public boolean isReflected() { return reflected; }

    @Override
    public String type() {
        return "THOUGHT";
    }

    @Override
    public String activityTitle() {
        return KEEP.equals(choice) ? "Rainy Thoughts: kept a thought" : "Rainy Thoughts: let a thought drift away";
    }

    @Override
    protected String extraFields() {
        return choice + "|" + (reflected ? 1 : 0) + "|" + theme;
    }

    @Override
    protected void extraJson(JsonBuilder j, int lang) {
        j.field("choice", choice).field("reflected", reflected).field("theme", theme);
    }

    static ThoughtSession read(int id, LocalDateTime time, boolean rewarded, String[] f) {
        return new ThoughtSession(id, time, rewarded, f[4], "1".equals(f[5]), f[6]);
    }
}
