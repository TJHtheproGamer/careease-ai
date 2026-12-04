package careease.calendar;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * One entry in the phone calendar file (iCalendar, RFC 5545). Each kind of entry decides its own title,
 * start time, whether it repeats every day, and when the phone should pop up an alert.
 */
public abstract class CalendarItem {
    private static final DateTimeFormatter LOCAL = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss");

    /** A stable id, so adding the file again updates the entry instead of copying it (where the phone supports it). */
    public abstract String uid();

    public abstract String title();

    public abstract String details();

    /** Start in the phone's own time zone ("floating" time: 8:00 stays 8:00 wherever the phone is). */
    public abstract LocalDateTime start();

    public abstract int durationMinutes();

    /** true = the entry comes back every day (a medicine time). */
    public abstract boolean daily();

    /** Minutes before the start when the phone pops up an alert (0 = at the time). */
    public abstract int[] alertsBefore();

    /** The CareEase screen a pop-up reminder opens when tapped. */
    public String openPath() {
        return "/dashboard";
    }

    /** Writes this entry as a VEVENT block. */
    public void write(StringBuilder out, String stamp) {
        line(out, "BEGIN:VEVENT");
        line(out, "UID:" + uid());
        line(out, "DTSTAMP:" + stamp);
        line(out, "DTSTART:" + start().format(LOCAL));
        line(out, "DTEND:" + start().plusMinutes(durationMinutes()).format(LOCAL));
        if (daily()) {
            line(out, "RRULE:FREQ=DAILY");
        }
        line(out, "SUMMARY:" + escape(title()));
        line(out, "DESCRIPTION:" + escape(details()));
        int[] alerts = alertsBefore();
        for (int i = 0; i < alerts.length; i++) {
            line(out, "BEGIN:VALARM");
            line(out, "ACTION:DISPLAY");
            line(out, "DESCRIPTION:" + escape(title()));
            line(out, "TRIGGER:-PT" + alerts[i] + "M");
            line(out, "END:VALARM");
        }
        line(out, "END:VEVENT");
    }

    /** Text values must not break the file: backslash, comma, semicolon and new lines are escaped. */
    static String escape(String s) {
        if (s == null) {
            return "";
        }
        return s.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\r", "").replace("\n", "\\n");
    }

    /** Adds one content line, folded so no line is longer than 75 bytes (as the standard asks), ending in CRLF. */
    static void line(StringBuilder out, String text) {
        int bytes = 0;
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            int size = c < 0x80 ? 1 : c < 0x800 ? 2 : Character.isSurrogate(c) ? 2 : 3;
            if (bytes + size > 74) {
                out.append("\r\n ");
                bytes = 1;
            }
            out.append(c);
            bytes += size;
        }
        out.append("\r\n");
    }
}
