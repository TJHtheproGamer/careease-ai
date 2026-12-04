package careease.food;

/** Insulin and some diabetes tablets can make blood sugar go too low if a meal is skipped or very small. */
public class RegularMealsNote extends MedicineFoodNote {
    @Override
    protected String medicineWords() {
        return "insulin|gliclazide|glibenclamide|glipizide|glimepiride|diamicron|daonil|amaryl|mixtard|novomix|humulin|lantus";
    }

    @Override
    protected boolean isFood(Ingredient g, double grams) {
        return false;
    }

    @Override
    protected boolean concerns(Recipe r, Nutrition n) {
        return !r.getSlot().equals("SNACK") && n.carbs() >= Nutrition.CARB_PORTION_G;
    }

    @Override
    protected String text(String med, String foods, Recipe r, Nutrition n, int lang) {
        String portions = n.carbPortions() == Math.floor(n.carbPortions()) ? String.valueOf((int) n.carbPortions()) : String.valueOf(n.carbPortions());
        return new String[] {
                "With " + med + ", eat your meals at regular times and don't skip them. This meal has about " + portions + " carb portions - try to keep each meal about the same.",
                "Dengan " + med + ", makan pada waktu yang tetap dan jangan tinggal makan. Hidangan ini ada kira-kira " + portions + " tukaran karbohidrat - cuba kekalkan setiap hidangan lebih kurang sama.",
                "服用 " + med + " 时，要定时吃饭，不要漏餐。这一餐约有 " + portions + " 份碳水化合物，尽量让每餐分量差不多。",
                med + " எடுக்கும்போது, நேரத்துக்குச் சாப்பிடுங்கள், உணவைத் தவிர்க்காதீர்கள். இந்த உணவில் சுமார் " + portions + " கார்போஹைட்ரேட் பங்குகள் உள்ளன - ஒவ்வொரு உணவையும் ஏறக்குறைய ஒரே அளவில் வையுங்கள்."}[lang];
    }
}
