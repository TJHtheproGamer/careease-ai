package careease.care;

/** Why the person wants to see a doctor - picked from a short list so the booking stays simple. */
public final class VisitReason {
    public static final String[] KEYS = {"UNWELL", "FOLLOW_UP", "REFILL", "OTHER"};
    private static final String[][] NAMES = {
        {"Feeling unwell", "Follow-up visit", "Medicine refill", "Something else"},
        {"Kurang sihat", "Lawatan susulan", "Tambah ubat", "Lain-lain"},
        {"身体不舒服", "复诊", "续药", "其他"},
        {"உடல்நலம் சரியில்லை", "மறுபரிசோதனை", "மருந்து நிரப்புதல்", "வேறு காரணம்"},
    };

    private VisitReason() {
    }

    /** Index of the key, or -1. */
    public static int index(String key) {
        for (int i = 0; i < KEYS.length; i++) {
            if (KEYS[i].equals(key)) {
                return i;
            }
        }
        return -1;
    }

    public static String name(int reason, int lang) {
        return NAMES[lang][reason];
    }
}
