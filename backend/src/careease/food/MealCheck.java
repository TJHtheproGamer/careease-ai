package careease.food;

import careease.exception.InvalidInputException;
import careease.util.JsonBuilder;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * A health check of one meal: what is on the plate, how close it is to the Malaysian Healthy Plate (half vegetables
 * and fruit, a quarter grains, a quarter protein), 1 to 5 stars, what was good and up to three tips for next time.
 * Every rule is here in Java; the AI only says which foods it sees in a photo.
 */
public class MealCheck {
    public static final int MAX_FOODS = 12;
    public static final int MAX_TIPS = 3;
    private static final Pattern KEY = Pattern.compile("[A-Z_]{3,}");

    private final MealFood[] foods;
    private final int count;

    public MealCheck(MealFood[] foods, int count) {
        this.foods = foods;
        this.count = count;
    }

    /** Reads food keys such as "RICE,FISH,VEGETABLES"; unknown words are skipped, repeats count once. */
    public static MealCheck parse(String keys) throws InvalidInputException {
        MealFood[] found = new MealFood[MAX_FOODS];
        int n = 0;
        Matcher m = KEY.matcher(keys == null ? "" : keys.toUpperCase());
        while (m.find() && n < MAX_FOODS) {
            MealFood f = MealFoods.byKey(m.group());
            boolean repeat = false;
            for (int i = 0; i < n; i++) {
                repeat |= found[i] == f;
            }
            if (f != null && !repeat) {
                found[n++] = f;
            }
        }
        if (n == 0) {
            throw new InvalidInputException("foods", "Please pick at least one food on your plate.");
        }
        return new MealCheck(found, n);
    }

    public int size() { return count; }
    public MealFood food(int i) { return foods[i]; }

    /** Comma-separated keys, for saving. */
    public String keys() {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < count; i++) {
            b.append(i == 0 ? "" : ",").append(foods[i].key());
        }
        return b.toString();
    }

    public boolean has(String key) {
        for (int i = 0; i < count; i++) {
            if (foods[i].key().equals(key)) {
                return true;
            }
        }
        return false;
    }

    public int partCount(String part) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            n += foods[i].part().equals(part) ? 1 : 0;
        }
        return n;
    }

    /** Foods that are part of the plate (grain, protein, vegetables, fruit). */
    public int plateCount() {
        int n = 0;
        for (int i = 0; i < count; i++) {
            n += foods[i].onPlate() ? 1 : 0;
        }
        return n;
    }

    public int friedCount() {
        int n = 0;
        for (int i = 0; i < count; i++) {
            n += foods[i].isFried() ? 1 : 0;
        }
        return n;
    }

    public int saltyCount() {
        int n = 0;
        for (int i = 0; i < count; i++) {
            n += foods[i].isSalty() ? 1 : 0;
        }
        return n;
    }

    public int sugaryCount() {
        int n = 0;
        for (int i = 0; i < count; i++) {
            n += foods[i].isSugary() ? 1 : 0;
        }
        return n;
    }

    public int wholeGrainCount() {
        int n = 0;
        for (int i = 0; i < count; i++) {
            n += foods[i].isWholeGrain() ? 1 : 0;
        }
        return n;
    }

    /** The meal's total of KCAL, PROTEIN, FIBRE, SUGAR or SODIUM (see MealFood), from a usual portion of each food. */
    public double total(int what) {
        double t = 0;
        for (int i = 0; i < count; i++) {
            t += foods[i].amount(what);
        }
        return t;
    }

    private double share(int n) {
        int plate = plateCount();
        return plate == 0 ? 0 : (double) n / plate;
    }

    public double grainShare() { return share(partCount("GRAIN")); }
    public double proteinShare() { return share(partCount("PROTEIN")); }
    public double vegFruitShare() { return share(partCount("VEG") + partCount("FRUIT")); }

    /** Plate parts in percent (grain, protein, vegetables and fruit), always adding up to 100 when there is a plate. */
    public int[] platePercents() {
        if (plateCount() == 0) {
            return new int[] {0, 0, 0};
        }
        int g = (int) Math.round(grainShare() * 100);
        int p = Math.min((int) Math.round(proteinShare() * 100), 100 - g);
        return new int[] {g, p, 100 - g - p};
    }

    /**
     * 1 to 5 stars. Start at 5; lose stars for too few vegetables, too much rice or noodles, no protein, fried,
     * sweet and salty food. A meal with something on the plate always keeps at least 1 star.
     */
    public int stars() {
        int s = 5;
        if (plateCount() > 0) {
            double veg = vegFruitShare();
            s -= veg < 0.25 ? 2 : veg < 0.4 ? 1 : 0;
            s -= grainShare() > 0.5 ? 1 : 0;
            s -= partCount("PROTEIN") == 0 ? 1 : 0;
        }
        s -= Math.min(2, friedCount());
        s -= sugaryCount() > 0 ? 1 : 0;
        s -= saltyCount() >= 2 ? 1 : 0;
        return Math.max(1, Math.min(5, s));
    }

    /** The praise that applies (all of them) or the tips (at most three, most helpful first). */
    public MealNote[] notes(boolean good) {
        MealNote[] out = new MealNote[MealNotes.size()];
        int n = 0;
        for (int i = 0; i < MealNotes.size(); i++) {
            MealNote note = MealNotes.get(i);
            if (note.isGood() == good && note.appliesTo(this) && (good || n < MAX_TIPS)) {
                out[n++] = note;
            }
        }
        MealNote[] trimmed = new MealNote[n];
        for (int i = 0; i < n; i++) {
            trimmed[i] = out[i];
        }
        return trimmed;
    }

    public void toJson(JsonBuilder j, int lang) {
        int[] pc = platePercents();
        j.beginObject().field("stars", stars()).key("plate").beginObject().field("grain", pc[0]).field("protein", pc[1])
                .field("vegFruit", pc[2]).endObject().key("foods").beginArray();
        for (int i = 0; i < count; i++) {
            foods[i].toJson(j, lang);
        }
        j.endArray().key("health").beginArray();
        for (int i = 0; i < MealMeasures.size(); i++) {
            MealMeasures.get(i).toJson(j, this);
        }
        j.endArray();
        noteJson(j, "good", notes(true), lang);
        noteJson(j, "tips", notes(false), lang);
        j.endObject();
    }

    private static void noteJson(JsonBuilder j, String name, MealNote[] notes, int lang) {
        j.key(name).beginArray();
        for (MealNote n : notes) {
            j.beginObject().field("key", n.key()).field("picture", n.picture()).field("text", n.text(lang)).endObject();
        }
        j.endArray();
    }
}
