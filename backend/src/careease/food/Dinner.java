package careease.food;

/** Dinner in the weekly meal plan. */
public class Dinner extends MealSlot {
    @Override
    public String key() {
        return "DINNER";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Dinner", "Makan malam", "晚餐", "இரவு உணவு"}[lang];
    }

    @Override
    public String usualTime() {
        return "18:30";
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Eat a lighter meal, at least 2 hours before bed.", "Makan ringan, sekurang-kurangnya 2 jam sebelum tidur.", "晚餐吃清淡些，睡前至少2小时吃完。", "இலகுவாகச் சாப்பிடுங்கள், தூங்குவதற்கு குறைந்தது 2 மணி நேரம் முன்."}[lang];
    }
}
