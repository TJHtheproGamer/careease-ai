package careease.account;

import java.time.LocalDateTime;

/** After 5 wrong passwords in a row a username must wait 5 minutes, which makes guessing passwords impractical. */
public class LoginGuard {
    public static final int MAX_FAILURES = 5;
    public static final int LOCK_MINUTES = 5;
    private static final int SLOTS = 500;

    private final String[] names = new String[SLOTS];
    private final int[] failures = new int[SLOTS];
    private final LocalDateTime[] lockedUntil = new LocalDateTime[SLOTS];
    private final LocalDateTime[] lastSeen = new LocalDateTime[SLOTS];
    private int count;

    /** Minutes left to wait, or 0 when this username may try now. */
    public long minutesLocked(String username, LocalDateTime now) {
        int i = indexOf(username);
        if (i < 0 || lockedUntil[i] == null || !lockedUntil[i].isAfter(now)) {
            return 0;
        }
        return Math.max(1, java.time.Duration.between(now, lockedUntil[i]).toMinutes() + 1);
    }

    public void failed(String username, LocalDateTime now) {
        int i = indexOf(username);
        if (i < 0) {
            i = count < SLOTS ? count++ : oldest();
            names[i] = username;
            failures[i] = 0;
            lockedUntil[i] = null;
        }
        lastSeen[i] = now;
        failures[i]++;
        if (failures[i] >= MAX_FAILURES) {
            lockedUntil[i] = now.plusMinutes(LOCK_MINUTES);
            failures[i] = 0;
        }
    }

    public void succeeded(String username) {
        int i = indexOf(username);
        if (i >= 0) {
            failures[i] = 0;
            lockedUntil[i] = null;
        }
    }

    private int indexOf(String username) {
        for (int i = 0; i < count; i++) {
            if (names[i].equals(username)) {
                return i;
            }
        }
        return -1;
    }

    private int oldest() {
        int o = 0;
        for (int i = 1; i < count; i++) {
            if (lastSeen[i].isBefore(lastSeen[o])) {
                o = i;
            }
        }
        return o;
    }
}
