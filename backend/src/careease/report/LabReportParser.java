package careease.report;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reads laboratory results out of report text, one line at a time:
 *   name [:]  value  [unit]  [(range)]  [H/L]     e.g. "Haemoglobin   10.5  g/dL  (12.0 - 15.0)  L"
 * A line counts as a result when CareEase knows the test name, or the line has a reference range or an H/L mark.
 * Lines like "Date: 28/11/2026" have none of these, so they are left out. Nothing is guessed: a value that
 * cannot be read is simply not shown.
 */
public class LabReportParser {
    public static final int MAX_RESULTS = 60;

    /** The value: the first number that stands on its own (so the "1" in "HbA1c" or "3" in "D3" is not taken). */
    private static final Pattern VALUE = Pattern.compile("(?:^|[\\s:=])(\\d+(?:\\.\\d+)?)(?![\\d.])");
    private static final Pattern FLAG = Pattern.compile("(?:^|[\\s(\\[])(H|L|HIGH|LOW|High|Low)\\*?(?=[\\s)\\]]|$)");

    public static class Result {
        public final LabResult[] items = new LabResult[MAX_RESULTS];
        public int count;
        public int outsideCount;
        public int unknownCount;
    }

    public Result parse(String text) {
        Result r = new Result();
        String[] lines = text.split("\\r?\\n");
        for (int i = 0; i < lines.length && r.count < MAX_RESULTS; i++) {
            LabResult item = parseLine(lines[i].trim());
            if (item != null) {
                r.items[r.count++] = item;
                if (item.isOutside()) {
                    r.outsideCount++;
                }
                if (item.getTest() == null) {
                    r.unknownCount++;
                }
            }
        }
        return r;
    }

    LabResult parseLine(String line) {
        if (line.isEmpty()) {
            return null;
        }
        Matcher v = VALUE.matcher(line);
        if (!v.find()) {
            return null;
        }
        String name = line.substring(0, v.start(1)).replaceAll("[\\s:=.\\-]+$", "").trim();
        if (name.isEmpty() || !name.matches(".*[A-Za-z].*") || name.length() > 60) {
            return null;
        }
        String valueText = v.group(1);
        double value = Double.parseDouble(valueText);
        String rest = line.substring(v.end(1)).trim();

        // unit: the next word, unless it already starts the range or is the H/L mark
        String unit = "";
        if (!rest.isEmpty()) {
            String first = rest.split("\\s+")[0];
            char c = first.charAt(0);
            boolean flagWord = first.matches("(H|L|HIGH|LOW|High|Low)\\*?");
            if (c != '(' && c != '[' && c != '<' && c != '>' && c != '≤' && c != '≥' && !Character.isDigit(c) && !flagWord
                    && !first.toLowerCase().startsWith("ref")) {
                unit = first;
                rest = rest.substring(first.length()).trim();
            }
        }
        ReferenceRange range = ReferenceRange.find(rest);
        String flag = null;
        Matcher f = FLAG.matcher(rest);
        if (f.find()) {
            flag = f.group(1).substring(0, 1).toUpperCase();
        }
        LabTest test = LabGlossary.find(name);
        if (test == null && range == null && flag == null) {
            return null;
        }
        return new LabResult(line, name, test, value, valueText, unit, range, flag);
    }
}
