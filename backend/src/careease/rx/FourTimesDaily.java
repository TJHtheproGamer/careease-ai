package careease.rx;

/** Four times a day: "four times daily", "QID", "QDS", "4x a day", "every 6 hours". */
public class FourTimesDaily extends DoseRule {
    @Override
    public String code() {
        return "QID";
    }

    @Override
    protected String pattern() {
        return "four times|\\bq\\.?i\\.?d\\b|\\bq\\.?d\\.?s\\b|\\b4\\s*(x|times)\\s*(a day|daily|per day|sehari)|every 6 ?(hours|hrs|h)\\b"
                + "|empat kali sehari|每天四次|每日四次";
    }

    @Override
    public String[] labels() {
        return new String[]{"4 times a day", "4 kali sehari", "每天四次", "தினமும் 4 முறை"};
    }

    @Override
    public int[] slots(MealTiming meal, String lower) {
        return mealOrTime(meal, new int[]{Slot.BREAKFAST, Slot.LUNCH, Slot.DINNER, Slot.BEDTIME},
                new int[]{Slot.MORNING, Slot.NOON, Slot.EVENING, Slot.BEDTIME});
    }
}
