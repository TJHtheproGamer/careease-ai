package careease.rehab;

/**
 * The result of checking one frame against the exercise's movement criteria, with the tip in 4 languages.
 * These are general exercise tips (the kind a physiotherapist gives), not a medical judgement.
 */
public final class FormCheck {
    public static final int GOOD = 0, NOT_VISIBLE = 1, KNEES_UNEVEN = 2, ARMS_UNEVEN = 3, LEAN_FORWARD = 4,
            TOO_DEEP = 5, STAND_TALL = 6, STAY_SEATED = 7, KNEE_DOWN = 8, SIT_TALL = 9;
    private static final String[] CODES = {"GOOD", "NOT_VISIBLE", "KNEES_UNEVEN", "ARMS_UNEVEN", "LEAN_FORWARD",
            "TOO_DEEP", "STAND_TALL", "STAY_SEATED", "KNEE_DOWN", "SIT_TALL"};
    private static final String[][] TIPS = {
            {"Good form.", "I cannot see your whole body.", "Bend both knees evenly.", "Lift both arms to the same height.",
                    "Keep your chest up. You are leaning too far forward.", "That is deep enough. Do not go lower.",
                    "Stand tall and keep your body upright.", "Stay seated. Only move your lower leg.",
                    "Keep your knee pointing down. Bend only at the knee.", "Sit tall. Do not lean back or forward."},
            {"Postur baik.", "Saya tidak nampak seluruh badan anda.", "Bengkokkan kedua-dua lutut sama rata.",
                    "Angkat kedua-dua tangan sama tinggi.", "Tegakkan dada. Anda terlalu condong ke hadapan.",
                    "Itu sudah cukup dalam. Jangan turun lagi.", "Berdiri tegak dan pastikan badan lurus.", "Kekal duduk. Gerakkan kaki bawah sahaja.",
                    "Pastikan lutut menghala ke bawah. Bengkokkan lutut sahaja.", "Duduk tegak. Jangan condong ke belakang atau ke hadapan."},
            {"姿势很好。", "我看不到您的全身。", "两边膝盖要一起均匀弯曲。", "两只手臂抬到一样高。",
                    "抬起胸口，身体太往前倾了。", "已经够低了，不要再往下蹲。", "站直，保持身体挺直。", "保持坐着，只动小腿。", "膝盖朝下，只弯曲膝盖。", "坐直，不要往后或往前靠。"},
            {"நல்ல நிலை.", "உங்கள் முழு உடலும் தெரியவில்லை.", "இரண்டு முழங்கால்களையும் சமமாக மடக்குங்கள்.",
                    "இரண்டு கைகளையும் ஒரே உயரத்துக்கு உயர்த்துங்கள்.", "நெஞ்சை நிமிர்த்துங்கள். அதிகமாக முன்னே சாய்கிறீர்கள்.",
                    "இது போதுமான ஆழம். மேலும் கீழே போக வேண்டாம்.", "நிமிர்ந்து நில்லுங்கள், உடலை நேராக வைத்திருங்கள்.", "உட்கார்ந்தபடியே இருங்கள். கீழ்க்காலை மட்டும் அசையுங்கள்.",
                    "முழங்காலைக் கீழ்நோக்கி வையுங்கள். முழங்காலை மட்டும் மடக்குங்கள்.", "நிமிர்ந்து உட்காருங்கள். பின்னோ முன்னோ சாய வேண்டாம்."},
    };

    private FormCheck() {
    }

    public static String code(int check) {
        return CODES[check];
    }

    public static String tip(int check, int lang) {
        return TIPS[lang][check];
    }

    /** GOOD, NOT_VISIBLE or NEEDS_ADJUSTMENT - the "movement status" on screen. */
    public static String status(int check) {
        return check == GOOD ? "GOOD" : check == NOT_VISIBLE ? "NOT_VISIBLE" : "NEEDS_ADJUSTMENT";
    }
}
