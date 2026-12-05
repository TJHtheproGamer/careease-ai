package careease.store;

import careease.food.SavedMeal;

/** meal_checks.txt: the meals the person checked, oldest first. When full the oldest is dropped. */
public class MealCheckLog extends TextFileStore {
    public static final int MAX = 200;

    private SavedMeal[] items = new SavedMeal[MAX];
    private int count;
    private int nextId = 1;

    public MealCheckLog(String folder) {
        super(folder + "/meal_checks.txt");
    }

    public int newId() { return nextId++; }
    public int size() { return count; }

    public void add(SavedMeal m) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = m;
    }

    /** Newest first. */
    public SavedMeal newest(int index) {
        return items[count - 1 - index];
    }

    public boolean remove(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                for (int k = i + 1; k < count; k++) {
                    items[k - 1] = items[k];
                }
                items[--count] = null;
                return true;
            }
        }
        return false;
    }

    @Override
    protected String header() {
        return "# id|time|foods|stars";
    }

    @Override
    protected void clear() {
        items = new SavedMeal[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        SavedMeal m = SavedMeal.fromLine(f);
        nextId = Math.max(nextId, m.getId() + 1);
        add(m);
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = items[i].toLine();
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
