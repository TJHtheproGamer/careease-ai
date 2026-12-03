package careease.account;

import careease.ai.AiService;
import careease.core.CareEaseSystem;
import careease.exception.AuthException;
import careease.exception.CareEaseException;
import careease.exception.DataFileException;
import careease.exception.InvalidInputException;
import careease.exception.TooManyAttemptsException;
import careease.store.AccountBook;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Sign-up, sign-in and sessions. Every account gets its own data folder (folder/u{id}/...) with its own
 * CareEaseSystem, so nobody ever sees another person's medicines, reports or garden.
 * A few recently used systems are kept in memory; the rest are loaded from their text files when needed.
 */
public class AccountService {
    public static final int MIN_PASSWORD = 8;
    public static final int MAX_PASSWORD = 100;
    private static final int MAX_LOADED = 25;
    private static final String[] TOO_COMMON = {
        "password", "12345678", "123456789", "1234567890", "qwertyui", "qwerty123", "password1", "11111111", "abcd1234", "iloveyou",
    };

    private final String folder;
    private final String configPath;
    private final boolean demo;
    private final AccountBook accounts;
    private final SessionTable sessions = new SessionTable();
    private final LoginGuard guard = new LoginGuard();
    private final AiService publicAi;

    private final int[] loadedIds = new int[MAX_LOADED];
    private final CareEaseSystem[] loaded = new CareEaseSystem[MAX_LOADED];
    private final long[] lastUsed = new long[MAX_LOADED];
    private int loadedCount;
    private long tick;

    /** folder: where accounts.txt and every u{id}/ data folder live. demo: new accounts start with the fictional sample data. */
    public AccountService(String folder, String configPath, boolean demo) {
        this.folder = folder;
        this.configPath = configPath;
        this.demo = demo;
        this.accounts = new AccountBook(folder);
        this.publicAi = new AiService(configPath, folder + "/public_ai_log.txt");
    }

    public void load() throws DataFileException {
        if (accounts.exists()) {
            accounts.load();
        }
    }

    public boolean isDemo() { return demo; }
    public AccountBook getAccounts() { return accounts; }
    public SessionTable getSessions() { return sessions; }

    /** AI settings for screens shown before anyone signs in (only used to report whether AI is set up). */
    public AiService getPublicAi() { return publicAi; }

    /** True on hosting whose disk is wiped on restart (Render's free plan), so the sign-in page can say so honestly. */
    public static boolean storageMayReset() {
        return System.getenv("RENDER") != null;
    }

    public static String cleanUsername(String raw) {
        return raw == null ? "" : raw.trim().toLowerCase();
    }

    public Account signUp(String rawUsername, String password) throws CareEaseException {
        String username = cleanUsername(rawUsername);
        if (!username.matches("[a-z0-9][a-z0-9._-]{2,29}")) {
            throw new InvalidInputException("username",
                    "Use 3 to 30 letters or numbers for your username (you may also use . _ -).");
        }
        checkPassword(username, password);
        if (accounts.findByUsername(username) != null) {
            throw new InvalidInputException("username", "That username is already taken. Please choose another one.");
        }
        if (accounts.isFull()) {
            throw new InvalidInputException("username", "No more accounts can be created on this server.");
        }
        String salt = PasswordHasher.newSalt();
        Account a = new Account(accounts.newId(), username, PasswordHasher.ITERATIONS, salt,
                PasswordHasher.hash(password, salt, PasswordHasher.ITERATIONS), LocalDate.now().toString());
        accounts.add(a);
        accounts.save();
        systemFor(a); // creates the person's own empty data folder now
        return a;
    }

    private void checkPassword(String username, String password) throws InvalidInputException {
        if (password == null || password.length() < MIN_PASSWORD) {
            throw new InvalidInputException("password", "Your password needs at least " + MIN_PASSWORD + " characters.");
        }
        if (password.length() > MAX_PASSWORD) {
            throw new InvalidInputException("password", "Your password can have at most " + MAX_PASSWORD + " characters.");
        }
        if (password.equalsIgnoreCase(username)) {
            throw new InvalidInputException("password", "Your password must be different from your username.");
        }
        for (int i = 0; i < TOO_COMMON.length; i++) {
            if (password.equalsIgnoreCase(TOO_COMMON[i])) {
                throw new InvalidInputException("password", "That password is too easy to guess. Please choose another one.");
            }
        }
    }

    public Account signIn(String rawUsername, String password, LocalDateTime now) throws CareEaseException {
        String username = cleanUsername(rawUsername);
        if (username.isEmpty() || password == null || password.isEmpty()) {
            throw new AuthException("Please type your username and password.", username.isEmpty() ? "username" : "password");
        }
        long wait = guard.minutesLocked(username, now);
        if (wait > 0) {
            throw new TooManyAttemptsException("Too many wrong passwords. Please wait " + wait + " minute"
                    + (wait == 1 ? "" : "s") + " and try again.");
        }
        Account a = accounts.findByUsername(username);
        // check a password even for unknown usernames, so the answer takes the same time either way
        boolean ok = a != null
                ? PasswordHasher.matches(password, a.getSalt(), a.getIterations(), a.getHash())
                : PasswordHasher.matches(password, "00000000000000000000000000000000", PasswordHasher.ITERATIONS, "0");
        if (!ok) {
            guard.failed(username, now);
            throw new AuthException("That username and password do not match. Please try again.", "password");
        }
        guard.succeeded(username);
        return a;
    }

    public String startSession(Account a, LocalDateTime now) {
        return sessions.start(a.getId(), now);
    }

    /** The signed-in account for this cookie token, or null. */
    public Account accountFor(String token, LocalDateTime now) {
        int id = sessions.find(token, now);
        return id < 0 ? null : accounts.findById(id);
    }

    public void signOut(String token) {
        if (token != null) {
            sessions.end(token);
        }
    }

    /** This person's own CareEaseSystem, loaded from (or created in) folder/u{id}. */
    public CareEaseSystem systemFor(Account a) throws DataFileException {
        tick++;
        for (int i = 0; i < loadedCount; i++) {
            if (loadedIds[i] == a.getId()) {
                lastUsed[i] = tick;
                return loaded[i];
            }
        }
        CareEaseSystem s = new CareEaseSystem(folder + "/u" + a.getId(), configPath, demo);
        s.load();
        int slot = loadedCount < MAX_LOADED ? loadedCount++ : leastRecentlyUsed();
        loadedIds[slot] = a.getId();
        loaded[slot] = s;
        lastUsed[slot] = tick;
        return s;
    }

    private int leastRecentlyUsed() {
        int o = 0;
        for (int i = 1; i < loadedCount; i++) {
            if (lastUsed[i] < lastUsed[o]) {
                o = i;
            }
        }
        return o; // safe to drop: every change was already saved to that person's files
    }
}
