package careease.rx;

import careease.exception.UnreadablePrescriptionException;
import careease.util.TextFile;

/**
 * Turns prescription text (typed, pasted, or read from a photo) into {@link PrescriptionItem}s.
 * Rules:
 *  - a line with a strength ("500mg") or a form prefix ("Tab", "Cap", "Syr") starts a new medicine;
 *  - the lines after it, until the next medicine, are its instructions;
 *  - lines before the first medicine (clinic name, date) are kept as "other text";
 *  - anything that cannot be understood is flagged, never guessed.
 */
public class PrescriptionParser {
    public static final int MAX_ITEMS = 20;

    private static final String STRENGTH = "(\\d+(?:[.,]\\d+)?)\\s*(mg|mcg|µg|g|iu|units?|%)(?:\\s*/\\s*(\\d+(?:\\.\\d+)?)?\\s*ml)?\\b";
    private static final String FORM_PREFIX = "^\\s*(\\d+[.)]\\s*)?(tab|tabs|tablet|cap|caps|capsule|syr|syrup|susp|inh|inhaler|cream|oint|ointment|t\\.|c\\.)\\b";
    private static final String DOSE = "(\\d+(?:\\.\\d+)?|½|1/2|half|one|two|three)\\s*(tab|tabs|tablets?|caps?|capsules?|ml|puffs?|drops?|sachets?|units?|biji)\\b";
    private static final String UNCLEAR = "\\[unclear\\]|\\?|illegible";

    /** The result of reading one prescription. Arrays with counters, no collections. */
    public static class Result {
        public final PrescriptionItem[] items = new PrescriptionItem[MAX_ITEMS];
        public int itemCount;
        public String otherText = "";
    }

    public Result parse(String text) throws UnreadablePrescriptionException {
        Result r = new Result();
        String[] lines = text.replace("\r", "").split("\n");
        StringBuilder other = new StringBuilder();
        StringBuilder current = null;
        String currentHead = null;
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) {
                continue;
            }
            if (isMedicationLine(line)) {
                if (current != null) {
                    addItem(r, currentHead, current.toString());
                }
                currentHead = line;
                current = new StringBuilder(line);
            } else if (current != null) {
                current.append('\n').append(line);
            } else {
                other.append(line).append('\n');
            }
        }
        if (current != null) {
            addItem(r, currentHead, current.toString());
        }
        r.otherText = other.toString().trim();
        if (r.itemCount == 0) {
            throw new UnreadablePrescriptionException(
                    "No medicine could be found in this text. Please check the photo is clear, or type the prescription.");
        }
        return r;
    }

    static boolean isMedicationLine(String line) {
        return Patterns.find(line, STRENGTH) || Patterns.find(line, FORM_PREFIX);
    }

    private void addItem(Result r, String head, String block) {
        if (r.itemCount == MAX_ITEMS) {
            return;
        }
        String lower = block.toLowerCase();
        String strength = strengthOf(head);
        String name = nameOf(head);
        String form = formOf(lower);
        String amount = null;
        int unit = -1;
        // look for the dose after the strength, so "500mg" is never read as the dose
        String afterStrength = strength == null ? block : block.replaceFirst("(?i)" + STRENGTH, " ");
        String doseNum = Patterns.group(afterStrength, DOSE, 1);
        if (doseNum != null) {
            amount = normaliseAmount(doseNum);
            unit = unitOf(Patterns.group(afterStrength, DOSE, 2), form);
        }
        DoseRule rule = DoseRules.detect(lower);
        MealTiming meal = MealTiming.detect(lower);
        int days = durationOf(lower);

        PrescriptionItem item = new PrescriptionItem(name, strength, form, amount, unit, rule, meal, days, block);
        if (Patterns.find(block, UNCLEAR)) {
            item.addFlag(PhraseBook.FLAG_UNREADABLE);
        }
        if (rule == null) {
            item.addFlag(PhraseBook.FLAG_NO_FREQUENCY);
        }
        if (amount == null) {
            item.addFlag(PhraseBook.FLAG_NO_DOSE);
        }
        if (rule != null && !rule.hasFixedTimes() && !Patterns.find(lower, "max|maximum|not more than|no more than|up to")) {
            item.addFlag(PhraseBook.FLAG_NO_MAX);
        }
        r.items[r.itemCount++] = item;
    }

    private static String strengthOf(String head) {
        String num = Patterns.group(head, STRENGTH, 1);
        if (num == null) {
            return null;
        }
        String unit = Patterns.group(head, STRENGTH, 2);
        String perMl = Patterns.group(head, STRENGTH, 3);
        String s = num + " " + unit.toLowerCase();
        if (Patterns.find(head, STRENGTH + "") && Patterns.find(head, "/\\s*\\d*\\s*ml")) {
            s = s + "/" + (perMl == null ? "" : perMl) + "ml";
        }
        return s;
    }

    /** Medicine name: the words before the strength, without numbering or "Tab"/"Cap" prefixes. */
    private static String nameOf(String head) {
        String s = head;
        int strengthAt = Patterns.indexOf(s, STRENGTH);
        if (strengthAt > 0) {
            s = s.substring(0, strengthAt);
        }
        s = s.replaceFirst("(?i)^\\s*\\d+[.)]\\s*", "");
        s = s.replaceFirst("(?i)^(tab|tabs|tablet|cap|caps|capsule|syr|syrup|susp|inh|inhaler|cream|oint|ointment|t\\.|c\\.)\\s+", "");
        // stop at the first instruction word if there was no strength
        int cut = Patterns.indexOf(s, "\\s(-|take|\\d)");
        if (cut > 0) {
            s = s.substring(0, cut);
        }
        s = TextFile.clean(s).replaceAll("[\\-:,]+$", "").trim();
        return s.isEmpty() ? "Unnamed medicine" : s;
    }

    private static String formOf(String lower) {
        if (Patterns.find(lower, "\\b(tab|tabs|tablets?)\\b|\\bt\\.")) return "tablet";
        if (Patterns.find(lower, "\\b(cap|caps|capsules?)\\b|\\bc\\.")) return "capsule";
        if (Patterns.find(lower, "\\b(syr|syrup|susp|suspension)\\b")) return "syrup";
        if (Patterns.find(lower, "\\b(inh|inhaler)\\b")) return "inhaler";
        if (Patterns.find(lower, "\\b(cream|oint|ointment)\\b")) return "cream";
        return null;
    }

    private static String normaliseAmount(String s) {
        switch (s.toLowerCase()) {
            case "half": case "1/2": case "½": return "½";
            case "one": return "1";
            case "two": return "2";
            case "three": return "3";
            default: return s;
        }
    }

    private static int unitOf(String word, String form) {
        String w = word.toLowerCase();
        if (w.startsWith("tab")) return PhraseBook.TABLET;
        if (w.startsWith("cap")) return PhraseBook.CAPSULE;
        if (w.equals("ml")) return PhraseBook.ML;
        if (w.startsWith("puff")) return PhraseBook.PUFF;
        if (w.startsWith("drop")) return PhraseBook.DROP;
        if (w.startsWith("sachet")) return PhraseBook.SACHET;
        if (w.equals("biji")) return "capsule".equals(form) ? PhraseBook.CAPSULE : PhraseBook.TABLET;
        return PhraseBook.UNIT;
    }

    /** "for 5 days", "x 7/7", "for 2 weeks" -> days; 0 when no duration is written. */
    private static int durationOf(String lower) {
        String d = Patterns.group(lower, "for\\s+(\\d+)\\s*days?", 1);
        if (d != null) return Integer.parseInt(d);
        d = Patterns.group(lower, "for\\s+(\\d+)\\s*weeks?", 1);
        if (d != null) return Integer.parseInt(d) * 7;
        d = Patterns.group(lower, "x\\s*(\\d+)\\s*/\\s*7", 1);
        if (d != null) return Integer.parseInt(d);
        d = Patterns.group(lower, "selama\\s+(\\d+)\\s*hari", 1);
        if (d != null) return Integer.parseInt(d);
        return 0;
    }
}
