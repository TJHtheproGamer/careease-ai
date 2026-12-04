package careease.push;

/** Base64 with the URL-safe alphabet and no padding, as Web Push uses it (RFC 4648 section 5). Reads either alphabet. */
public final class Base64Url {
    private static final char[] ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".toCharArray();

    private Base64Url() {
    }

    public static String encode(byte[] data) {
        StringBuilder out = new StringBuilder((data.length * 4 + 2) / 3);
        for (int i = 0; i < data.length; i += 3) {
            int b = (data[i] & 0xff) << 16;
            int n = 1;
            if (i + 1 < data.length) {
                b |= (data[i + 1] & 0xff) << 8;
                n++;
            }
            if (i + 2 < data.length) {
                b |= data[i + 2] & 0xff;
                n++;
            }
            for (int k = 0; k <= n; k++) {
                out.append(ALPHABET[(b >> (18 - 6 * k)) & 63]);
            }
        }
        return out.toString();
    }

    public static byte[] decode(String text) {
        String s = text == null ? "" : text.trim();
        int end = s.length();
        while (end > 0 && s.charAt(end - 1) == '=') {
            end--;
        }
        byte[] out = new byte[end * 3 / 4];
        int bits = 0, buffer = 0, n = 0;
        for (int i = 0; i < end; i++) {
            buffer = (buffer << 6) | value(s.charAt(i));
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                out[n++] = (byte) (buffer >> bits);
            }
        }
        if (n == out.length) {
            return out;
        }
        byte[] exact = new byte[n];
        System.arraycopy(out, 0, exact, 0, n);
        return exact;
    }

    private static int value(char c) {
        if (c >= 'A' && c <= 'Z') return c - 'A';
        if (c >= 'a' && c <= 'z') return c - 'a' + 26;
        if (c >= '0' && c <= '9') return c - '0' + 52;
        if (c == '-' || c == '+') return 62;
        if (c == '_' || c == '/') return 63;
        throw new IllegalArgumentException("Not base64: " + c);
    }
}
