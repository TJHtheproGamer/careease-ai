package careease.account;

import java.time.LocalDateTime;

/**
 * Who is signed in: a random 256-bit token (kept in the browser as an HttpOnly cookie) mapped to an account id.
 * Plain arrays; a session ends after 7 days, on sign-out, or when the server restarts.
 */
public class SessionTable {
    public static final int MAX = 2000;
    public static final int DAYS = 7;

    private final String[] tokens = new String[MAX];
    private final int[] accountIds = new int[MAX];
    private final LocalDateTime[] expires = new LocalDateTime[MAX];
    private int count;

    public String start(int accountId, LocalDateTime now) {
        removeExpired(now);
        if (count == MAX) {
            removeAt(oldest());
        }
        String token = PasswordHasher.randomHex(32);
        tokens[count] = token;
        accountIds[count] = accountId;
        expires[count] = now.plusDays(DAYS);
        count++;
        return token;
    }

    /** The account id for this token, or -1 when it is unknown or expired. */
    public int find(String token, LocalDateTime now) {
        if (token == null || token.length() != 64) {
            return -1;
        }
        for (int i = 0; i < count; i++) {
            if (tokens[i].equals(token)) {
                if (expires[i].isBefore(now)) {
                    removeAt(i);
                    return -1;
                }
                return accountIds[i];
            }
        }
        return -1;
    }

    public void end(String token) {
        for (int i = 0; i < count; i++) {
            if (tokens[i].equals(token)) {
                removeAt(i);
                return;
            }
        }
    }

    public int size() { return count; }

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
            tokens[k - 1] = tokens[k];
            accountIds[k - 1] = accountIds[k];
            expires[k - 1] = expires[k];
        }
        count--;
        tokens[count] = null;
        expires[count] = null;
    }
}
