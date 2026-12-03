package careease.ai;

import careease.util.JsonBuilder;

/** Reads values out of AI reply JSON with String methods only (no JSON library), as in MediVerse's AIHelper. */
public final class JsonText {
    private JsonText() {
    }

    public static String quote(String s) {
        return JsonBuilder.quote(s == null ? "" : s);
    }

    /** The JSON string value that follows the given key, with escapes turned back into characters. */
    public static String stringAfter(String json, String key) {
        if (json == null) {
            return "";
        }
        int k = json.indexOf(key);
        while (k >= 0) {
            int colon = json.indexOf(':', k + key.length());
            int q = colon < 0 ? -1 : json.indexOf('"', colon + 1);
            if (q > 0 && json.substring(colon + 1, q).trim().isEmpty()) {
                return unescape(json, q + 1);
            }
            k = json.indexOf(key, k + key.length());
        }
        return "";
    }

    private static String unescape(String json, int start) {
        StringBuilder sb = new StringBuilder();
        for (int i = start; i < json.length(); i++) {
            char c = json.charAt(i);
            if (c == '"') {
                break;
            }
            if (c == '\\' && i + 1 < json.length()) {
                char n = json.charAt(++i);
                switch (n) {
                    case 'n': sb.append('\n'); break;
                    case 't': sb.append('\t'); break;
                    case 'r': break;
                    case 'u':
                        if (i + 4 < json.length()) {
                            sb.append((char) Integer.parseInt(json.substring(i + 1, i + 5), 16));
                            i += 4;
                        }
                        break;
                    default: sb.append(n);
                }
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    public static String shorten(String s) {
        return s == null ? "" : s.length() > 160 ? s.substring(0, 160) + "..." : s;
    }
}
