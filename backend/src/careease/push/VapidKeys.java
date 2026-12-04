package careease.push;

import careease.exception.DataFileException;
import careease.util.TextFile;

import java.security.GeneralSecurityException;
import java.security.KeyPair;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;

/**
 * This server's own key pair for Web Push (VAPID). Never written in the code: it comes from the environment
 * (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY, set once on the hosting service so phones stay subscribed after a restart),
 * or is made on the first start and kept in the private accounts folder (vapid_keys.txt).
 */
public class VapidKeys {
    private final ECPublicKey publicKey;
    private final ECPrivateKey privateKey;
    private final String subject;

    public VapidKeys(ECPublicKey publicKey, ECPrivateKey privateKey, String subject) {
        this.publicKey = publicKey;
        this.privateKey = privateKey;
        this.subject = subject;
    }

    /** An environment variable, or null when it is missing or left blank (Render keeps blank ones). */
    private static String env(String name) {
        String v = System.getenv(name);
        return v == null || v.isBlank() ? null : v.trim();
    }

    public static VapidKeys load(String folder) throws DataFileException {
        String subject = env("VAPID_SUBJECT") != null ? env("VAPID_SUBJECT") : "https://careease-ai.onrender.com";
        try {
            String envPublic = env("VAPID_PUBLIC_KEY"), envPrivate = env("VAPID_PRIVATE_KEY");
            if (envPublic != null && envPrivate != null) {
                return new VapidKeys(WebPushCrypto.publicFromRaw(Base64Url.decode(envPublic)),
                        WebPushCrypto.privateFromRaw(Base64Url.decode(envPrivate)), subject);
            }
            String path = folder + "/vapid_keys.txt";
            String[] lines = TextFile.readLines(path);
            if (lines.length > 0) {
                String[] f = TextFile.fields(lines[0]);
                return new VapidKeys(WebPushCrypto.publicFromRaw(Base64Url.decode(f[0])),
                        WebPushCrypto.privateFromRaw(Base64Url.decode(f[1])), subject);
            }
            KeyPair pair = WebPushCrypto.newKeyPair();
            VapidKeys keys = new VapidKeys((ECPublicKey) pair.getPublic(), (ECPrivateKey) pair.getPrivate(), subject);
            TextFile.writeLines(path, "# Web Push (VAPID) keys made on first start: public|private. Keep private.",
                    new String[] {keys.publicText() + "|" + Base64Url.encode(WebPushCrypto.rawPrivate(keys.privateKey))}, 1);
            return keys;
        } catch (GeneralSecurityException | IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
            throw new DataFileException("The pop-up reminder keys could not be read: " + e.getMessage());
        }
    }

    /** What the browser needs to subscribe (applicationServerKey). */
    public String publicText() {
        return Base64Url.encode(WebPushCrypto.rawPublic(publicKey));
    }

    public ECPublicKey getPublicKey() { return publicKey; }
    public ECPrivateKey getPrivateKey() { return privateKey; }
    public String getSubject() { return subject; }

    /** For `java careease.Main --vapid-keys`: a fresh pair to paste into the hosting service's settings. */
    public static String[] newPairText() throws GeneralSecurityException {
        KeyPair pair = WebPushCrypto.newKeyPair();
        return new String[] {Base64Url.encode(WebPushCrypto.rawPublic((ECPublicKey) pair.getPublic())),
                Base64Url.encode(WebPushCrypto.rawPrivate((ECPrivateKey) pair.getPrivate()))};
    }
}
