package careease.food;

import careease.store.MealPlan;
import careease.util.JsonBuilder;

/**
 * Everything to buy for the planned week: the same ingredient in the same measure is added up across meals, the
 * amounts are scaled to how many people eat, and the list is sorted by shop section, then by name.
 */
public class ShoppingList {
    private static final int MAX = 64;

    private final Ingredient[] items = new Ingredient[MAX];
    private final String[] units = new String[MAX];
    private final double[] amounts = new double[MAX];
    private final int[] meals = new int[MAX];
    private int count;
    private int plannedMeals;

    public static ShoppingList forWeek(MealPlan plan, int people) {
        ShoppingList list = new ShoppingList();
        double scale = people / (double) Recipe.SERVES;
        for (int d = 0; d < MealPlan.DAYS; d++) {
            for (int s = 0; s < MealSlots.size(); s++) {
                Recipe r = plan.get(d, s) == null ? null : RecipeBook.byKey(plan.get(d, s));
                if (r == null) {
                    continue;
                }
                list.plannedMeals++;
                for (int i = 0; i < r.ingredientCount(); i++) {
                    list.add(r.ingredient(i), r.unit(i), r.amount(i) * scale);
                }
            }
        }
        list.sort();
        return list;
    }

    private void add(Ingredient ing, String unit, double amount) {
        for (int i = 0; i < count; i++) {
            if (items[i] == ing && units[i].equals(unit)) {
                amounts[i] += amount;
                meals[i]++;
                return;
            }
        }
        if (count == MAX) {
            return;
        }
        items[count] = ing;
        units[count] = unit;
        amounts[count] = amount;
        meals[count] = 1;
        count++;
    }

    /** Insertion sort by section, then English name. */
    private void sort() {
        for (int i = 1; i < count; i++) {
            Ingredient ing = items[i];
            String unit = units[i];
            double amount = amounts[i];
            int used = meals[i];
            int k = i - 1;
            while (k >= 0 && before(ing, items[k])) {
                items[k + 1] = items[k];
                units[k + 1] = units[k];
                amounts[k + 1] = amounts[k];
                meals[k + 1] = meals[k];
                k--;
            }
            items[k + 1] = ing;
            units[k + 1] = unit;
            amounts[k + 1] = amount;
            meals[k + 1] = used;
        }
    }

    private static boolean before(Ingredient a, Ingredient b) {
        int sa = Pantry.sectionIndex(a.getSection()), sb = Pantry.sectionIndex(b.getSection());
        return sa != sb ? sa < sb : a.name(0).compareTo(b.name(0)) < 0;
    }

    public int size() { return count; }
    public int getPlannedMeals() { return plannedMeals; }
    public Ingredient item(int i) { return items[i]; }
    public double amount(int i) { return amounts[i]; }
    public String unit(int i) { return units[i]; }

    /** {plannedMeals, people, sections:[{key, name, items:[{key, name, amount, unit, meals}]}]} - empty sections left out. */
    public void toJson(JsonBuilder j, int lang, int people) {
        j.beginObject().field("plannedMeals", plannedMeals).field("people", people).key("sections").beginArray();
        int i = 0;
        while (i < count) {
            int section = Pantry.sectionIndex(items[i].getSection());
            j.beginObject().field("key", Pantry.SECTIONS[section]).field("name", Pantry.sectionName(section, lang)).key("items").beginArray();
            while (i < count && Pantry.sectionIndex(items[i].getSection()) == section) {
                j.beginObject().field("key", items[i].getKey() + "_" + units[i]).field("name", items[i].name(lang))
                        .field("amount", Unit.amount(amounts[i], units[i])).field("unit", Unit.label(units[i], lang))
                        .field("meals", meals[i]).endObject();
                i++;
            }
            j.endArray().endObject();
        }
        j.endArray().endObject();
    }
}
