package careease.food;

import careease.rx.Patterns;

/**
 * A well-known way a medicine and food affect each other, as a pharmacist would explain it. CareEase only shows a
 * note when one of the person's own medicines matches and the dish really has that food; it never tells anyone to
 * stop or change a medicine - each note ends by pointing to the doctor or pharmacist.
 *
 * Inheritance hierarchy: MedicineFoodNote <- VitaminKNote, PotassiumNote, DairyNote, RegularMealsNote
 */
public abstract class MedicineFoodNote {
    /** Medicine names (generic and common brands) this note is about, as a regular expression. */
    protected abstract String medicineWords();

    /** True when this dish has the food the note is about. */
    protected abstract boolean concerns(Recipe r, Nutrition n);

    /** The note in one language, naming the person's medicine and the foods in this dish. */
    protected abstract String text(String medicine, String foods, Recipe r, Nutrition n, int lang);

    /** The ingredients in this dish that the note is about, by name, for the sentence. */
    protected abstract boolean isFood(Ingredient g, double grams);

    public boolean matches(String medicineName) {
        return medicineName != null && Patterns.find(medicineName, "\\b(?:" + medicineWords() + ")");
    }

    /** The note for this dish and medicine, or null when it does not apply. */
    public String noteFor(Recipe r, Nutrition n, String medicineName, int lang) {
        if (!matches(medicineName) || !concerns(r, n)) {
            return null;
        }
        String foods = "";
        for (int i = 0; i < r.ingredientCount(); i++) {
            Ingredient g = r.ingredient(i);
            if (isFood(g, g.grams(r.amount(i), r.unit(i)))) {
                foods += (foods.isEmpty() ? "" : ", ") + g.name(lang).toLowerCase();
            }
        }
        return text(medicineName.trim(), foods, r, n, lang);
    }
}
