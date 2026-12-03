package careease.rx;

/** Three times a day: "three times daily", "TDS", "TID", "3x a day", "every 8 hours". */
public class ThreeTimesDaily extends DoseRule {
    @Override
    public String code() {
        return "TDS";
    }

    @Override
    protected String pattern() {
        return "three times|\\bt\\.?d\\.?s\\b|\\bt\\.?i\\.?d\\b|\\b3\\s*(x|times)\\s*(a day|daily|per day|sehari)|every 8 ?(hours|hrs|h)\\b"
                + "|tiga kali sehari|每天三次|每日三次|一天三次";
    }

    @Override
    public String[] labels() {
        return new String[]{"3 times a day", "3 kali sehari", "每天三次", "தினமும் 3 முறை"};
    }

    @Override
    public int[] slots(MealTiming meal, String lower) {
        return mealOrTime(meal, new int[]{Slot.BREAKFAST, Slot.LUNCH, Slot.DINNER},
                new int[]{Slot.MORNING, Slot.AFTERNOON, Slot.NIGHT});
    }
}
