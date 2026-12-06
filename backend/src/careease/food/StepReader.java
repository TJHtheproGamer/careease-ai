package careease.food;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reads a recipe step in any of the four languages: which picture shows what the step does (the first action word
 * wins, so "Wash the rice and boil it" shows washing) and how many minutes it asks for, for the cooking timer.
 */
public final class StepReader {
    private static final Pattern[] ACTIONS = {
        Pattern.compile("steam|kukus|蒸|ஆவி", Pattern.CASE_INSENSITIVE),
        Pattern.compile("fry|goreng|tumis|炒|煎|வறு|வதக்", Pattern.CASE_INSENSITIVE),
        Pattern.compile("boil|simmer|cook|rebus|reneh|masak|煮|炖|熬|கொதி|வேக", Pattern.CASE_INSENSITIVE),
        Pattern.compile("bake|grill|bakar|panggang|烤|சுட", Pattern.CASE_INSENSITIVE),
        Pattern.compile("cut|slice|chop|dice|potong|hiris|cincang|切|நறுக்|வெட்ட", Pattern.CASE_INSENSITIVE),
        Pattern.compile("wash|rinse|soak|basuh|cuci|rendam|洗|泡|கழுவ|ஊற", Pattern.CASE_INSENSITIVE),
        Pattern.compile("mix|stir|beat|whisk|mash|blend|gaul|kacau|pukul|lenyek|kisar|搅|拌|打|捣|கலக்|அடி|மசி", Pattern.CASE_INSENSITIVE),
        Pattern.compile("pour|add|sprinkle|tuang|masukkan|tambah|tabur|加|倒|撒|淋|ஊற்ற|சேர்|தூவ", Pattern.CASE_INSENSITIVE),
        Pattern.compile("serve|enjoy|hidang|上桌|享用|பரிமா", Pattern.CASE_INSENSITIVE),
    };
    private static final String[] PICTURES = {"♨️", "🍳", "🍲", "🔥", "🔪", "💧", "🥄", "🫗", "🍽️"};
    private static final String COOK = "👩‍🍳";
    private static final Pattern MINUTES = Pattern.compile("(\\d{1,3})\\s*(?:minutes?|minit|分钟|நிமிட)", Pattern.CASE_INSENSITIVE);

    private StepReader() {
    }

    /** The picture for the step's first action word, or a cook when no action word is found. */
    public static String picture(String step) {
        String best = COOK;
        int at = Integer.MAX_VALUE;
        for (int i = 0; i < ACTIONS.length; i++) {
            Matcher m = ACTIONS[i].matcher(step);
            if (m.find() && m.start() < at) {
                at = m.start();
                best = PICTURES[i];
            }
        }
        return best;
    }

    /** The first "10 minutes" in the step (1 to 180), or 0 when the step names no time. */
    public static int minutes(String step) {
        Matcher m = MINUTES.matcher(step);
        if (!m.find()) {
            return 0;
        }
        int n = Integer.parseInt(m.group(1));
        return n >= 1 && n <= 180 ? n : 0;
    }
}
