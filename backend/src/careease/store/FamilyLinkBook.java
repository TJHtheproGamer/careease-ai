package careease.store;

/**
 * family_links.txt: which private family link (and short code) opens which person's caregiver site.
 * Only SHA-256 fingerprints of links and codes are kept here, so this file alone never lets anyone in.
 * The older person's own caregivers.txt keeps the link itself, so they can share it again.
 */
public class FamilyLinkBook extends TextFileStore {
    public static final int MAX = 5000;

    private String[] linkHashes = new String[MAX];
    private String[] codeHashes = new String[MAX];
    private int[] accountIds = new int[MAX];
    private int[] caregiverIds = new int[MAX];
    private int count;

    public FamilyLinkBook(String folder) {
        super(folder + "/family_links.txt");
    }

    public int size() { return count; }
    public boolean isFull() { return count == MAX; }

    public void add(String linkHash, String codeHash, int accountId, int caregiverId) {
        linkHashes[count] = linkHash;
        codeHashes[count] = codeHash;
        accountIds[count] = accountId;
        caregiverIds[count] = caregiverId;
        count++;
    }

    /** Index of the link with this fingerprint, or -1. */
    public int findByLink(String linkHash) {
        for (int i = 0; i < count; i++) {
            if (linkHashes[i].equals(linkHash)) {
                return i;
            }
        }
        return -1;
    }

    public int findByCode(String codeHash) {
        for (int i = 0; i < count; i++) {
            if (codeHashes[i].equals(codeHash)) {
                return i;
            }
        }
        return -1;
    }

    public int accountAt(int i) { return accountIds[i]; }
    public int caregiverAt(int i) { return caregiverIds[i]; }

    /** Turns off every link of this caregiver. Returns true when one was removed. */
    public boolean removeFor(int accountId, int caregiverId) {
        boolean removed = false;
        for (int i = count - 1; i >= 0; i--) {
            if (accountIds[i] == accountId && caregiverIds[i] == caregiverId) {
                for (int k = i + 1; k < count; k++) {
                    linkHashes[k - 1] = linkHashes[k];
                    codeHashes[k - 1] = codeHashes[k];
                    accountIds[k - 1] = accountIds[k];
                    caregiverIds[k - 1] = caregiverIds[k];
                }
                count--;
                linkHashes[count] = null;
                codeHashes[count] = null;
                removed = true;
            }
        }
        return removed;
    }

    @Override
    protected String header() {
        return "# sha256(link)|sha256(code)|accountId|caregiverId (links and codes themselves are never stored here)";
    }

    @Override
    protected void clear() {
        linkHashes = new String[MAX];
        codeHashes = new String[MAX];
        accountIds = new int[MAX];
        caregiverIds = new int[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        if (count < MAX && f.length >= 4) {
            add(f[0], f[1], Integer.parseInt(f[2].trim()), Integer.parseInt(f[3].trim()));
        }
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = linkHashes[i] + "|" + codeHashes[i] + "|" + accountIds[i] + "|" + caregiverIds[i];
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
