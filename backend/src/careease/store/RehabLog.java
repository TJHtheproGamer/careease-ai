package careease.store;

import careease.rehab.RehabSession;

/** rehab_sessions.txt: finished RehabVision practices, oldest first. When full the oldest is dropped. */
public class RehabLog extends TextFileStore {
    public static final int MAX = 100;

    private RehabSession[] items = new RehabSession[MAX];
    private int count;
    private int nextId = 1;

    public RehabLog(String folder) {
        super(folder + "/rehab_sessions.txt");
    }

    public int newId() { return nextId++; }
    public int size() { return count; }

    public void add(RehabSession s) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = s;
    }

    /** Newest first. */
    public RehabSession newest(int index) {
        return items[count - 1 - index];
    }

    @Override
    protected String header() {
        return "# id|exercise|startedAt|seconds|reps|targetReps|fastReps|partialReps|bestAngle|source|goodFormPercent";
    }

    @Override
    protected void clear() {
        items = new RehabSession[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        RehabSession s = RehabSession.fromLine(f);
        nextId = Math.max(nextId, s.getId() + 1);
        add(s);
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
