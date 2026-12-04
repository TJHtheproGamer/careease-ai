package careease.food;

/** Kitchen measures and how they are written in each language. */
public final class Unit {
    public static final String[] KEYS = {"G", "ML", "PCS", "TBSP", "TSP", "CUP", "SLICE", "STALK", "CLOVE", "LEAF"};
    private static final String[][] LABELS = {
            {"g", "ml", "", "tbsp", "tsp", "cup", "slices", "stalks", "cloves", "leaves"},
            {"g", "ml", "biji", "sudu besar", "sudu kecil", "cawan", "keping", "batang", "ulas", "helai"},
            {"克", "毫升", "个", "汤匙", "茶匙", "杯", "片", "根", "瓣", "片"},
            {"கி", "மி.லி", "", "மே.க", "தே.க", "கப்", "துண்டு", "தண்டு", "பல்", "இலை"}};

    private Unit() {
    }

    public static boolean known(String key) {
        for (int i = 0; i < KEYS.length; i++) {
            if (KEYS[i].equals(key)) {
                return true;
            }
        }
        return false;
    }

    public static String label(String key, int lang) {
        for (int i = 0; i < KEYS.length; i++) {
            if (KEYS[i].equals(key)) {
                return LABELS[lang][i];
            }
        }
        return key;
    }

    /** 2 -> "2", 0.5 -> "1/2", 1.5 -> "1 1/2", 2.25 -> "2 1/4"; grams and ml are rounded to whole numbers. */
    public static String amount(double v, String unit) {
        if (unit.equals("G") || unit.equals("ML")) {
            return String.valueOf(Math.round(v / 5.0) * 5 == 0 ? Math.round(v) : Math.round(v / 5.0) * 5);
        }
        long quarters = Math.round(v * 4);
        long whole = quarters / 4;
        String[] parts = {"", "1/4", "1/2", "3/4"};
        String frac = parts[(int) (quarters % 4)];
        if (whole == 0) {
            return frac.isEmpty() ? "0" : frac;
        }
        return frac.isEmpty() ? String.valueOf(whole) : whole + " " + frac;
    }
}
