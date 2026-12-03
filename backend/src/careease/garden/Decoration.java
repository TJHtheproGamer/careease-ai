package careease.garden;

/** Special decorations, given one at a time for each gentle week (5 activities in a week, any days). */
public final class Decoration {
    public static final String[] KEYS = {"LANTERN", "BENCH", "BIRDHOUSE", "WIND_CHIME", "SWING", "FAIRY_LIGHTS"};
    private static final String[][] NAMES = {
        {"Glowing lantern", "Wooden bench", "Birdhouse", "Wind chime", "Tree swing", "Fairy lights"},
        {"Tanglung bercahaya", "Bangku kayu", "Rumah burung", "Loceng angin", "Buaian pokok", "Lampu peri"},
        {"发光灯笼", "木长椅", "鸟屋", "风铃", "树下秋千", "小彩灯"},
        {"ஒளிரும் விளக்கு", "மர பெஞ்ச்", "பறவைக் கூடு", "காற்று மணி", "மர ஊஞ்சல்", "தேவதை விளக்குகள்"},
    };

    private Decoration() {
    }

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
}
