package careease.care;

/**
 * The symptoms a person can tap in Emergency Mode to describe what is wrong right now.
 * This list only helps them tell responders what they feel. CareEase never uses it to judge how serious
 * something is or to diagnose: the screen always tells them to call 999 first.
 */
public final class Symptom {
    public static final String[] KEYS = {"CHEST_PAIN", "BREATHING", "DIZZY", "FALL", "CONFUSED", "WEAK_ONE_SIDE",
            "BLEEDING", "FEVER", "VOMITING", "PAIN"};

    private static final String[][] NAMES = {
            {"Chest pain", "Hard to breathe", "Dizzy or faint", "I fell down", "Confused", "One side weak or numb",
                    "Bleeding", "Fever", "Vomiting", "Bad pain"},
            {"Sakit dada", "Susah bernafas", "Pening atau hampir pitam", "Saya terjatuh", "Keliru", "Sebelah badan lemah atau kebas",
                    "Berdarah", "Demam", "Muntah", "Sakit teruk"},
            {"胸口痛", "呼吸困难", "头晕或快晕倒", "我摔倒了", "神志不清", "一边身体无力或麻木",
                    "流血", "发烧", "呕吐", "剧烈疼痛"},
            {"நெஞ்சு வலி", "மூச்சு விட சிரமம்", "தலைச்சுற்றல் அல்லது மயக்கம்", "நான் கீழே விழுந்தேன்", "குழப்பம்", "ஒரு பக்கம் பலவீனம் அல்லது மரத்துப்போதல்",
                    "இரத்தப்போக்கு", "காய்ச்சல்", "வாந்தி", "கடுமையான வலி"},
    };

    private Symptom() {
    }

    public static int index(String key) {
        for (int i = 0; i < KEYS.length; i++) {
            if (KEYS[i].equals(key)) {
                return i;
            }
        }
        return -1;
    }

    public static String name(int symptom, int lang) {
        return NAMES[lang][symptom];
    }
}
