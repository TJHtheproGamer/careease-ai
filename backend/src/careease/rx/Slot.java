package careease.rx;

/** Moments in the day a dose can be linked to, with the reminder time CareEase suggests for each. */
public final class Slot {
    public static final int MORNING = 0, NOON = 1, AFTERNOON = 2, EVENING = 3, NIGHT = 4, BEDTIME = 5, ONCE = 6;
    public static final int BREAKFAST = 7, LUNCH = 8, DINNER = 9;

    private static final String[] ENGLISH_LABEL = {"Morning", "Noon", "Afternoon", "Evening", "Night", "Bedtime", "Daily",
            "breakfast", "lunch", "dinner"};
    private static final String[] TIME = {"08:00", "12:00", "15:00", "18:00", "20:00", "22:00", "09:00", "08:00", "13:00", "19:00"};

    private Slot() {
    }

    public static boolean isMeal(int slot) {
        return slot >= BREAKFAST;
    }

    /** Suggested reminder time: 30 minutes after the meal for "after meals", 30 minutes before for "before meals". */
    public static String suggestedTime(int slot, MealTiming meal) {
        String t = TIME[slot];
        if (!isMeal(slot)) {
            return t;
        }
        int minutes = Integer.parseInt(t.substring(0, 2)) * 60 + Integer.parseInt(t.substring(3));
        if (meal == MealTiming.AFTER) {
            minutes += 30;
        } else if (meal == MealTiming.BEFORE) {
            minutes -= 30;
        }
        return String.format("%02d:%02d", minutes / 60, minutes % 60);
    }

    /** English label stored with a reminder, e.g. "After breakfast". */
    public static String reminderLabel(int slot, MealTiming meal) {
        if (!isMeal(slot)) {
            return ENGLISH_LABEL[slot];
        }
        String prefix = meal == MealTiming.AFTER ? "After " : meal == MealTiming.BEFORE ? "Before " : "With ";
        return prefix + ENGLISH_LABEL[slot];
    }
}
