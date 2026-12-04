package careease.store;

import careease.food.MealSlots;

/** meal_plan.txt: the week's meals, one line per planned meal (day 0 = Monday, slot = BREAKFAST/LUNCH/DINNER/SNACK). */
public class MealPlan extends TextFileStore {
    public static final int DAYS = 7;

    private String[][] plan = new String[DAYS][MealSlots.size()];

    public MealPlan(String folder) {
        super(folder + "/meal_plan.txt");
    }

    /** Recipe key planned for that day and meal, or null. */
    public String get(int day, int slot) {
        return plan[day][slot];
    }

    public void set(int day, int slot, String recipeKey) {
        plan[day][slot] = recipeKey;
    }

    public void clearAll() {
        plan = new String[DAYS][MealSlots.size()];
    }

    public int filledCount() {
        int n = 0;
        for (int d = 0; d < DAYS; d++) {
            for (int s = 0; s < MealSlots.size(); s++) {
                if (plan[d][s] != null) {
                    n++;
                }
            }
        }
        return n;
    }

    @Override
    protected String header() {
        return "# day(0=Mon)|meal|recipe";
    }

    @Override
    protected void clear() {
        clearAll();
    }

    @Override
    protected void readRecord(String[] f) {
        int day = Integer.parseInt(f[0]);
        int slot = MealSlots.indexOf(f[1]);
        if (day < 0 || day >= DAYS || slot < 0 || f[2].isBlank()) {
            throw new IllegalArgumentException("not a day and meal");
        }
        plan[day][slot] = f[2];
    }

    @Override
    protected int writeRecords(String[] out) {
        int n = 0;
        for (int d = 0; d < DAYS; d++) {
            for (int s = 0; s < MealSlots.size(); s++) {
                if (plan[d][s] != null) {
                    out[n++] = d + "|" + MealSlots.get(s).key() + "|" + plan[d][s];
                }
            }
        }
        return n;
    }

    @Override
    protected int recordCapacity() {
        return DAYS * MealSlots.size();
    }
}
