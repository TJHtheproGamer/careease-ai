package careease.food;

/**
 * One thing to buy: its name in 4 languages, the shop section, the allergen it contains ("" when none), which part
 * of the Malaysian Healthy Plate it fills, how much one piece / slice / stalk / clove / leaf weighs, and its
 * nutrition per 100 g (or 100 ml).
 */
public class Ingredient {
    /** Positions in the nutrition array (per 100 g). */
    public static final int KCAL = 0, PROTEIN = 1, FAT = 2, CARBS = 3, FIBRE = 4, SODIUM_MG = 5, POTASSIUM_MG = 6, VITAMIN_K_UG = 7;

    private final String key;
    private final String section;
    private final String allergen;
    private final String plate;
    private final double gramsEach;
    private final double[] per100g;
    private final String[] names;

    public Ingredient(String key, String section, String allergen, String plate, double gramsEach, double[] per100g, String[] names) {
        if (per100g.length != 8 || names.length != 4) {
            throw new IllegalArgumentException("Ingredient " + key + " is incomplete");
        }
        this.key = key;
        this.section = section;
        this.allergen = allergen;
        this.plate = plate;
        this.gramsEach = gramsEach;
        this.per100g = per100g;
        this.names = names;
    }

    public String getKey() { return key; }
    public String getSection() { return section; }
    public String getAllergen() { return allergen; }
    /** GRAIN, PROTEIN, VEG, FRUIT, or "" for seasonings, oil and drinks that are not part of the plate. */
    public String getPlate() { return plate; }
    public String name(int lang) { return names[lang]; }

    /** The weight in grams of an amount in a kitchen unit (a spoon of paste, two cloves of garlic...). */
    public double grams(double amount, String unit) {
        switch (unit) {
            case "G": case "ML": return amount;
            case "TBSP": return amount * 15;
            case "TSP": return amount * 5;
            case "CUP": return amount * 240;
            default: return amount * gramsEach; // PCS, SLICE, STALK, CLOVE, LEAF
        }
    }

    /** One nutrient (KCAL, PROTEIN...) in a given weight of this ingredient. */
    public double nutrient(int which, double grams) {
        return per100g[which] * grams / 100.0;
    }
}
