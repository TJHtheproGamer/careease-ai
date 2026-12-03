package careease.store;

import careease.garden.Keepsake;

/** keepsakes.txt: Garden Memories and kept Rainy Thoughts, oldest first. The person can delete any of them. */
public class KeepsakeBox extends TextFileStore {
    public static final int MAX = 200;

    private Keepsake[] items = new Keepsake[MAX];
    private int count;
    private int nextId = 1;

    public KeepsakeBox(String folder) {
        super(folder + "/keepsakes.txt");
    }

    public int newId() { return nextId++; }
    public int size() { return count; }
    public Keepsake get(int i) { return items[i]; }
    public boolean isFull() { return count == MAX; }

    public void add(Keepsake k) {
        if (count < MAX) {
            items[count++] = k;
        }
    }

    public Keepsake findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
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

    /** How many keepsakes of this type (MEMORY or CLOUD). */
    public int countOf(String type) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].type().equals(type)) {
                n++;
            }
        }
        return n;
    }

    @Override
    protected String header() {
        return "# TYPE|id|time|text|shape   (MEMORY = Garden Memory, CLOUD = kept Rainy Thought)";
    }

    @Override
    protected void clear() {
        items = new Keepsake[MAX];
        count = 0;
        nextId = 1;
    }

    @Override
    protected void readRecord(String[] f) {
        Keepsake k = Keepsake.fromLine(f);
        nextId = Math.max(nextId, k.getId() + 1);
        add(k);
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
