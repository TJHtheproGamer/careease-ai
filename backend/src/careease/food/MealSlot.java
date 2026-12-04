package careease.food;

import careease.util.JsonBuilder;

/**
 * A meal of the day in the weekly plan, with the usual time and a small healthy-eating tip for it.
 *
 * Inheritance hierarchy: MealSlot <- Breakfast, Lunch, Dinner, Snack
 */
public abstract class MealSlot {
    public abstract String key();

    public abstract String name(int lang);

    /** Usual time, "HH:mm". */
    public abstract String usualTime();

    public abstract String tip(int lang);

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("key", key()).field("name", name(lang)).field("time", usualTime()).field("tip", tip(lang)).endObject();
    }
}
