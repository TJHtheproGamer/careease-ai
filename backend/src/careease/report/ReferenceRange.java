package careease.report;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The reference range printed on the report next to a result, e.g. "(12.0 - 15.0)", "< 5.7" or "> 1.0".
 * CareEase only ever compares a value with the range the laboratory printed - it never uses its own "normal" values.
 *
 * Inheritance hierarchy: ReferenceRange <- BetweenRange, UpperLimit, LowerLimit
 */
public abstract class ReferenceRange {
    public static final String BELOW = "BELOW", WITHIN = "WITHIN", ABOVE = "ABOVE";

    private static final Pattern BETWEEN = Pattern.compile("(\\d+(?:\\.\\d+)?)\\s*(?:-|–|to)\\s*(\\d+(?:\\.\\d+)?)");
    private static final Pattern UPPER = Pattern.compile("(<=|≤|<)\\s*(\\d+(?:\\.\\d+)?)");
    private static final Pattern LOWER = Pattern.compile("(>=|≥|>)\\s*(\\d+(?:\\.\\d+)?)");

    /** BELOW, WITHIN or ABOVE. */
    public abstract String classify(double value);

    /** How the range is written for people, e.g. "12.0–15.0", "below 5.7". */
    public abstract String text(int lang);

    /** Lower end for the gauge on screen, NaN when open. */
    public abstract double low();

    /** Upper end for the gauge on screen, NaN when open. */
    public abstract double high();

    /** Finds the first range in a piece of text (after the value), or null. */
    public static ReferenceRange find(String text) {
        Matcher m = BETWEEN.matcher(text);
        if (m.find()) {
            double a = Double.parseDouble(m.group(1));
            double b = Double.parseDouble(m.group(2));
            if (a < b) {
                return new BetweenRange(a, b);
            }
        }
        m = UPPER.matcher(text);
        if (m.find()) {
            return new UpperLimit(Double.parseDouble(m.group(2)), !m.group(1).equals("<"));
        }
        m = LOWER.matcher(text);
        if (m.find()) {
            return new LowerLimit(Double.parseDouble(m.group(2)), !m.group(1).equals(">"));
        }
        return null;
    }

    /** Writes a limit without a trailing ".0" for whole numbers (12.0 -> "12", 5.7 -> "5.7"). */
    protected static String num(double v) {
        return v == Math.rint(v) ? String.valueOf((long) v) : String.valueOf(v);
    }
}
