package careease.food;

/** Breakfast in the weekly meal plan. */
public class Breakfast extends MealSlot {
    @Override
    public String key() {
        return "BREAKFAST";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Breakfast", "Sarapan", "早餐", "காலை உணவு"}[lang];
    }

    @Override
    public String usualTime() {
        return "07:30";
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Start the day with a glass of water.", "Mulakan hari dengan segelas air.", "早上先喝一杯水。", "ஒரு குவளை தண்ணீருடன் நாளைத் தொடங்குங்கள்."}[lang];
    }
}
