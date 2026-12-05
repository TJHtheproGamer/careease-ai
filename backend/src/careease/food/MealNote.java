package careease.food;

/**
 * One short thing to tell the person about their meal: either something good they did (praise) or one change to
 * try next time (a tip). Each subclass decides from the meal whether it applies.
 *
 * Inheritance hierarchy: MealNote <- the praise and tip notes in {@link MealNotes}
 */
public abstract class MealNote {
    public abstract String key();

    /** A picture for the note. */
    public abstract String picture();

    /** True for praise, false for a tip for next time. */
    public abstract boolean isGood();

    public abstract boolean appliesTo(MealCheck meal);

    /** A short sentence in the given language. */
    public abstract String text(int lang);
}
