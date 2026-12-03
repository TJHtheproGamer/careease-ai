package careease.util;

import careease.exception.InvalidInputException;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

/**
 * Request parameters sent by the frontend (query string or form body),
 * stored in two parallel plain arrays with a counter.
 */
public class Params {
    private String[] keys = new String[8];
    private String[] values = new String[8];
    private int count;

    public static Params parse(String query, String body) {
        Params p = new Params();
        p.addAll(query);
        p.addAll(body);
        return p;
    }

    private void addAll(String encoded) {
        if (encoded == null || encoded.isEmpty()) {
            return;
        }
        String[] pairs = encoded.split("&");
        for (String pair : pairs) {
            if (pair.isEmpty()) {
                continue;
            }
            int eq = pair.indexOf('=');
            String k = eq < 0 ? pair : pair.substring(0, eq);
            String v = eq < 0 ? "" : pair.substring(eq + 1);
            put(decode(k), decode(v));
        }
    }

    private static String decode(String s) {
        try {
            return URLDecoder.decode(s, StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            return s;
        }
    }

    public void put(String key, String value) {
        for (int i = 0; i < count; i++) {
            if (keys[i].equals(key)) {
                values[i] = value;
                return;
            }
        }
        if (count == keys.length) {
            keys = TextFile.grow(keys);
            values = TextFile.grow(values);
        }
        keys[count] = key;
        values[count] = value;
        count++;
    }

    public String get(String key) {
        for (int i = 0; i < count; i++) {
            if (keys[i].equals(key)) {
                return values[i];
            }
        }
        return null;
    }

    /** True when the request sent this field at all (even empty). */
    public boolean has(String key) {
        return get(key) != null;
    }

    public String get(String key, String defaultValue) {
        String v = get(key);
        return (v == null || v.isEmpty()) ? defaultValue : v;
    }

    public String require(String key) throws InvalidInputException {
        String v = get(key);
        if (v == null || v.trim().isEmpty()) {
            throw new InvalidInputException(key, "Please fill in " + key);
        }
        return v.trim();
    }

    public int getInt(String key, int defaultValue) {
        String v = get(key);
        if (v == null) {
            return defaultValue;
        }
        try {
            return Integer.parseInt(v.trim());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    public int requireInt(String key, int min, int max) throws InvalidInputException {
        String v = require(key);
        int n;
        try {
            n = Integer.parseInt(v);
        } catch (NumberFormatException e) {
            throw new InvalidInputException(key, key + " must be a whole number");
        }
        if (n < min || n > max) {
            throw new InvalidInputException(key, key + " must be between " + min + " and " + max);
        }
        return n;
    }

    public boolean getBool(String key) {
        String v = get(key);
        return v != null && (v.equals("true") || v.equals("1") || v.equals("yes") || v.equals("on"));
    }
}
