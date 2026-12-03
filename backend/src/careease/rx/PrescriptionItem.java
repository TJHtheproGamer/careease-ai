package careease.rx;

import careease.model.Lang;
import careease.util.JsonBuilder;

/**
 * One medicine found on a prescription: what was written (kept word for word), what CareEase understood,
 * and anything that was unclear. Nothing is ever filled in by guessing: unknown parts stay null and get a flag.
 */
public class PrescriptionItem {
    private static final int MAX_FLAGS = 4;

    private final String name;
    private final String strength;   // e.g. "500 mg" (null if not written)
    private final String form;       // e.g. "tablet" (null if not written)
    private final String doseAmount; // e.g. "1", "2", "½" (null if not written)
    private final int doseUnit;      // PhraseBook unit or -1
    private final DoseRule rule;     // null if frequency unclear
    private final MealTiming meal;
    private final int durationDays;  // 0 if not written
    private final String originalText;
    private final int[] flags = new int[MAX_FLAGS];
    private int flagCount;

    public PrescriptionItem(String name, String strength, String form, String doseAmount, int doseUnit, DoseRule rule,
                            MealTiming meal, int durationDays, String originalText) {
        this.name = name;
        this.strength = strength;
        this.form = form;
        this.doseAmount = doseAmount;
        this.doseUnit = doseUnit;
        this.rule = rule;
        this.meal = meal;
        this.durationDays = durationDays;
        this.originalText = originalText;
    }

    public void addFlag(int flag) {
        for (int i = 0; i < flagCount; i++) {
            if (flags[i] == flag) {
                return;
            }
        }
        if (flagCount < MAX_FLAGS) {
            flags[flagCount++] = flag;
        }
    }

    public boolean isClear() {
        return flagCount == 0;
    }

    public String getName() { return name; }
    public DoseRule getRule() { return rule; }
    public int getFlagCount() { return flagCount; }

    /** Dose as written on the label, used when the medicine is added to reminders. */
    public String dosageText() {
        String d = strength == null ? "" : strength;
        if (form != null) {
            d = (d + " " + form).trim();
        }
        return d;
    }

    /** The simple instruction in the chosen language, or null when it cannot be written safely. */
    public String simplified(int lang) {
        if (rule == null) {
            return null;
        }
        String lower = originalText.toLowerCase();
        String dose = PhraseBook.dose(lang, doseAmount, doseUnit);
        StringBuilder sb = new StringBuilder(rule.simplify(lang, dose, meal, lower));
        if (meal == MealTiming.EMPTY_STOMACH) {
            sb.append(PhraseBook.emptyStomach(lang));
        }
        if (durationDays > 0) {
            sb.append(PhraseBook.duration(lang, durationDays));
        }
        return sb.toString();
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject()
                .field("name", name)
                .field("strength", strength)
                .field("form", form)
                .field("dose", doseAmount == null ? null : PhraseBook.dose(Lang.EN, doseAmount, doseUnit))
                .field("frequencyCode", rule == null ? null : rule.code())
                .field("frequency", rule == null ? null : rule.label(lang))
                .field("mealTiming", meal.name())
                .field("durationDays", durationDays)
                .field("originalText", originalText)
                .field("simplified", simplified(lang))
                .field("simplifiedEnglish", simplified(Lang.EN));
        j.key("flags").beginArray();
        for (int i = 0; i < flagCount; i++) {
            j.beginObject().field("code", PhraseBook.FLAG_KEYS[flags[i]]).field("message", PhraseBook.flag(lang, flags[i])).endObject();
        }
        j.endArray();
        // Reminder times are only suggested when the frequency is clear and fixed. The user still confirms them.
        j.key("suggestedReminders").beginArray();
        if (rule != null && rule.hasFixedTimes()) {
            int[] s = rule.slots(meal.forSlots(), originalText.toLowerCase());
            for (int i = 0; i < s.length; i++) {
                j.beginObject().field("time", Slot.suggestedTime(s[i], meal.forSlots()))
                        .field("label", Slot.reminderLabel(s[i], meal.forSlots())).endObject();
            }
        }
        j.endArray();
        j.endObject();
    }
}
