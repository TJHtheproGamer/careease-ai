package careease.food;

import careease.rx.Patterns;
import careease.util.JsonBuilder;

/**
 * A healthy-cooking label on a recipe ("Low salt", "Soft to chew"...). Each subclass knows which health notes on the
 * person's emergency card it may help with, so CareEase can say "good for you" - general healthy-eating advice,
 * never a diet prescription.
 *
 * Inheritance hierarchy: FoodTag <- SoftFood, LowSalt, LowSugar, HighFibre, Protein, HeartFriendly
 */
public abstract class FoodTag {
    public abstract String key();

    public abstract String label(int lang);

    /** Why it helps, in one short sentence. */
    public abstract String why(int lang);

    /** Words in the person's own health notes that this tag can help with (any language). */
    protected abstract String conditionWords();

    /** True when the person's health notes mention something this kind of food helps with. */
    public boolean suits(String conditions) {
        return conditions != null && !conditions.isBlank() && Patterns.find(conditions, conditionWords());
    }

    public void toJson(JsonBuilder j, int lang, String conditions) {
        j.beginObject().field("key", key()).field("label", label(lang)).field("why", why(lang))
                .field("suits", suits(conditions)).endObject();
    }
}
