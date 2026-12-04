package careease.food;

import careease.store.MealPlan;

/**
 * Fills the empty meals of the week. For each meal it only uses recipes without an allergen on the person's list,
 * puts the ones that suit their health notes first, and rotates through them so the same dish is not served two
 * days in a row.
 */
public final class MealPlanner {
    private MealPlanner() {
    }

    /** Fills every empty meal it can; returns how many meals it filled. */
    public static int fillWeek(MealPlan plan, String conditions, String allergyNotes) {
        int filled = 0;
        for (int s = 0; s < MealSlots.size(); s++) {
            Recipe[] choices = choices(MealSlots.get(s).key(), conditions, allergyNotes);
            int n = count(choices);
            if (n == 0) {
                continue;
            }
            for (int d = 0; d < MealPlan.DAYS; d++) {
                if (plan.get(d, s) != null) {
                    continue;
                }
                String yesterday = d > 0 ? plan.get(d - 1, s) : null;
                Recipe pick = choices[(d + s) % n];
                if (n > 1 && pick.getKey().equals(yesterday)) {
                    pick = choices[(d + s + 1) % n];
                }
                plan.set(d, s, pick.getKey());
                filled++;
            }
        }
        return filled;
    }

    /** Safe recipes for this meal, best suited first (a stable selection sort on the plain array). */
    static Recipe[] choices(String slotKey, String conditions, String allergyNotes) {
        Recipe[] out = new Recipe[RecipeBook.size()];
        int n = 0;
        for (int i = 0; i < RecipeBook.size(); i++) {
            Recipe r = RecipeBook.get(i);
            if (r.getSlot().equals(slotKey) && r.safeFor(allergyNotes)) {
                out[n++] = r;
            }
        }
        for (int i = 0; i < n; i++) {
            int best = i;
            for (int k = i + 1; k < n; k++) {
                if (out[k].suitScore(conditions) > out[best].suitScore(conditions)) {
                    best = k;
                }
            }
            Recipe chosen = out[best];
            for (int k = best; k > i; k--) {
                out[k] = out[k - 1];
            }
            out[i] = chosen;
        }
        return out;
    }

    private static int count(Recipe[] a) {
        int n = 0;
        while (n < a.length && a[n] != null) {
            n++;
        }
        return n;
    }
}
