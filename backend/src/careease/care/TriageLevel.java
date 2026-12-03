package careease.care;

/**
 * How urgent something looks, by fixed safety rules (never a diagnosis). Each level knows its colour, icon word,
 * title and next step in the four languages. Status is always shown as colour + icon + words, never colour alone.
 */
public abstract class TriageLevel {
    /** EMERGENCY, SEE_DOCTOR or WATCH. */
    public abstract String key();

    /** RED, AMBER or GREEN. */
    public abstract String colour();

    /** Higher is more urgent; used to keep the most urgent level when several rules match. */
    public abstract int rank();

    public abstract String title(int lang);

    public abstract String action(int lang);

    public static TriageLevel byKey(String key) {
        switch (key) {
            case "EMERGENCY": return new EmergencyLevel();
            case "SEE_DOCTOR": return new SeeDoctorLevel();
            default: return new WatchLevel();
        }
    }
}

/** Red: a warning sign was chosen. */
class EmergencyLevel extends TriageLevel {
    private static final String[] TITLE = {"Get help now", "Dapatkan bantuan sekarang", "请立即求助", "உடனே உதவி பெறுங்கள்"};
    private static final String[] ACTION = {
            "Call 999 now, or ask someone near you to call. Do not wait to see if it gets better.",
            "Hubungi 999 sekarang, atau minta orang berdekatan menelefon. Jangan tunggu untuk lihat jika ia membaik.",
            "请立即拨打 999，或请身边的人帮您拨打。不要等着看会不会好转。",
            "இப்போதே 999 அழையுங்கள், அல்லது அருகில் உள்ளவரை அழைக்கச் சொல்லுங்கள். சரியாகுமா என்று காத்திருக்க வேண்டாம்."};

    @Override public String key() { return "EMERGENCY"; }
    @Override public String colour() { return "RED"; }
    @Override public int rank() { return 3; }
    @Override public String title(int lang) { return TITLE[lang]; }
    @Override public String action(int lang) { return ACTION[lang]; }
}

/** Amber: best checked by a doctor soon. */
class SeeDoctorLevel extends TriageLevel {
    private static final String[] TITLE = {"See a doctor soon", "Jumpa doktor segera", "请尽快看医生", "விரைவில் மருத்துவரைப் பாருங்கள்"};
    private static final String[] ACTION = {
            "Book a visit today or tomorrow. If you get chest pain, trouble breathing or weakness on one side, call 999.",
            "Tempah lawatan hari ini atau esok. Jika sakit dada, susah bernafas atau sebelah badan lemah, hubungi 999.",
            "请在今天或明天预约看诊。如果出现胸口痛、呼吸困难或一边身体无力，请拨打 999。",
            "இன்று அல்லது நாளை சந்திப்பை முன்பதிவு செய்யுங்கள். நெஞ்சு வலி, மூச்சுத் திணறல் அல்லது ஒரு பக்க பலவீனம் வந்தால் 999 அழையுங்கள்."};

    @Override public String key() { return "SEE_DOCTOR"; }
    @Override public String colour() { return "AMBER"; }
    @Override public int rank() { return 2; }
    @Override public String title(int lang) { return TITLE[lang]; }
    @Override public String action(int lang) { return ACTION[lang]; }
}

/** Green: no warning signs among what was chosen; keep an eye on it. */
class WatchLevel extends TriageLevel {
    private static final String[] TITLE = {"Keep an eye on it", "Perhatikan keadaan anda", "留意身体状况", "கவனித்துக் கொள்ளுங்கள்"};
    private static final String[] ACTION = {
            "Rest and watch how you feel. See a doctor if it gets worse or lasts more than 3 days. Call 999 if a warning sign appears.",
            "Berehat dan perhatikan keadaan anda. Jumpa doktor jika ia bertambah teruk atau lebih 3 hari. Hubungi 999 jika ada tanda bahaya.",
            "好好休息，留意自己的感觉。如果变严重或超过 3 天，请看医生。出现危险信号时请拨打 999。",
            "ஓய்வெடுத்து எப்படி உணர்கிறீர்கள் என்று கவனியுங்கள். மோசமானால் அல்லது 3 நாளுக்கு மேல் நீடித்தால் மருத்துவரைப் பாருங்கள். அபாய அறிகுறி வந்தால் 999 அழையுங்கள்."};

    @Override public String key() { return "WATCH"; }
    @Override public String colour() { return "GREEN"; }
    @Override public int rank() { return 1; }
    @Override public String title(int lang) { return TITLE[lang]; }
    @Override public String action(int lang) { return ACTION[lang]; }
}
