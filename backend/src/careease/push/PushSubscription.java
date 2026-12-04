package careease.push;

import careease.exception.InvalidInputException;
import careease.model.Lang;
import careease.rx.Patterns;

import java.time.DateTimeException;
import java.time.ZoneId;

/**
 * One phone or computer that asked for pop-up reminders: the push service address the browser gave, its two
 * encryption keys, whose reminders it gets, in which language, and its time zone (so 8:00 means 8:00 there).
 */
public class PushSubscription {
    private final int accountId;
    private final String endpoint;
    private final String p256dh;
    private final String auth;
    private final int lang;
    private final String zone;

    public PushSubscription(int accountId, String endpoint, String p256dh, String auth, int lang, String zone) {
        this.accountId = accountId;
        this.endpoint = endpoint;
        this.p256dh = p256dh;
        this.auth = auth;
        this.lang = lang;
        this.zone = zone;
    }

    /** Checks what the browser sent: an https push address, a 65-byte key and a 16-byte secret, a real time zone. */
    public static PushSubscription create(int accountId, String endpoint, String p256dh, String auth, int lang, String zone)
            throws InvalidInputException {
        if (endpoint == null || !Patterns.find(endpoint, "^https://[^\\s|]+$") || endpoint.length() > 1000) {
            throw new InvalidInputException("endpoint", "This browser did not give a valid push address.");
        }
        try {
            if (Base64Url.decode(p256dh).length != 65 || Base64Url.decode(auth).length != 16) {
                throw new InvalidInputException("keys", "This browser's notification keys are not valid.");
            }
        } catch (IllegalArgumentException e) {
            throw new InvalidInputException("keys", "This browser's notification keys are not valid.");
        }
        String z = zone == null || zone.isBlank() ? "Asia/Kuala_Lumpur" : zone.trim();
        try {
            ZoneId.of(z);
        } catch (DateTimeException e) {
            z = "Asia/Kuala_Lumpur";
        }
        return new PushSubscription(accountId, endpoint, p256dh.trim(), auth.trim(), lang < Lang.EN || lang > Lang.TA ? Lang.EN : lang, z);
    }

    public int getAccountId() { return accountId; }
    public String getEndpoint() { return endpoint; }
    public byte[] publicKey() { return Base64Url.decode(p256dh); }
    public byte[] authSecret() { return Base64Url.decode(auth); }
    public int getLang() { return lang; }
    public ZoneId zone() { return ZoneId.of(zone); }

    /** File format: accountId|endpoint|p256dh|auth|lang|zone */
    public String toLine() {
        return accountId + "|" + endpoint + "|" + p256dh + "|" + auth + "|" + lang + "|" + zone;
    }

    public static PushSubscription fromLine(String[] f) {
        return new PushSubscription(Integer.parseInt(f[0]), f[1], f[2], f[3], Integer.parseInt(f[4]), f[5]);
    }
}
