package careease.garden;

/**
 * The five feelings of the daily check-in. A feeling never changes how the garden looks or grows:
 * the garden grows only from activities that were done.
 */
public final class Emotion {
    public static final String[] KEYS = {"HAPPY", "CALM", "OKAY", "STRESSED", "SAD"};
    private static final String[][] NAMES = {
        {"Happy", "Calm", "Okay", "Stressed", "Sad"},
        {"Gembira", "Tenang", "Biasa", "Tertekan", "Sedih"},
        {"开心", "平静", "还好", "有压力", "难过"},
        {"மகிழ்ச்சி", "அமைதி", "பரவாயில்லை", "மன அழுத்தம்", "சோகம்"},
    };

    private Emotion() {
    }

    /** Position of a key in KEYS, or -1. */
    public static int index(String key) {
        for (int i = 0; i < KEYS.length; i++) {
            if (KEYS[i].equals(key)) {
                return i;
            }
        }
        return -1;
    }

    public static String name(String key, int lang) {
        int i = index(key);
        return i < 0 ? key : NAMES[lang][i];
    }

    /** Older files stored a mood from 1 (very low) to 5 (great); this maps it to the new feelings. */
    public static String fromOldMood(int mood) {
        switch (mood) {
            case 5: return "HAPPY";
            case 4: return "CALM";
            case 2: return "STRESSED";
            case 1: return "SAD";
            default: return "OKAY";
        }
    }

    /** Stressed and sad check-ins get the gentle choices (talk, breathe, rest in the garden) and support contacts. */
    public static boolean isHeavy(String key) {
        return "STRESSED".equals(key) || "SAD".equals(key);
    }
}
