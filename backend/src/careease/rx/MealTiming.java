package careease.rx;

/** How a dose relates to food, as written on the prescription. */
public enum MealTiming {
    NONE, AFTER, BEFORE, WITH, EMPTY_STOMACH;

    /** Reads the meal timing from a lower-case instruction line (English, Malay and Latin abbreviations). */
    public static MealTiming detect(String lower) {
        if (Patterns.find(lower, "empty stomach|perut kosong")) {
            return EMPTY_STOMACH;
        }
        if (Patterns.find(lower, "after (meals?|food|eating|breakfast|lunch|dinner)|selepas makan|\\bpc\\b|饭后")) {
            return AFTER;
        }
        if (Patterns.find(lower, "before (meals?|food|eating|breakfast|lunch|dinner)|sebelum makan|\\bac\\b|饭前")) {
            return BEFORE;
        }
        if (Patterns.find(lower, "with (meals?|food|breakfast|lunch|dinner)|bersama makanan")) {
            return WITH;
        }
        return NONE;
    }

    /** Meal used when talking about slots (empty stomach is "before"). */
    public MealTiming forSlots() {
        return this == EMPTY_STOMACH ? BEFORE : this;
    }
}
