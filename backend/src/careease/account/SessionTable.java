package careease.account;

import careease.exception.DataFileException;
import careease.store.TextFileStore;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;

/**
 * Who is signed in: a random 256-bit token (kept in the browser as an HttpOnly cookie) mapped to an account id.
 * Older people should not be asked for their password again and again, so a session lasts 30 days and every visit
 * pushes that back (at most once a day). Sessions are kept in sessions.txt, so restarting the server does not sign
 * anyone out. The file holds only a SHA-256 fingerprint of each token: someone who reads it cannot sign in with it.
 */
public class SessionTable extends TextFileStore {
    public static final int MAX = 2000;
    public static final int DAYS = 30;

    private String[] hashes = new String[MAX];
    private int[] accountIds = new int[MAX];
    private LocalDateTime[] expires = new LocalDateTime[MAX];
    private int count;

    /** folder: where sessions.txt is kept; null keeps sessions in memory only. */
    public SessionTable(String folder) {
        super(folder == null ? null : folder + "/sessions.txt");
    }

    public String start(int accountId, LocalDateTime now) {
        removeExpired(now);
        if (count == MAX) {
            removeAt(oldest());
        }
        String token = PasswordHasher.randomHex(32);
        hashes[count] = fingerprint(token);
        accountIds[count] = accountId;
        expires[count] = now.plusDays(DAYS);
        count++;
        persist();
        return token;
    }

    /** The account id for this token, or -1 when it is unknown or expired. */
    public int find(String token, LocalDateTime now) {
        int i = indexOf(token);
        if (i < 0) {
            return -1;
        }
        if (expires[i].isBefore(now)) {
            removeAt(i);
            persist();
            return -1;
        }
        return accountIds[i];
    }

    /**
     * Moves the end of a session that is in use back to 30 days from now. Only does it when a day or more has
     * passed, so the file is written at most once a day per person. Returns true when it was moved.
     */
    public boolean renew(String token, LocalDateTime now) {
        int i = indexOf(token);
        if (i < 0 || expires[i].isBefore(now) || expires[i].isAfter(now.plusDays(DAYS - 1))) {
            return false;
        }
        expires[i] = now.plusDays(DAYS);
        persist();
        return true;
    }

    public void end(String token) {
        int i = indexOf(token);
        if (i >= 0) {
            removeAt(i);
            persist();
        }
    }

    public int size() { return count; }

    private int indexOf(String token) {
        if (token == null || token.length() != 64) {
            return -1;
        }
        String h = fingerprint(token);
        for (int i = 0; i < count; i++) {
            if (MessageDigest.isEqual(hashes[i].getBytes(StandardCharsets.US_ASCII), h.getBytes(StandardCharsets.US_ASCII))) {
                return i;
            }
        }
        return -1;
    }

    static String fingerprint(String token) {
        try {
            return PasswordHasher.toHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available in this Java runtime", e);
        }
    }

    /** Saving sessions is a convenience: if the disk is not writable, people simply stay signed in until a restart. */
    private void persist() {
        if (path == null) {
            return;
        }
        try {
            save();
        } catch (DataFileException e) {
            System.out.println("Could not save sessions: " + e.getMessage());
        }
    }

    private void removeExpired(LocalDateTime now) {
        for (int i = count - 1; i >= 0; i--) {
            if (expires[i].isBefore(now)) {
                removeAt(i);
            }
        }
    }

    private int oldest() {
        int o = 0;
        for (int i = 1; i < count; i++) {
            if (expires[i].isBefore(expires[o])) {
                o = i;
            }
        }
        return o;
    }

    private void removeAt(int i) {
        for (int k = i + 1; k < count; k++) {
            hashes[k - 1] = hashes[k];
            accountIds[k - 1] = accountIds[k];
            expires[k - 1] = expires[k];
        }
        count--;
        hashes[count] = null;
        expires[count] = null;
    }

    @Override
    public boolean exists() {
        return path != null && super.exists();
    }

    @Override
    protected String header() {
        return "# sha256(token)|accountId|expires (the token itself is never stored)";
    }

    @Override
    protected void clear() {
        hashes = new String[MAX];
        accountIds = new int[MAX];
        expires = new LocalDateTime[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        if (count < MAX && f.length >= 3 && f[0].length() == 64) {
            hashes[count] = f[0];
            accountIds[count] = Integer.parseInt(f[1].trim());
            expires[count] = LocalDateTime.parse(f[2].trim());
            count++;
        }
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = hashes[i] + "|" + accountIds[i] + "|" + expires[i];
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
