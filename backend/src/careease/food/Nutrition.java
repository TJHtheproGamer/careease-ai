package careease.food;

import careease.util.JsonBuilder;

/**
 * What one serving of a recipe gives, added up from its ingredients: energy, protein, fat, carbohydrate, fibre,
 * sodium (salt) and potassium. Carbohydrate is also counted in "carb portions" of 15 g, the way diabetes educators in
 * Malaysia teach it, and sodium is compared with the 2,000 mg a day (5 g of salt) the WHO and KKM advise.
 * These are estimates from food tables for comparing dishes, not exact values.
 */
public class Nutrition {
    public static final double SODIUM_DAY_MG = 2000;
    public static final double CARB_PORTION_G = 15;
    /** Up to this much sodium a serving counts as low salt (a fifth of the day); over HIGH it is salty. */
    public static final double LOW_SODIUM_MG = 400, HIGH_SODIUM_MG = 800;

    private final double[] total = new double[8];

    private Nutrition() {
    }

    /** One serving (the recipe is for Recipe.SERVES people). */
    public static Nutrition perServing(Recipe r) {
        Nutrition n = new Nutrition();
        for (int i = 0; i < r.ingredientCount(); i++) {
            Ingredient g = r.ingredient(i);
            double grams = g.grams(r.amount(i), r.unit(i)) / Recipe.SERVES;
            for (int k = 0; k < n.total.length; k++) {
                n.total[k] += g.nutrient(k, grams);
            }
        }
        return n;
    }

    public double get(int which) {
        return total[which];
    }

    public int kcal() { return (int) Math.round(total[Ingredient.KCAL]); }
    public double sodiumMg() { return total[Ingredient.SODIUM_MG]; }
    public double carbs() { return total[Ingredient.CARBS]; }

    /** Carbohydrate in 15 g portions, to the nearest half. */
    public double carbPortions() {
        return Math.round(carbs() / CARB_PORTION_G * 2) / 2.0;
    }

    /** LOW, MEDIUM or HIGH salt for one serving. */
    public String saltLevel() {
        return sodiumMg() <= LOW_SODIUM_MG ? "LOW" : sodiumMg() <= HIGH_SODIUM_MG ? "MEDIUM" : "HIGH";
    }

    /** Share of the day's salt limit in one serving, in percent. */
    public int saltPercentOfDay() {
        return (int) Math.round(sodiumMg() / SODIUM_DAY_MG * 100);
    }

    private static double one(double v) {
        return Math.round(v * 10) / 10.0;
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("kcal", kcal()).field("protein", one(total[Ingredient.PROTEIN])).field("fat", one(total[Ingredient.FAT]))
                .field("carbs", one(carbs())).field("carbPortions", carbPortions()).field("fibre", one(total[Ingredient.FIBRE]))
                .field("sodiumMg", (int) Math.round(sodiumMg())).field("saltLevel", saltLevel())
                .field("saltPercentOfDay", saltPercentOfDay()).field("potassiumMg", (int) Math.round(total[Ingredient.POTASSIUM_MG]))
                .endObject();
    }
}
