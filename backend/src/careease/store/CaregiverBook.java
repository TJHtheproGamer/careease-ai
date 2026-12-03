package careease.store;

import careease.care.Caregiver;

/** caregivers.txt: up to 5 family members or carers. */
public class CaregiverBook extends TextFileStore {
    public static final int MAX = 5;

    private Caregiver[] items = new Caregiver[MAX];
    private int count;
    private int nextId = 1;

    public CaregiverBook(String folder) {
        super(folder + "/caregivers.txt");
    }

    public int size() { return count; }
    public Caregiver get(int i) { return items[i]; }
    public boolean isFull() { return count == MAX; }

    public Caregiver add(String name, String relation, String phone) {
        Caregiver c = new Caregiver(nextId++, name, relation, phone);
        items[count++] = c;
        return c;
    }

    public Caregiver findById(int id) {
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

    /** "Mei Ling, Ahmad" - who an alert goes to; empty when nobody is saved. */
    public String names() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < count; i++) {
            if (i > 0) {
                sb.append(", ");
            }
            sb.append(items[i].getName());
        }
        return sb.toString();
    }

    @Override
    protected String header() {
        return "# id|name|relation|phone|familyLink|familyCode";
    }

    @Override
    protected void clear() {
        items = new Caregiver[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        if (count < MAX) {
            Caregiver c = Caregiver.fromLine(f);
            items[count++] = c;
            nextId = Math.max(nextId, c.getId() + 1);
        }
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
