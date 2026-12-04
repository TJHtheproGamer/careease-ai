package careease.push;

import javax.crypto.Cipher;
import javax.crypto.KeyAgreement;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.AlgorithmParameters;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECParameterSpec;
import java.security.spec.ECPoint;
import java.security.spec.ECPrivateKeySpec;
import java.security.spec.ECPublicKeySpec;

/**
 * The maths of Web Push, done with the JDK only:
 * - message encryption "aes128gcm" for one phone (RFC 8291 + RFC 8188), so only that phone can read the reminder;
 * - the VAPID signature (RFC 8292, an ES256 JSON Web Token) that proves the message comes from this server.
 */
public final class WebPushCrypto {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int RECORD_SIZE = 4096;

    private WebPushCrypto() {
    }

    // ------------------------------------------------------------------ P-256 keys as raw bytes

    static ECParameterSpec p256() throws GeneralSecurityException {
        AlgorithmParameters params = AlgorithmParameters.getInstance("EC");
        params.init(new ECGenParameterSpec("secp256r1"));
        return params.getParameterSpec(ECParameterSpec.class);
    }

    public static KeyPair newKeyPair() throws GeneralSecurityException {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC");
        g.initialize(new ECGenParameterSpec("secp256r1"), RANDOM);
        return g.generateKeyPair();
    }

    /** 65 bytes: 0x04, X (32 bytes), Y (32 bytes) - the "uncompressed point" browsers use. */
    public static byte[] rawPublic(ECPublicKey key) {
        byte[] out = new byte[65];
        out[0] = 4;
        copy32(key.getW().getAffineX(), out, 1);
        copy32(key.getW().getAffineY(), out, 33);
        return out;
    }

    public static byte[] rawPrivate(ECPrivateKey key) {
        byte[] out = new byte[32];
        copy32(key.getS(), out, 0);
        return out;
    }

    public static ECPublicKey publicFromRaw(byte[] raw) throws GeneralSecurityException {
        if (raw.length != 65 || raw[0] != 4) {
            throw new GeneralSecurityException("Not an uncompressed P-256 public key");
        }
        BigInteger x = new BigInteger(1, slice(raw, 1, 32));
        BigInteger y = new BigInteger(1, slice(raw, 33, 32));
        return (ECPublicKey) KeyFactory.getInstance("EC").generatePublic(new ECPublicKeySpec(new ECPoint(x, y), p256()));
    }

    public static ECPrivateKey privateFromRaw(byte[] raw) throws GeneralSecurityException {
        return (ECPrivateKey) KeyFactory.getInstance("EC").generatePrivate(new ECPrivateKeySpec(new BigInteger(1, raw), p256()));
    }

    private static void copy32(BigInteger v, byte[] out, int at) {
        byte[] b = v.toByteArray(); // may have a leading 0 or be shorter than 32 bytes
        int len = Math.min(b.length, 32);
        System.arraycopy(b, b.length - len, out, at + 32 - len, len);
    }

    static byte[] slice(byte[] a, int from, int len) {
        byte[] out = new byte[len];
        System.arraycopy(a, from, out, 0, len);
        return out;
    }

    static byte[] join(byte[]... parts) {
        int n = 0;
        for (int i = 0; i < parts.length; i++) {
            n += parts[i].length;
        }
        byte[] out = new byte[n];
        int at = 0;
        for (int i = 0; i < parts.length; i++) {
            System.arraycopy(parts[i], 0, out, at, parts[i].length);
            at += parts[i].length;
        }
        return out;
    }

    static byte[] hmac(byte[] key, byte[] data) throws GeneralSecurityException {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key, "HmacSHA256"));
        return mac.doFinal(data);
    }

    // ------------------------------------------------------------------ RFC 8291 message encryption

    /** Encrypts a message for one browser subscription with a fresh server key and salt. */
    public static byte[] encrypt(byte[] payload, byte[] uaPublic, byte[] authSecret) throws GeneralSecurityException {
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        return encrypt(payload, uaPublic, authSecret, newKeyPair(), salt);
    }

    /**
     * The aes128gcm body: salt (16) | record size (4) | key id length (1) | server public key (65) | ciphertext.
     * Fixed keys and salt are only passed in by the tests (RFC 8291's worked example).
     */
    public static byte[] encrypt(byte[] payload, byte[] uaPublic, byte[] authSecret, KeyPair server, byte[] salt)
            throws GeneralSecurityException {
        if (payload.length > RECORD_SIZE - 17 - 86) {
            throw new GeneralSecurityException("Message too long for one record");
        }
        byte[] asPublic = rawPublic((ECPublicKey) server.getPublic());
        KeyAgreement ka = KeyAgreement.getInstance("ECDH");
        ka.init(server.getPrivate());
        ka.doPhase(publicFromRaw(uaPublic), true);
        byte[] ecdhSecret = ka.generateSecret();

        // HKDF (RFC 5869) with SHA-256; every output here is at most 32 bytes, so one HMAC round is enough
        byte[] prkKey = hmac(authSecret, ecdhSecret);
        byte[] keyInfo = join("WebPush: info".getBytes(StandardCharsets.US_ASCII), new byte[] {0}, uaPublic, asPublic, new byte[] {1});
        byte[] ikm = hmac(prkKey, keyInfo);
        byte[] prk = hmac(salt, ikm);
        byte[] cek = slice(hmac(prk, join("Content-Encoding: aes128gcm".getBytes(StandardCharsets.US_ASCII), new byte[] {0, 1})), 0, 16);
        byte[] nonce = slice(hmac(prk, join("Content-Encoding: nonce".getBytes(StandardCharsets.US_ASCII), new byte[] {0, 1})), 0, 12);

        Cipher gcm = Cipher.getInstance("AES/GCM/NoPadding");
        gcm.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(cek, "AES"), new GCMParameterSpec(128, nonce));
        byte[] cipherText = gcm.doFinal(join(payload, new byte[] {2})); // 0x02 = last (and only) record

        byte[] header = new byte[21];
        System.arraycopy(salt, 0, header, 0, 16);
        header[16] = (byte) (RECORD_SIZE >>> 24);
        header[17] = (byte) (RECORD_SIZE >>> 16);
        header[18] = (byte) (RECORD_SIZE >>> 8);
        header[19] = (byte) RECORD_SIZE;
        header[20] = (byte) asPublic.length;
        return join(header, asPublic, cipherText);
    }

    // ------------------------------------------------------------------ RFC 8292 VAPID

    /** "eyJ0eXAi...": a JWT signed with ES256 that the push service checks against our public key. */
    public static String vapidToken(String audience, String subject, long expiresEpochSeconds, ECPrivateKey key)
            throws GeneralSecurityException {
        String header = Base64Url.encode("{\"typ\":\"JWT\",\"alg\":\"ES256\"}".getBytes(StandardCharsets.UTF_8));
        String claims = Base64Url.encode(("{\"aud\":\"" + audience + "\",\"exp\":" + expiresEpochSeconds + ",\"sub\":\"" + subject + "\"}")
                .getBytes(StandardCharsets.UTF_8));
        Signature es256 = Signature.getInstance("SHA256withECDSAinP1363Format"); // raw r|s, 64 bytes, as JWT wants
        es256.initSign(key);
        es256.update((header + "." + claims).getBytes(StandardCharsets.US_ASCII));
        return header + "." + claims + "." + Base64Url.encode(es256.sign());
    }

    public static boolean verifyVapid(String token, ECPublicKey key) throws GeneralSecurityException {
        int last = token.lastIndexOf('.');
        Signature es256 = Signature.getInstance("SHA256withECDSAinP1363Format");
        es256.initVerify(key);
        es256.update(token.substring(0, last).getBytes(StandardCharsets.US_ASCII));
        return es256.verify(Base64Url.decode(token.substring(last + 1)));
    }
}
