package careease.store;

import careease.garden.WellbeingEntry;

import java.time.LocalDate;

/** mindgarden.txt: every finished MindGarden activity (check-ins, breathing, Rainy Thoughts, challenges), oldest first. */
public class GardenJournal extends TextFileStore {
    public static final int MAX = 1000;

    private WellbeingEntry[] items = new WellbeingEntry[MAX];
    private int count;
    private int nextId = 1;

    public GardenJournal(String folder) {
        super(folder + "/mindgarden.txt");
    }

    public int newId() { return nextId++; }
    public int size() { return count; }
    public WellbeingEntry get(int i) { return items[i]; }

    public void add(WellbeingEntry e) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = e;
    }

    /** The first entry of this type on that day, or null. */
    public WellbeingEntry findOn(String type, LocalDate day) {
        for (int i = 0; i < count; i++) {
            if (items[i].type().equals(type) && items[i].getDate().equals(day)) {
                return items[i];
            }
        }
        return null;
    }

    public int countOn(String type, LocalDate day) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].type().equals(type) && items[i].getDate().equals(day)) {
                n++;
            }
        }
        return n;
    }

    /** How many entries of this type on that day earned a reward. */
    public int rewardedOn(String type, LocalDate day) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].isRewarded() && items[i].type().equals(type) && items[i].getDate().equals(day)) {
                n++;
            }
        }
        return n;
    }

    /** Entries (of any type when type is null) from day 'from' to day 'to', both included. */
    public int countBetween(String type, LocalDate from, LocalDate to) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            LocalDate d = items[i].getDate();
            if ((type == null || items[i].type().equals(type)) && !d.isBefore(from) && !d.isAfter(to)) {
                n++;
            }
        }
        return n;
    }

    public int countOf(String type) {
        return countBetween(type, LocalDate.MIN, LocalDate.MAX);
    }

    /** The day of the newest entry, or null when there is none. */
    public LocalDate lastDay() {
        return count == 0 ? null : items[count - 1].getDate();
    }

    public WellbeingEntry findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
    }

    /** Deletes an entry (the person's choice). Rewards already earned stay in the garden. */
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
        return "# TYPE|id|time|rewarded|...  CHECKIN:emotion|note  BREATHING:inhale|exhale|cycles  THOUGHT:choice|reflected|theme  CHALLENGE:number";
    }

    @Override
    protected void clear() {
        items = new WellbeingEntry[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        WellbeingEntry e = WellbeingEntry.fromLine(f);
        nextId = Math.max(nextId, e.getId() + 1);
        add(e);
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
