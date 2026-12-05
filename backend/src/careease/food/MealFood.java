package careease.food;

import careease.util.JsonBuilder;

/**
 * One food a person can have on their plate in the meal check, shown as a picture. "part" is where it sits on the
 * Malaysian Healthy Plate (GRAIN, PROTEIN, VEG, FRUIT) or DRINK / EXTRA when it is not part of the plate.
 */
public class MealFood {
    private final String key;
    private final String picture;
    private final String[] names;
    private final String part;
    private final boolean fried;
    private final boolean salty;
    private final boolean sugary;
    private final boolean wholeGrain;
    /** one usual portion: kcal, protein g, fibre g, added sugar g, sodium mg */
    private final double[] portion;

    public MealFood(String key, String picture, String part, String flags, double[] portion, String en, String ms, String zh, String ta) {
        this.key = key;
        this.picture = picture;
        this.part = part;
        this.names = new String[] {en, ms, zh, ta};
        this.fried = flags.contains("F");
        this.salty = flags.contains("S");
        this.sugary = flags.contains("G");
        this.wholeGrain = flags.contains("W");
        this.portion = portion;
    }

    public String key() { return key; }
    public String picture() { return picture; }
    public String name(int lang) { return names[lang]; }
    public String part() { return part; }
    public boolean isFried() { return fried; }
    public boolean isSalty() { return salty; }
    public boolean isSugary() { return sugary; }
    public boolean isWholeGrain() { return wholeGrain; }

    public static final int KCAL = 0, PROTEIN = 1, FIBRE = 2, SUGAR = 3, SODIUM = 4;

    /** One usual portion's amount of KCAL, PROTEIN, FIBRE, SUGAR (added) or SODIUM. */
    public double amount(int what) { return portion[what]; }

    /** True for the three parts of the plate (and fruit), not drinks or extras. */
    public boolean onPlate() {
        return part.equals("GRAIN") || part.equals("PROTEIN") || part.equals("VEG") || part.equals("FRUIT");
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("key", key).field("picture", picture).field("name", names[lang]).field("part", part)
                .field("fried", fried).field("salty", salty).field("sugary", sugary).field("wholeGrain", wholeGrain)
                .field("kcal", Math.round(portion[KCAL])).endObject();
    }
}
