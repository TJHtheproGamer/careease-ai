package careease.rx;

/**
 * How often a medicine is taken. Each subclass knows how a prescription writes it
 * ("twice daily", "BD", "2x sehari"...), which moments of the day that means, and how to say it simply.
 *
 * Inheritance hierarchy:  DoseRule <- OnceDaily, TwiceDaily, ThreeTimesDaily, FourTimesDaily, AtBedtime, AsNeeded
 */
public abstract class DoseRule {

    /** Short code saved with the prescription, e.g. "BD". */
    public abstract String code();

    /** Regular expression (lower-case text) that recognises this rule. */
    protected abstract String pattern();

    /** Name in each language, e.g. {"Twice a day", "Dua kali sehari", "每天两次", ...}. */
    public abstract String[] labels();

    /**
     * The moments of the day for one day's doses.
     * @param meal  how the dose relates to food
     * @param lower the whole instruction in lower case (some rules look for "morning" or "dinner")
     */
    public abstract int[] slots(MealTiming meal, String lower);

    public boolean matches(String lower) {
        return Patterns.find(lower, pattern());
    }

    /** False for "as needed" medicines, which should not get fixed daily reminders. */
    public boolean hasFixedTimes() {
        return true;
    }

    public String label(int lang) {
        return labels()[lang];
    }

    /** The simple instruction, e.g. "Take 1 tablet after breakfast and 1 tablet after dinner." */
    public String simplify(int lang, String dose, MealTiming meal, String lower) {
        int[] s = slots(meal.forSlots(), lower);
        String[] moments = new String[s.length];
        for (int i = 0; i < s.length; i++) {
            moments[i] = PhraseBook.slot(lang, s[i], meal.forSlots());
        }
        return PhraseBook.takeSentence(lang, dose, moments, moments.length);
    }

    /** Helper for subclasses: meal slots when the prescription mentions food, otherwise times of day. */
    protected static int[] mealOrTime(MealTiming meal, int[] mealSlots, int[] timeSlots) {
        return meal == MealTiming.NONE ? timeSlots : mealSlots;
    }
}
