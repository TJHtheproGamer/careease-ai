package careease.food;

import careease.util.JsonBuilder;

/**
 * One healthy recipe for 2 people: what to buy (ingredient keys, amounts, units), the steps in 4 languages and its
 * healthy-cooking tags. It can say which tags suit the person's health notes and which allergens on their list it has.
 */
public class Recipe {
    public static final int SERVES = 2;

    private final String key;
    private final String emoji;
    private final String slot;
    private final int minutes;
    private final String[] names;
    private final Ingredient[] ingredients;
    private final double[] amounts;
    private final String[] units;
    private final String[][] steps;
    private final String[] tags;

    public Recipe(String key, String emoji, String slot, int minutes, String[] names, String[] ingredientKeys,
                  double[] amounts, String[] units, String[][] steps, String[] tags) {
        if (ingredientKeys.length != amounts.length || amounts.length != units.length || names.length != 4 || steps.length != 4
                || MealSlots.indexOf(slot) < 0) {
            throw new IllegalArgumentException("Recipe " + key + " is incomplete");
        }
        this.ingredients = new Ingredient[ingredientKeys.length];
        for (int i = 0; i < ingredientKeys.length; i++) {
            ingredients[i] = Pantry.byKey(ingredientKeys[i]);
            if (ingredients[i] == null || !Unit.known(units[i])) {
                throw new IllegalArgumentException("Recipe " + key + " uses an unknown ingredient or unit: " + ingredientKeys[i]);
            }
        }
        for (int i = 0; i < tags.length; i++) {
            if (FoodTags.byKey(tags[i]) == null) {
                throw new IllegalArgumentException("Recipe " + key + " has an unknown tag: " + tags[i]);
            }
        }
        this.key = key;
        this.emoji = emoji;
        this.slot = slot;
        this.minutes = minutes;
        this.names = names;
        this.amounts = amounts;
        this.units = units;
        this.steps = steps;
        this.tags = tags;
    }

    public String getKey() { return key; }
    public String getSlot() { return slot; }
    public int getMinutes() { return minutes; }
    public String name(int lang) { return names[lang]; }
    public String[] steps(int lang) { return steps[lang]; }
    public int ingredientCount() { return ingredients.length; }
    public Ingredient ingredient(int i) { return ingredients[i]; }
    public double amount(int i) { return amounts[i]; }
    public String unit(int i) { return units[i]; }

    public boolean hasTag(String tagKey) {
        for (int i = 0; i < tags.length; i++) {
            if (tags[i].equals(tagKey)) {
                return true;
            }
        }
        return false;
    }

    /** How many of this recipe's tags suit the person's health notes (0 when nothing is noted). */
    public int suitScore(String conditions) {
        int score = 0;
        for (int i = 0; i < tags.length; i++) {
            if (FoodTags.byKey(tags[i]).suits(conditions)) {
                score++;
            }
        }
        return score;
    }

    /** Puts the allergens this recipe has that are on the person's allergy list into out (each once); returns how many. */
    public int allergyMatches(String allergyNotes, String[] out) {
        int n = 0;
        for (int i = 0; i < ingredients.length; i++) {
            String a = ingredients[i].getAllergen();
            if (!Pantry.allergicTo(allergyNotes, a)) {
                continue;
            }
            boolean seen = false;
            for (int k = 0; k < n; k++) {
                seen |= out[k].equals(a);
            }
            if (!seen) {
                out[n++] = a;
            }
        }
        return n;
    }

    public boolean safeFor(String allergyNotes) {
        return allergyMatches(allergyNotes, new String[ingredients.length]) == 0;
    }

    /** The recipe for the screen, with amounts scaled to the number of people eating. */
    public void toJson(JsonBuilder j, int lang, String conditions, String allergyNotes, int people) {
        toJson(j, lang, conditions, allergyNotes, people, new String[0], 0);
    }

    /**
     * The recipe for the screen, with its health check: nutrition per serving, the Malaysian Healthy Plate for meals,
     * and notes for any of the person's own medicines that this dish's food affects.
     */
    public void toJson(JsonBuilder j, int lang, String conditions, String allergyNotes, int people, String[] medicines, int medicineCount) {
        double scale = people / (double) SERVES;
        j.beginObject().field("key", key).field("emoji", emoji).field("slot", slot).field("minutes", minutes)
                .field("serves", people).field("name", names[lang]);
        j.key("tags").beginArray();
        for (int i = 0; i < tags.length; i++) {
            j.value(tags[i]);
        }
        j.endArray().key("goodFor").beginArray();
        for (int i = 0; i < tags.length; i++) {
            FoodTag t = FoodTags.byKey(tags[i]);
            if (t.suits(conditions)) {
                j.value(t.label(lang));
            }
        }
        String[] found = new String[ingredients.length];
        int n = allergyMatches(allergyNotes, found);
        j.endArray().key("allergyWarnings").beginArray();
        for (int i = 0; i < n; i++) {
            j.value(Pantry.allergenName(found[i], lang));
        }
        j.endArray().key("ingredients").beginArray();
        for (int i = 0; i < ingredients.length; i++) {
            j.beginObject().field("key", ingredients[i].getKey()).field("picture", FoodPictures.of(ingredients[i].getKey()))
                    .field("name", ingredients[i].name(lang))
                    .field("amount", Unit.amount(amounts[i] * scale, units[i])).field("unit", Unit.label(units[i], lang))
                    .field("allergen", !ingredients[i].getAllergen().isEmpty() && Pantry.allergicTo(allergyNotes, ingredients[i].getAllergen()))
                    .endObject();
        }
        j.endArray().key("steps").beginArray();
        for (int i = 0; i < steps[lang].length; i++) {
            j.value(steps[lang][i]);
        }
        // a picture and the timer minutes for each step, read in Java so the page only shows them
        j.endArray().key("stepPictures").beginArray();
        for (int i = 0; i < steps[lang].length; i++) {
            j.value(StepReader.picture(steps[lang][i]));
        }
        j.endArray().key("stepMinutes").beginArray();
        for (int i = 0; i < steps[lang].length; i++) {
            j.value(StepReader.minutes(steps[lang][i]));
        }
        Nutrition per = Nutrition.perServing(this);
        j.endArray().key("nutrition");
        per.toJson(j);
        if (!slot.equals("SNACK")) {
            j.key("plate");
            HealthyPlate.of(this).toJson(j, lang);
        }
        String[] notes = new String[8];
        int count = MedicineFoodNotes.forRecipe(this, per, medicines, medicineCount, lang, notes);
        j.key("medicineNotes").beginArray();
        for (int i = 0; i < count; i++) {
            j.value(notes[i]);
        }
        j.endArray().endObject();
    }
}
