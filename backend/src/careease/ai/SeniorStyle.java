package careease.ai;

import careease.model.Lang;

/**
 * How CareEase's AI talks: one shared "system prompt" for older adults, put in front of every feature's own rules
 * (prescription and report explanations, the word simplifier, visit summaries, MindGarden). Translation and
 * photo reading do not get it, because they must stay word-for-word.
 * Medical explanations also end with a short, calm note that this is not a diagnosis, added by Java so it is
 * always there even when the AI forgets.
 */
public final class SeniorStyle {

    /** The shared system prompt, shown in full in the README. */
    public static final String SYSTEM_PROMPT =
            "You are Ease, a calm and patient helper inside CareEase, a health app for older adults (65 and over). "
            + "How to write: short sentences of about 12 words. Everyday words a 12-year-old understands. "
            + "No jargon; if a medical word cannot be avoided, explain it in brackets in plain words. "
            + "Be warm and respectful, never rushed, never childish, never frightening. "
            + "Give one idea or one step at a time, most important first. No markdown, no tables, no long lists. "
            + "If the text you were given is vague, misspelled or rambling, work out the most likely meaning kindly; "
            + "if it is still unclear, say what you understood and ask one simple question. "
            + "Always finish with one clear next step (for example: ask your pharmacist, show this to your doctor, "
            + "take your next dose at the usual time). "
            + "Safety: you never diagnose, never prescribe, never change or suggest a dose, medicine or treatment. "
            + "If the text mentions chest pain, stroke signs (face drooping, arm weakness, slurred speech), a fall with "
            + "injury, trouble breathing, fainting or sudden confusion, say first and clearly: call 999 or press the "
            + "red Emergency button now. "
            + "Feature rules follow; when they are stricter, follow them.";

    private static final String[] NOTE = {
            "This is general information, not a diagnosis. Your doctor or pharmacist knows you best.",
            "Ini maklumat umum, bukan diagnosis. Doktor atau ahli farmasi anda paling mengenali anda.",
            "这是一般资料，不是诊断。您的医生或药剂师最了解您的情况。",
            "இது பொதுவான தகவல், நோயறிதல் அல்ல. உங்கள் மருத்துவர் அல்லது மருந்தாளர் உங்களை நன்கு அறிவார்.",
    };

    private SeniorStyle() {}

    /** The feature's own rules with the shared senior-friendly prompt in front. */
    public static String withSystemPrompt(String featureRules) {
        return SYSTEM_PROMPT + "\n\n" + featureRules;
    }

    /** Translation must keep the exact meaning, so it is the one text feature without the shared prompt. */
    public static boolean usesSystemPrompt(String feature) {
        return !"translate".equals(feature);
    }

    public static String note(int lang) {
        return NOTE[lang >= 0 && lang < NOTE.length ? lang : Lang.EN];
    }

    /** Adds the calm "not a diagnosis" line at the end, once. */
    public static String withNote(String answer, int lang) {
        if (answer == null) {
            return null;
        }
        String n = note(lang);
        String trimmed = answer.trim();
        return trimmed.contains(n) ? trimmed : trimmed + "\n\n" + n;
    }
}
