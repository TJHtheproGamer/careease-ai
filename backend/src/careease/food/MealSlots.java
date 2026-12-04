package careease.food;

/** The four meals of a day, in order. */
public final class MealSlots {
    private static final MealSlot[] ALL = {new Breakfast(), new Lunch(), new Dinner(), new Snack()};

    private MealSlots() {
    }

    public static int size() {
        return ALL.length;
    }

    public static MealSlot get(int i) {
        return ALL[i];
    }

    /** Position of the meal with this key, or -1. */
    public static int indexOf(String key) {
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].key().equals(key)) {
                return i;
            }
        }
        return -1;
    }
}
