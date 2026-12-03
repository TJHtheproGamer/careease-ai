package careease.rx;

/** At bedtime: "at night", "nocte", "before sleep", "sebelum tidur". */
public class AtBedtime extends DoseRule {
    @Override
    public String code() {
        return "ON";
    }

    @Override
    protected String pattern() {
        return "at night|bed ?time|\\bnocte\\b|before (sleep|bed)|sebelum tidur|睡前";
    }

    @Override
    public String[] labels() {
        return new String[]{"At bedtime", "Sebelum tidur", "睡前", "தூங்கும் முன்"};
    }

    @Override
    public int[] slots(MealTiming meal, String lower) {
        return new int[]{Slot.BEDTIME};
    }

    /** Bedtime is not linked to a meal, so the meal words are left out. */
    @Override
    public String simplify(int lang, String dose, MealTiming meal, String lower) {
        return PhraseBook.takeSentence(lang, dose, new String[]{PhraseBook.slot(lang, Slot.BEDTIME, MealTiming.NONE)}, 1);
    }
}
