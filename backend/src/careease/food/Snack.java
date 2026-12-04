package careease.food;

/** Snack in the weekly meal plan. */
public class Snack extends MealSlot {
    @Override
    public String key() {
        return "SNACK";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Snack", "Snek", "点心", "சிற்றுண்டி"}[lang];
    }

    @Override
    public String usualTime() {
        return "15:30";
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Choose fruit or yogurt over biscuits and kuih.", "Pilih buah atau yogurt, bukan biskut dan kuih.", "选水果或酸奶，少吃饼干和糕点。", "பிஸ்கட்டுக்குப் பதிலாகப் பழம் அல்லது தயிர்."}[lang];
    }
}
