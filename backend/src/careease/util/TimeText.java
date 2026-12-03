package careease.util;

import java.time.LocalTime;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reads a clock time the way people really write it, not only as "08:30": "8:30", "8.30", "830", "8",
 * "8am", "8 pm", "8:30 p.m.", "20.00", "8h30". Returns null when it is not a time.
 */
public final class TimeText {
    private static final Pattern TIME = Pattern.compile(
            "^(\\d{1,2})(?:\\s*[:.h]\\s*|\\s+)?(\\d{2})?\\s*(a\\.?\\s*m\\.?|p\\.?\\s*m\\.?)?$");

    private TimeText() {}

    public static LocalTime parse(String raw) {
        if (raw == null) {
            return null;
        }
        Matcher m = TIME.matcher(raw.trim().toLowerCase());
        if (!m.matches()) {
            return null;
        }
        int hour = Integer.parseInt(m.group(1));
        int minute = m.group(2) == null ? 0 : Integer.parseInt(m.group(2));
        String half = m.group(3);
        if (half != null) {
            if (hour < 1 || hour > 12) {
                return null;
            }
            boolean pm = half.startsWith("p");
            hour = hour % 12 + (pm ? 12 : 0);
        }
        if (hour > 23 || minute > 59) {
            return null;
        }
        return LocalTime.of(hour, minute);
    }
}
