package careease.rx;

/** All known dose rules, in the order they are tried (most specific first). */
public final class DoseRules {
    private static final DoseRule[] RULES = {
            new AsNeeded(), new FourTimesDaily(), new ThreeTimesDaily(), new TwiceDaily(), new AtBedtime(), new OnceDaily()
    };

    private DoseRules() {
    }

    /** The first rule whose wording appears in the instruction, or null when the frequency is not clear. */
    public static DoseRule detect(String lower) {
        for (int i = 0; i < RULES.length; i++) {
            if (RULES[i].matches(lower)) {
                return RULES[i];
            }
        }
        return null;
    }
}
