package careease.garden;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** A finished "Breathe with Milo" exercise: seconds to breathe in and out, and how many breaths were done. */
public class BreathingSession extends WellbeingEntry {
    public static final int MIN_IN = 2, MAX_IN = 8, MIN_OUT = 2, MAX_OUT = 10, MAX_CYCLES = 30;

    private final int inhale;
    private final int exhale;
    private final int cycles;

    public BreathingSession(int id, LocalDateTime time, boolean rewarded, int inhale, int exhale, int cycles) {
        super(id, time, rewarded);
        this.inhale = inhale;
        this.exhale = exhale;
        this.cycles = cycles;
    }

    public int getCycles() { return cycles; }

    /** Whole seconds spent breathing. */
    public int seconds() {
        return (inhale + exhale) * cycles;
    }

    @Override
    public String type() {
        return "BREATHING";
    }

    @Override
    public String activityTitle() {
        return "Breathe with Milo: " + cycles + " breaths";
    }

    @Override
    protected String extraFields() {
        return inhale + "|" + exhale + "|" + cycles;
    }

    @Override
    protected void extraJson(JsonBuilder j, int lang) {
        j.field("inhale", inhale).field("exhale", exhale).field("cycles", cycles).field("seconds", seconds());
    }

    static BreathingSession read(int id, LocalDateTime time, boolean rewarded, String[] f) {
        if (!isNumber(f[4])) {
            // older line: BREATHING|id|time|water|PATTERN|cycles
            int out = "RELAX".equals(f[4]) ? 8 : "CALM".equals(f[4]) ? 6 : 4;
            return new BreathingSession(id, time, rewarded, 4, out, Integer.parseInt(f[5]));
        }
        return new BreathingSession(id, time, rewarded, Integer.parseInt(f[4]), Integer.parseInt(f[5]), Integer.parseInt(f[6]));
    }
}
