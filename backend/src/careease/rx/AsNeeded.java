package careease.rx;

/** Only when needed: "PRN", "when needed", "as required", "if pain", "bila perlu". No fixed daily reminders. */
public class AsNeeded extends DoseRule {
    @Override
    public String code() {
        return "PRN";
    }

    @Override
    protected String pattern() {
        return "\\bprn\\b|(when|as|if) (needed|necessary|required)|when required|if (pain|fever)|for pain|bila perlu|jika perlu|需要时|必要时";
    }

    @Override
    public String[] labels() {
        return new String[]{"Only when needed", "Hanya apabila perlu", "需要时", "தேவைப்படும்போது மட்டும்"};
    }

    @Override
    public int[] slots(MealTiming meal, String lower) {
        return new int[0];
    }

    @Override
    public boolean hasFixedTimes() {
        return false;
    }

    @Override
    public String simplify(int lang, String dose, MealTiming meal, String lower) {
        return PhraseBook.asNeeded(lang, dose);
    }
}
