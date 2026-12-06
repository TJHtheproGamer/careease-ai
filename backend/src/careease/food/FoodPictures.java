package careease.food;

/** A picture for each ingredient in the recipe book, as two matching arrays (key i has picture i). */
public final class FoodPictures {
    private static final String[] KEYS = {
        "OATS", "MILK", "BANANA", "RICE", "BROWN_RICE", "BREAD", "LENTILS", "MUNG_BEAN", "FISH", "CHICKEN", "EGG", "TOFU",
        "GINGER", "SPRING_ONION", "CUCUMBER", "BROCCOLI", "CARROT", "GARLIC", "POTATO", "ONION", "TOMATO", "SPINACH",
        "SWEET_POTATO", "PANDAN", "PAPAYA", "YOGURT", "SOY_SAUCE", "OIL", "TURMERIC", "COCONUT_MILK", "ANCHOVIES", "PEANUTS",
        "MACKEREL", "CHILLI", "LIME", "KANGKUNG", "BELACAN", "TAMARIND", "OKRA", "BITTER_GOURD", "PEPPER", "CUMIN",
        "CURRY_LEAF", "PINEAPPLE", "JICAMA", "GUAVA", "BARLEY", "RICE_NOODLES", "SAWI", "ATTA", "CABBAGE", "LONG_BEAN",
        "CORN", "TEMPEH",
    };
    private static final String[] PICTURES = {
        "🥣", "🥛", "🍌", "🍚", "🌾", "🍞", "🫘", "🫘", "🐟", "🍗", "🥚", "🫛",
        "🫚", "🌱", "🥒", "🥦", "🥕", "🧄", "🥔", "🧅", "🍅", "🥬",
        "🍠", "🌿", "🍈", "🥄", "🍶", "🫒", "🌼", "🥥", "🐠", "🥜",
        "🐟", "🌶️", "🍋", "🥬", "🦐", "🫘", "🫑", "🥒", "🧂", "🧂",
        "🌿", "🍍", "🥔", "🍐", "🌾", "🍜", "🥬", "🫓", "🥬", "🫛",
        "🌽", "🫛",
    };
    private static final String OTHER = "🥄";

    private FoodPictures() {
    }

    public static String of(String key) {
        for (int i = 0; i < KEYS.length; i++) {
            if (KEYS[i].equals(key)) {
                return PICTURES[i];
            }
        }
        return OTHER;
    }

    /** True when every key has its own picture, i.e. the two arrays line up. */
    public static boolean matched() {
        return KEYS.length == PICTURES.length;
    }
}
