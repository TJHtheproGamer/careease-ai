package careease.food;

import careease.util.JsonBuilder;

/**
 * One health number for a whole meal, such as salt or sugar, worked out from a usual portion of each food. Each
 * subclass says how to measure it, how full its bar is and whether the level is GOOD, OK, HIGH or LOW.
 */
public abstract class MealMeasure {
    public abstract String key();

    public abstract String picture();

    /** The number shown big, e.g. 55 (percent of the day's salt) or 3 (teaspoons of sugar). */
    public abstract long value(MealCheck meal);

    /** How the value is counted: kcal, %, tsp, g or count. */
    public abstract String unit();

    /** GOOD, OK, HIGH (too much) or LOW (too little). */
    public abstract String level(MealCheck meal);

    /** How full the bar is, 0 to 100, against a sensible amount for one meal or one day. */
    public abstract int bar(MealCheck meal);

    /** A small extra fact under the value (e.g. "1100 mg sodium"), or "". */
    public String detail(MealCheck meal) {
        return "";
    }

    protected static int percent(double part, double whole) {
        return (int) Math.max(0, Math.min(100, Math.round(part / whole * 100)));
    }

    public void toJson(JsonBuilder j, MealCheck meal) {
        j.beginObject().field("key", key()).field("picture", picture()).field("value", value(meal)).field("unit", unit())
                .field("level", level(meal)).field("bar", bar(meal)).field("detail", detail(meal)).endObject();
    }
}
