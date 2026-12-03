package careease.util;

/**
 * Tiny JSON writer so the backend needs no external libraries.
 * Tracks commas with a plain boolean array used as a stack.
 */
public class JsonBuilder {
    private final StringBuilder sb = new StringBuilder();
    private final boolean[] hasItem = new boolean[64];
    private int depth = 0;
    private boolean afterKey = false;

    private void beforeValue() {
        if (afterKey) {
            afterKey = false;
            return;
        }
        if (depth > 0) {
            if (hasItem[depth]) {
                sb.append(',');
            }
            hasItem[depth] = true;
        }
    }

    public JsonBuilder beginObject() {
        beforeValue();
        sb.append('{');
        depth++;
        hasItem[depth] = false;
        return this;
    }

    public JsonBuilder endObject() {
        sb.append('}');
        depth--;
        return this;
    }

    public JsonBuilder beginArray() {
        beforeValue();
        sb.append('[');
        depth++;
        hasItem[depth] = false;
        return this;
    }

    public JsonBuilder endArray() {
        sb.append(']');
        depth--;
        return this;
    }

    public JsonBuilder key(String k) {
        if (hasItem[depth]) {
            sb.append(',');
        }
        hasItem[depth] = true;
        sb.append(quote(k)).append(':');
        afterKey = true;
        return this;
    }

    public JsonBuilder value(String v) {
        beforeValue();
        sb.append(v == null ? "null" : quote(v));
        return this;
    }

    public JsonBuilder value(long v) {
        beforeValue();
        sb.append(v);
        return this;
    }

    public JsonBuilder value(double v) {
        beforeValue();
        if (Double.isNaN(v) || Double.isInfinite(v)) {
            v = 0;
        }
        sb.append(Math.round(v * 1000.0) / 1000.0);
        return this;
    }

    public JsonBuilder value(boolean v) {
        beforeValue();
        sb.append(v);
        return this;
    }

    public JsonBuilder nullValue() {
        beforeValue();
        sb.append("null");
        return this;
    }

    /** Inserts already-valid JSON (e.g. a nested object built elsewhere). */
    public JsonBuilder raw(String json) {
        beforeValue();
        sb.append(json == null ? "null" : json);
        return this;
    }

    public JsonBuilder field(String k, String v) {
        return key(k).value(v);
    }

    public JsonBuilder field(String k, long v) {
        return key(k).value(v);
    }

    public JsonBuilder field(String k, double v) {
        return key(k).value(v);
    }

    public JsonBuilder field(String k, boolean v) {
        return key(k).value(v);
    }

    @Override
    public String toString() {
        return sb.toString();
    }

    public static String quote(String s) {
        StringBuilder b = new StringBuilder(s.length() + 2);
        b.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': b.append("\\\""); break;
                case '\\': b.append("\\\\"); break;
                case '\n': b.append("\\n"); break;
                case '\r': b.append("\\r"); break;
                case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20) {
                        String hex = Integer.toHexString(c);
                        b.append("\\u");
                        for (int k = hex.length(); k < 4; k++) {
                            b.append('0');
                        }
                        b.append(hex);
                    } else {
                        b.append(c);
                    }
            }
        }
        b.append('"');
        return b.toString();
    }
}
