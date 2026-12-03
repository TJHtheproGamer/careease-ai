package careease.store;

import careease.account.Account;

/** accounts.txt: every sign-in account (usernames and password hashes, never passwords). */
public class AccountBook extends TextFileStore {
    public static final int MAX = 1000;

    private Account[] items = new Account[MAX];
    private int count;
    private int nextId = 1;

    public AccountBook(String folder) {
        super(folder + "/accounts.txt");
    }

    public int size() { return count; }
    public Account get(int i) { return items[i]; }
    public boolean isFull() { return count == MAX; }
    public int newId() { return nextId++; }

    public void add(Account a) {
        items[count++] = a;
    }

    /** Usernames are stored in lower case, so this match ignores case. */
    public Account findByUsername(String username) {
        for (int i = 0; i < count; i++) {
            if (items[i].getUsername().equals(username)) {
                return items[i];
            }
        }
        return null;
    }

    public Account findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
    }

    @Override
    protected String header() {
        return "# id|username|iterations|salt|hash|createdOn";
    }

    @Override
    protected void clear() {
        items = new Account[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        if (count < MAX && f.length >= 6) {
            Account a = Account.fromLine(f);
            items[count++] = a;
            nextId = Math.max(nextId, a.getId() + 1);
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
