package careease.garden;

import careease.util.JsonBuilder;

import java.util.regex.Pattern;

/**
 * Rainy Thoughts' gentle reflection. Java first checks for words about wanting to die or self-harm: then it only
 * shows support contacts (no reframing). Otherwise the first matching ThoughtTheme gives an acknowledgement, two
 * gentle questions and a balanced view. An optional AI reply is added by CareEaseSystem and labelled as AI.
 */
public final class ThoughtReflector {
    private static final ThoughtTheme[] THEMES = {
        new SelfCriticismTheme(), new WorryTheme(), new LonelinessTheme(), new TirednessTheme(), new GeneralTheme(),
    };
    private static final Pattern CRISIS = Pattern.compile(
            "kill myself|suicid|end my life|end it all|want to die|don'?t want to (live|be here)|self[- ]?harm|hurt myself|cut myself"
            + "|bunuh diri|nak mati|ingin mati|mahu mati|cederakan diri|自杀|想死|不想活|伤害自己|轻生|தற்கொலை|சாக விரும்புகிறேன்|சாக வேண்டும்",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private ThoughtReflector() {
    }

    public static boolean isCrisis(String thought) {
        return CRISIS.matcher(thought).find();
    }

    public static ThoughtTheme themeFor(String thought) {
        for (int i = 0; i < THEMES.length; i++) {
            if (THEMES[i].matches(thought)) {
                return THEMES[i];
            }
        }
        return THEMES[THEMES.length - 1];
    }

    /** The reflection as JSON: crisis flag, theme, acknowledgement, questions, balanced view and the AI part (or null). */
    public static void toJson(String thought, int lang, String aiText, JsonBuilder j) {
        boolean crisis = isCrisis(thought);
        ThoughtTheme t = themeFor(thought);
        j.beginObject().field("crisis", crisis).field("theme", crisis ? "CRISIS" : t.key());
        if (crisis) {
            j.field("acknowledge", Milo.say("CRISIS", lang)).key("questions").beginArray().endArray().field("balancedView", null);
        } else {
            j.field("acknowledge", t.acknowledge(lang)).key("questions").beginArray();
            String[] q = t.questions(lang);
            for (int i = 0; i < q.length; i++) {
                j.value(q[i]);
            }
            j.endArray().field("balancedView", t.balancedView(lang));
        }
        j.field("ai", crisis ? null : aiText).endObject();
    }

    /** Instructions for the AI when it helps reflect on a thought. */
    public static String aiRules(String languageName) {
        return "You are Milo, a gentle companion in a wellbeing garden game, helping someone reflect on a thought that is "
                + "bothering them. Reply in " + languageName + " in at most 3 short sentences (under 70 words), no markdown, "
                + "no emojis. First acknowledge the feeling without judging it. Then offer a balanced, compassionate way to see "
                + "the thought, without forcing positivity or saying they should not feel this way. You may end with one gentle "
                + "question. Never diagnose, never give medical or treatment advice, never claim to be a therapist. If the "
                + "person mentions harming themselves, only encourage them to contact someone they trust or emergency services.";
    }
}
