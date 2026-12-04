package careease.food;

/** Every healthy-cooking label, in a plain array. */
public final class FoodTags {
    private static final FoodTag[] ALL = {new SoftFood(), new LowSalt(), new LowSugar(), new HighFibre(), new Protein(), new HeartFriendly()};

    private FoodTags() {
    }

    public static int size() {
        return ALL.length;
    }

    public static FoodTag get(int i) {
        return ALL[i];
    }

    public static FoodTag byKey(String key) {
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].key().equals(key)) {
                return ALL[i];
            }
        }
        return null;
    }
}
