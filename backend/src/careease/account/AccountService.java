package careease.account;

import careease.ai.AiService;
import careease.core.CareEaseSystem;
import careease.exception.AuthException;
import careease.exception.CareEaseException;
import careease.exception.DataFileException;
import careease.exception.InvalidInputException;
import careease.exception.TooManyAttemptsException;
import careease.care.Caregiver;
import careease.exception.NotFoundException;
import careease.store.AccountBook;
import careease.store.FamilyLinkBook;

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
    private final SessionTable sessions;
    private final LoginGuard guard = new LoginGuard();
    private final FamilyLinkBook familyLinks;
    private final LoginGuard codeGuard = new LoginGuard(); // wrong family codes, counted per device
    /** Letters for family codes: no 0/O, 1/I/L, so they are easy to read aloud and type. */
    public static final String CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final java.security.SecureRandom RANDOM = new java.security.SecureRandom();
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
        this.sessions = new SessionTable(folder);
        this.familyLinks = new FamilyLinkBook(folder);
        this.publicAi = new AiService(configPath, folder + "/public_ai_log.txt");
    }

    public void load() throws DataFileException {
        if (accounts.exists()) {
            accounts.load();
        }
        if (sessions.exists()) {
            sessions.load(); // people stay signed in across a restart
        }
        if (familyLinks.exists()) {
            familyLinks.load();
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

    public Account signUp(String rawUsername, String rawPassword) throws CareEaseException {
        String username = cleanUsername(rawUsername);
        // phone keyboards often add a space after a word; it is never part of the password
        String password = rawPassword == null ? null : rawPassword.strip();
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
        String typed = cleanUsername(rawUsername);
        if (typed.isEmpty() || password == null || password.isEmpty()) {
            throw new AuthException("Please type your username and password.", typed.isEmpty() ? "username" : "password");
        }
        Account a = findForSignIn(typed);
        String username = a != null ? a.getUsername() : typed;
        long wait = guard.minutesLocked(username, now);
        if (wait > 0) {
            throw new TooManyAttemptsException("Too many wrong passwords. Please wait " + wait + " minute"
                    + (wait == 1 ? "" : "s") + " and try again.");
        }
        String[] tries = new String[4];
        int n = forgivingPasswords(password, tries);
        boolean ok = false;
        for (int i = 0; i < n; i++) {
            // check a password even for unknown usernames, so the answer takes the same time either way
            boolean match = a != null
                    ? PasswordHasher.matches(tries[i], a.getSalt(), a.getIterations(), a.getHash())
                    : PasswordHasher.matches(tries[i], "00000000000000000000000000000000", PasswordHasher.ITERATIONS, "0");
            ok = ok || match;
        }
        if (!ok) {
            guard.failed(username, now);
            throw new AuthException("That username and password do not match. Please try again.", "password");
        }
        guard.succeeded(username);
        return a;
    }

    /**
     * The account for a typed username, forgiving the spaces older people often add: "Mei Ling" finds "meiling",
     * "mei.ling" or "mei_ling". Returns null when none of these exists.
     */
    public Account findForSignIn(String typed) {
        String u = cleanUsername(typed);
        Account a = accounts.findByUsername(u);
        if (a == null && u.indexOf(' ') >= 0) {
            String[] joins = {"", ".", "_", "-"};
            for (int i = 0; i < joins.length && a == null; i++) {
                a = accounts.findByUsername(u.replaceAll("\\s+", joins[i]));
            }
        }
        return a;
    }

    /**
     * Common typing slips that still prove the person knows the password, as large websites also accept:
     * the password as typed, without a space added at either end, with Caps Lock left on, and with the first
     * letter capitalised by a phone keyboard. Fills out and returns how many different versions there are.
     */
    public static int forgivingPasswords(String typed, String[] out) {
        int n = 0;
        String stripped = typed.strip();
        String[] all = {typed, stripped, swapCase(stripped),
                stripped.isEmpty() ? stripped : swapCase(stripped.substring(0, 1)) + stripped.substring(1)};
        for (int i = 0; i < all.length; i++) {
            boolean seen = all[i].isEmpty();
            for (int k = 0; k < n && !seen; k++) {
                seen = out[k].equals(all[i]);
            }
            if (!seen) {
                out[n++] = all[i];
            }
        }
        return n;
    }

    private static String swapCase(String s) {
        char[] c = s.toCharArray();
        for (int i = 0; i < c.length; i++) {
            c[i] = Character.isUpperCase(c[i]) ? Character.toLowerCase(c[i])
                    : Character.isLowerCase(c[i]) ? Character.toUpperCase(c[i]) : c[i];
        }
        return new String(c);
    }

    public String startSession(Account a, LocalDateTime now) {
        return sessions.start(a.getId(), now);
    }

    /** The signed-in account for this cookie token, or null. */
    public Account accountFor(String token, LocalDateTime now) {
        int id = sessions.find(token, now);
        return id < 0 ? null : accounts.findById(id);
    }

    /** True when this visit moved the session's end date back to 30 days, so the cookie should be sent again. */
    public boolean renewSession(String token, LocalDateTime now) {
        return sessions.renew(token, now);
    }

    public void signOut(String token) {
        if (token != null) {
            sessions.end(token);
        }
    }

    // ================================================================ caregiver site (family links)

    /**
     * Gives one of this person's caregivers a private family link and an 8-letter code (a new one each time;
     * the old one stops working). The older person decides: only they can call this, from their Family page.
     */
    public Caregiver createFamilyLink(Account a, int caregiverId) throws CareEaseException {
        CareEaseSystem s = systemFor(a);
        Caregiver c = s.getCaregivers().findById(caregiverId);
        if (c == null) {
            throw new NotFoundException("Caregiver " + caregiverId + " was not found.");
        }
        familyLinks.removeFor(a.getId(), caregiverId);
        if (familyLinks.isFull()) {
            throw new InvalidInputException("link", "No more family links can be made on this server.");
        }
        String link = PasswordHasher.randomHex(24);
        String code;
        do {
            code = newCode();
        } while (familyLinks.findByCode(SessionTable.fingerprint(code)) >= 0);
        familyLinks.add(SessionTable.fingerprint(link), SessionTable.fingerprint(code), a.getId(), caregiverId);
        familyLinks.save();
        c.setLink(link, code.substring(0, 4) + "-" + code.substring(4));
        s.getCaregivers().save();
        return c;
    }

    /** Turns a caregiver's family link off at once (also used when the caregiver is removed). */
    public void removeFamilyLink(Account a, int caregiverId) throws CareEaseException {
        CareEaseSystem s = systemFor(a);
        if (familyLinks.removeFor(a.getId(), caregiverId)) {
            familyLinks.save();
        }
        Caregiver c = s.getCaregivers().findById(caregiverId);
        if (c != null && c.hasLink()) {
            c.setLink("", "");
            s.getCaregivers().save();
        }
    }

    /** Who a family link belongs to: the older person's account and data, and which caregiver is looking. */
    public FamilyAccess openFamily(String link) throws CareEaseException {
        int i = link == null || link.length() != 48 ? -1 : familyLinks.findByLink(SessionTable.fingerprint(link));
        Account a = i < 0 ? null : accounts.findById(familyLinks.accountAt(i));
        CareEaseSystem s = a == null ? null : systemFor(a);
        Caregiver c = s == null ? null : s.getCaregivers().findById(familyLinks.caregiverAt(i));
        if (c == null || !link.equals(c.getLink())) {
            throw new AuthException("This family link is not active. Please ask for a new one.");
        }
        return new FamilyAccess(a, s, c);
    }

    /**
     * The family link for a typed code ("K7PM-2QXA", spaces, dashes and small letters are fine). Wrong codes are
     * counted per device: after 5 in a row it must wait 5 minutes, so codes cannot be guessed.
     */
    public String linkForCode(String typed, String device, LocalDateTime now) throws CareEaseException {
        String code = typed == null ? "" : typed.toUpperCase().replaceAll("[^A-Z0-9]", "");
        String key = "device:" + device;
        long wait = codeGuard.minutesLocked(key, now);
        if (wait > 0) {
            throw new TooManyAttemptsException("Too many wrong codes. Please wait " + wait + " minute"
                    + (wait == 1 ? "" : "s") + " and try again.");
        }
        int i = code.length() == 8 ? familyLinks.findByCode(SessionTable.fingerprint(code)) : -1;
        Account a = i < 0 ? null : accounts.findById(familyLinks.accountAt(i));
        Caregiver c = a == null ? null : systemFor(a).getCaregivers().findById(familyLinks.caregiverAt(i));
        if (c == null || !c.hasLink()) {
            codeGuard.failed(key, now);
            throw new InvalidInputException("code", "That code did not work. Please check it, or ask for a new one.");
        }
        codeGuard.succeeded(key);
        return c.getLink();
    }

    private static String newCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            sb.append(CODE_LETTERS.charAt(RANDOM.nextInt(CODE_LETTERS.length())));
        }
        return sb.toString();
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
