package careease.rx;

/** Once a day: "once daily", "OD", "OM", "every morning", "sekali sehari", or a single meal ("before breakfast"). */
public class OnceDaily extends DoseRule {
    @Override
    public String code() {
        return "OD";
    }

    @Override
    protected String pattern() {
        return "once (daily|a day)|\\bod\\b|\\bom\\b|\\bdaily\\b|every (morning|night|evening)|sekali sehari|每天一次|每日一次"
                + "|(before|after|with) (breakfast|lunch|dinner)";
    }

    @Override
    public String[] labels() {
        return new String[]{"Once a day", "Sekali sehari", "每天一次", "தினமும் ஒரு முறை"};
    }

    @Override
    public int[] slots(MealTiming meal, String lower) {
        if (Patterns.find(lower, "night|bedtime|evening|nocte|malam|晚")) {
            return new int[]{meal == MealTiming.NONE ? Slot.NIGHT : Slot.DINNER};
        }
        if (Patterns.find(lower, "lunch|noon|tengah hari")) {
            return new int[]{meal == MealTiming.NONE ? Slot.NOON : Slot.LUNCH};
        }
        if (Patterns.find(lower, "dinner")) {
            return new int[]{Slot.DINNER};
        }
        if (Patterns.find(lower, "morning|\\bom\\b|breakfast|pagi|早")) {
            return new int[]{meal == MealTiming.NONE ? Slot.MORNING : Slot.BREAKFAST};
        }
        return new int[]{meal == MealTiming.NONE ? Slot.ONCE : Slot.BREAKFAST};
    }
}
