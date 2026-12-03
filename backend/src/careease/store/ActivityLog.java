package careease.store;

import careease.model.Activity;

import java.time.LocalDateTime;

/** activities.txt: recent activity lines. When the array is full the oldest line is dropped. */
public class ActivityLog extends TextFileStore {
    public static final int MAX = 200;

    private Activity[] items = new Activity[MAX];
    private int count;
    private int nextId = 1;

    public ActivityLog(String folder) {
        super(folder + "/activities.txt");
    }

    public void add(String type, String title, LocalDateTime when) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        // keep the array in time order (insertion sort step), so "newest" is always the last element
        int i = count - 1;
        while (i >= 0 && items[i].getTime().isAfter(when)) {
            items[i + 1] = items[i];
            i--;
        }
        items[i + 1] = new Activity(nextId++, type, title, when);
        count++;
    }

    public int size() { return count; }

    /** Newest first: index 0 is the latest activity. */
    public Activity newest(int index) {
        return items[count - 1 - index];
    }

    /** Entries of this type whose title starts with the given words (e.g. "Took "), since a moment. */
    public int countSince(String type, String titleStart, LocalDateTime since) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].getType().equals(type) && items[i].getTitle().startsWith(titleStart) && items[i].getTime().isAfter(since)) {
                n++;
            }
        }
        return n;
    }

    public int countSince(String type, LocalDateTime since) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].getType().equals(type) && items[i].getTime().isAfter(since)) {
                n++;
            }
        }
        return n;
    }

    @Override
    protected String header() {
        return "# id|type|title|time";
    }

    @Override
    protected void clear() {
        items = new Activity[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        Activity a = Activity.fromLine(f);
        if (count < MAX) {
            items[count++] = a;
        }
        nextId = Math.max(nextId, a.getId() + 1);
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
