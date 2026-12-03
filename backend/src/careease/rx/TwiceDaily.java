package careease.rx;

/** Twice a day: "twice daily", "BD", "BID", "2 times a day", "every 12 hours", "morning and night". */
public class TwiceDaily extends DoseRule {
    @Override
    public String code() {
        return "BD";
    }

    @Override
    protected String pattern() {
        return "twice (daily|a day)|\\bb\\.?i?\\.?d\\b|\\b2\\s*(x|times)\\s*(a day|daily|per day|sehari)|every 12 ?(hours|hrs|h)\\b"
                + "|morning and (night|evening)|dua kali sehari|每天两次|每日两次|一天两次";
    }

    @Override
    public String[] labels() {
        return new String[]{"Twice a day", "Dua kali sehari", "每天两次", "தினமும் இரண்டு முறை"};
    }

    @Override
    public int[] slots(MealTiming meal, String lower) {
        return mealOrTime(meal, new int[]{Slot.BREAKFAST, Slot.DINNER}, new int[]{Slot.MORNING, Slot.NIGHT});
    }
}
