package careease.food;

/** Some blood-pressure and heart medicines can raise potassium; a dish rich in potassium is worth asking about. */
public class PotassiumNote extends MedicineFoodNote {
    @Override
    protected String medicineWords() {
        return "perindopril|lisinopril|enalapril|captopril|ramipril|losartan|valsartan|telmisartan|irbesartan|olmesartan|candesartan|spironolactone|aldactone|coversyl|cozaar|diovan|micardis";
    }

    @Override
    protected boolean isFood(Ingredient g, double grams) {
        // foods known to be rich in potassium (300 mg or more per 100 g) that this dish has a real amount of
        return g.nutrient(Ingredient.POTASSIUM_MG, 100) >= 300 && g.nutrient(Ingredient.POTASSIUM_MG, grams) >= 150;
    }

    @Override
    protected boolean concerns(Recipe r, Nutrition n) {
        return n.get(Ingredient.POTASSIUM_MG) >= 500;
    }

    @Override
    protected String text(String med, String foods, Recipe r, Nutrition n, int lang) {
        int mg = (int) Math.round(n.get(Ingredient.POTASSIUM_MG) / 10.0) * 10;
        return new String[] {
                med + " can raise potassium in the blood. One serving has about " + mg + " mg of potassium, mostly from " + foods + ". If your doctor has asked you to watch potassium, ask how much is right for you.",
                med + " boleh menaikkan kalium dalam darah. Satu hidangan ada kira-kira " + mg + " mg kalium, kebanyakannya daripada " + foods + ". Jika doktor minta anda mengawal kalium, tanya berapa banyak yang sesuai.",
                med + " 可能会使血钾升高。每份约含 " + mg + " 毫克钾，主要来自" + foods + "。如果医生要您注意钾的摄入，请问清楚适合的分量。",
                med + " இரத்தத்தில் பொட்டாசியத்தை உயர்த்தக்கூடும். ஒரு பரிமாறலில் சுமார் " + mg + " மி.கி பொட்டாசியம் உள்ளது, பெரும்பாலும் " + foods + " இலிருந்து. பொட்டாசியத்தைக் கவனிக்கச் சொல்லியிருந்தால், எவ்வளவு சரி என்று மருத்துவரிடம் கேளுங்கள்."}[lang];
    }
}
