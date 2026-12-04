package careease.food;

/** Milk and yogurt (calcium) can stop some antibiotics, iron and thyroid tablets being absorbed: take them apart. */
public class DairyNote extends MedicineFoodNote {
    @Override
    protected String medicineWords() {
        return "ciprofloxacin|levofloxacin|moxifloxacin|doxycycline|tetracycline|minocycline|ferrous|iron tablet|levothyroxine|thyroxine|euthyrox|alendronate|fosamax";
    }

    @Override
    protected boolean isFood(Ingredient g, double grams) {
        return g.getSection().equals("DAIRY");
    }

    @Override
    protected boolean concerns(Recipe r, Nutrition n) {
        for (int i = 0; i < r.ingredientCount(); i++) {
            if (r.ingredient(i).getSection().equals("DAIRY")) {
                return true;
            }
        }
        return false;
    }

    @Override
    protected String text(String med, String foods, Recipe r, Nutrition n, int lang) {
        return new String[] {
                "Milk and yogurt can stop " + med + " working well. Take " + med + " at least 2 hours away from this dish, or as your pharmacist told you.",
                "Susu dan yogurt boleh menjejaskan " + med + ". Ambil " + med + " sekurang-kurangnya 2 jam sebelum atau selepas hidangan ini, atau seperti pesanan ahli farmasi.",
                "牛奶和酸奶会影响 " + med + " 的效果。服用 " + med + " 时，要和这道菜相隔至少2小时，或按药剂师的指示。",
                "பாலும் தயிரும் " + med + " சரியாக வேலை செய்வதைத் தடுக்கலாம். இந்த உணவிலிருந்து குறைந்தது 2 மணி நேரம் இடைவெளி விட்டு " + med + " எடுங்கள், அல்லது மருந்தாளுநர் சொன்னபடி."}[lang];
    }
}
