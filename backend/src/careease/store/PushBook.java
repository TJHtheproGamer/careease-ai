package careease.store;

import careease.push.PushSubscription;

/** push_subscriptions.txt (in the accounts folder): every device that turned on pop-up reminders. */
public class PushBook extends TextFileStore {
    public static final int MAX = 2000;

    private PushSubscription[] items = new PushSubscription[MAX];
    private int count;

    public PushBook(String folder) {
        super(folder + "/push_subscriptions.txt");
    }

    public int size() { return count; }
    public PushSubscription get(int i) { return items[i]; }

    /** Adds the device, or replaces it when the same browser subscribes again (same push address). */
    public void put(PushSubscription s) {
        int at = indexOf(s.getEndpoint());
        if (at >= 0) {
            items[at] = s;
            return;
        }
        if (count == MAX) {
            remove(items[0].getEndpoint()); // the oldest device makes room
        }
        items[count++] = s;
    }

    public boolean remove(String endpoint) {
        int at = indexOf(endpoint);
        if (at < 0) {
            return false;
        }
        for (int i = at + 1; i < count; i++) {
            items[i - 1] = items[i];
        }
        items[--count] = null;
        return true;
    }

    public int countFor(int accountId) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].getAccountId() == accountId) {
                n++;
            }
        }
        return n;
    }

    private int indexOf(String endpoint) {
        for (int i = 0; i < count; i++) {
            if (items[i].getEndpoint().equals(endpoint)) {
                return i;
            }
        }
        return -1;
    }

    @Override
    protected String header() {
        return "# accountId|endpoint|p256dh|auth|lang|zone";
    }

    @Override
    protected void clear() {
        items = new PushSubscription[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        put(PushSubscription.fromLine(f));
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
