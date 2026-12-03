package careease.rx;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Small regular-expression helpers. (java.util.regex is used for text matching only;
 * no java.util collections are used to store objects anywhere in CareEase.)
 */
public final class Patterns {
    private Patterns() {
    }

    public static boolean find(String text, String regex) {
        return Pattern.compile(regex, Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE).matcher(text).find();
    }

    /** Returns the given capture group of the first match, or null. */
    public static String group(String text, String regex, int group) {
        Matcher m = Pattern.compile(regex, Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE).matcher(text);
        return m.find() ? m.group(group) : null;
    }

    /** Start index of the first match, or -1. */
    public static int indexOf(String text, String regex) {
        Matcher m = Pattern.compile(regex, Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE).matcher(text);
        return m.find() ? m.start() : -1;
    }
}
