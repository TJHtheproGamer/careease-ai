package careease.account;

/**
 * One sign-in account. The password itself is never kept: only a random salt and the PBKDF2 hash of
 * salt + password, so even someone who reads accounts.txt cannot see anybody's password.
 */
public class Account {
    private final int id;
    private final String username;
    private final int iterations;
    private final String salt;
    private final String hash;
    private final String createdOn;

    public Account(int id, String username, int iterations, String salt, String hash, String createdOn) {
        this.id = id;
        this.username = username;
        this.iterations = iterations;
        this.salt = salt;
        this.hash = hash;
        this.createdOn = createdOn;
    }

    public int getId() { return id; }
    public String getUsername() { return username; }
    public int getIterations() { return iterations; }
    public String getSalt() { return salt; }
    public String getHash() { return hash; }
    public String getCreatedOn() { return createdOn; }

    /** id|username|iterations|salt|hash|createdOn (usernames are limited to a-z 0-9 . _ - so no '|' can appear). */
    public String toLine() {
        return id + "|" + username + "|" + iterations + "|" + salt + "|" + hash + "|" + createdOn;
    }

    public static Account fromLine(String[] f) {
        return new Account(Integer.parseInt(f[0]), f[1], Integer.parseInt(f[2]), f[3], f[4], f[5]);
    }
}
