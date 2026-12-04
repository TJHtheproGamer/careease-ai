package careease.push;

import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;

/** Sends one encrypted pop-up to the browser's push service (Google, Mozilla, Apple...), signed with our VAPID key. */
public final class WebPushSender {
    /** The push service drops a reminder nobody received within an hour: a late medicine pop-up would only confuse. */
    private static final int TIME_TO_LIVE_SECONDS = 3600;

    private WebPushSender() {
    }

    /** HTTP status from the push service (201 = accepted, 404/410 = this device unsubscribed), or -1 when unreachable. */
    public static int send(PushSubscription to, PushMessage message, VapidKeys keys) {
        HttpURLConnection con = null;
        try {
            URI uri = URI.create(to.getEndpoint());
            String audience = uri.getScheme() + "://" + uri.getHost() + (uri.getPort() > 0 ? ":" + uri.getPort() : "");
            long expires = System.currentTimeMillis() / 1000 + 12 * 3600;
            String jwt = WebPushCrypto.vapidToken(audience, keys.getSubject(), expires, keys.getPrivateKey());
            byte[] body = WebPushCrypto.encrypt(message.toJson().getBytes(StandardCharsets.UTF_8), to.publicKey(), to.authSecret());

            con = (HttpURLConnection) uri.toURL().openConnection();
            con.setRequestMethod("POST");
            con.setConnectTimeout(10000);
            con.setReadTimeout(10000);
            con.setDoOutput(true);
            con.setRequestProperty("TTL", String.valueOf(TIME_TO_LIVE_SECONDS));
            con.setRequestProperty("Urgency", "high");
            con.setRequestProperty("Content-Type", "application/octet-stream");
            con.setRequestProperty("Content-Encoding", "aes128gcm");
            con.setRequestProperty("Authorization", "vapid t=" + jwt + ", k=" + keys.publicText());
            con.setFixedLengthStreamingMode(body.length);
            try (OutputStream out = con.getOutputStream()) {
                out.write(body);
            }
            return con.getResponseCode();
        } catch (IOException | GeneralSecurityException | IllegalArgumentException e) {
            System.out.println("Pop-up reminder not sent: " + e.getMessage());
            return -1;
        } finally {
            if (con != null) {
                con.disconnect();
            }
        }
    }

    public static boolean accepted(int status) {
        return status >= 200 && status < 300;
    }

    /** The device turned notifications off or the browser dropped the subscription: forget it. */
    public static boolean gone(int status) {
        return status == 404 || status == 410;
    }
}
