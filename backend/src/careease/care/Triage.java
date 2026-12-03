package careease.care;

import careease.exception.InvalidInputException;
import careease.util.JsonBuilder;

/**
 * "How urgent is it?" by fixed, visible safety rules. It never names an illness and never suggests a treatment:
 * it only sorts what the person chose into Get help now / See a doctor soon / Keep an eye on it, and says why.
 */
public final class Triage {
    /** Warning signs: any one of them means call 999. */
    static final String[] RED_FLAGS = {"CHEST_PAIN", "BREATHING", "WEAK_ONE_SIDE", "CONFUSED", "BLEEDING"};
    /** Worth a doctor's visit even on day one. */
    static final String[] DOCTOR = {"PAIN", "FALL", "DIZZY"};
    /** Common and usually mild; watched by duration and whether it is getting worse. */
    static final String[] WATCH = {"FEVER", "VOMITING", "COUGH", "HEADACHE", "SORE_THROAT", "TUMMY", "TIRED"};

    private static final String[] EXTRA_KEYS = {"COUGH", "HEADACHE", "SORE_THROAT", "TUMMY", "TIRED"};
    private static final String[][] EXTRA_NAMES = {
            {"Cough", "Headache", "Sore throat", "Stomach ache", "Very tired"},
            {"Batuk", "Sakit kepala", "Sakit tekak", "Sakit perut", "Sangat letih"},
            {"咳嗽", "头痛", "喉咙痛", "肚子痛", "非常疲倦"},
            {"இருமல்", "தலைவலி", "தொண்டை வலி", "வயிற்று வலி", "மிகவும் சோர்வு"},
    };

    private static final String[] R_RED = {"%s can be serious and needs help right away.", "%s boleh menjadi serius dan perlu bantuan segera.",
            "%s可能很严重，需要立即求助。", "%s ஆபத்தானதாக இருக்கலாம்; உடனே உதவி தேவை."};
    private static final String[] R_DOCTOR = {"%s is best checked by a doctor.", "%s sebaiknya diperiksa oleh doktor.",
            "%s最好让医生检查。", "%s மருத்துவரால் பரிசோதிக்கப்படுவது நல்லது."};
    private static final String[] R_WORSE = {"You said it is getting worse.", "Anda kata ia semakin teruk.", "您说情况越来越严重。",
            "அது மோசமாகி வருவதாகச் சொன்னீர்கள்."};
    private static final String[] R_LONG = {"It has lasted %d days.", "Ia sudah berlarutan %d hari.", "已经持续了 %d 天。",
            "இது %d நாட்களாக நீடிக்கிறது."};
    private static final String[] R_FEVER_VOMIT = {"Fever together with vomiting should be checked by a doctor.",
            "Demam bersama muntah perlu diperiksa oleh doktor.", "发烧加上呕吐，应该让医生检查。",
            "காய்ச்சலுடன் வாந்தி இருந்தால் மருத்துவர் பார்க்க வேண்டும்."};
    private static final String[] R_CALM = {"None of the warning signs were chosen, and it started recently.",
            "Tiada tanda bahaya dipilih, dan ia baru bermula.", "您没有选择任何危险信号，而且是最近才开始的。",
            "அபாய அறிகுறி எதுவும் தேர்ந்தெடுக்கப்படவில்லை; சமீபத்தில்தான் தொடங்கியது."};
    private static final String[] BASED_ON = {
            "Based on CareEase's fixed safety rules (a list of warning signs, how long it has lasted and whether it is getting worse). This is not a diagnosis.",
            "Berdasarkan peraturan keselamatan tetap CareEase (senarai tanda bahaya, tempoh dan sama ada ia semakin teruk). Ini bukan diagnosis.",
            "依据 CareEase 固定的安全规则（危险信号清单、持续时间以及是否变严重）。这不是诊断。",
            "CareEase-இன் நிலையான பாதுகாப்பு விதிகளின் அடிப்படையில் (அபாய அறிகுறிப் பட்டியல், கால அளவு, மோசமாகிறதா). இது நோயறிதல் அல்ல."};

    private Triage() {
    }

    /** Every symptom a person can choose, in screen order (warning signs first). */
    public static String[] keys() {
        String[] all = new String[RED_FLAGS.length + DOCTOR.length + WATCH.length];
        int n = 0;
        for (String k : RED_FLAGS) all[n++] = k;
        for (String k : DOCTOR) all[n++] = k;
        for (String k : WATCH) all[n++] = k;
        return all;
    }

    public static boolean isRedFlag(String key) {
        return contains(RED_FLAGS, key);
    }

    public static String name(String key, int lang) {
        int s = Symptom.index(key);
        if (s >= 0) {
            return Symptom.name(s, lang);
        }
        for (int i = 0; i < EXTRA_KEYS.length; i++) {
            if (EXTRA_KEYS[i].equals(key)) {
                return EXTRA_NAMES[lang][i];
            }
        }
        return key;
    }

    /** The result of one check: a level plus the plain-language reasons that led to it. */
    public static final class Result {
        private final TriageLevel level;
        private final String[] reasons;
        private final int reasonCount;
        private final String[] symptoms;

        Result(TriageLevel level, String[] reasons, int reasonCount, String[] symptoms) {
            this.level = level;
            this.reasons = reasons;
            this.reasonCount = reasonCount;
            this.symptoms = symptoms;
        }

        public TriageLevel getLevel() { return level; }
        public int getReasonCount() { return reasonCount; }
        public String getReason(int i) { return reasons[i]; }

        public void toJson(JsonBuilder j, int lang) {
            j.beginObject().field("level", level.key()).field("colour", level.colour()).field("title", level.title(lang))
                    .field("action", level.action(lang)).field("basedOn", BASED_ON[lang]);
            j.key("reasons").beginArray();
            for (int i = 0; i < reasonCount; i++) {
                j.value(reasons[i]);
            }
            j.endArray();
            j.key("symptoms").beginArray();
            for (String s : symptoms) {
                j.value(name(s, lang));
            }
            j.endArray().endObject();
        }
    }

    /**
     * @param chosen symptom keys the person tapped (at least one)
     * @param days   how many days ago it started (0 = today, up to 30)
     * @param worse  whether it is getting worse
     */
    public static Result assess(String[] chosen, int days, boolean worse, int lang) throws InvalidInputException {
        if (chosen == null || chosen.length == 0) {
            throw new InvalidInputException("symptoms", "Please choose at least one thing you feel.");
        }
        if (days < 0 || days > 30) {
            throw new InvalidInputException("days", "Please choose when it started (0 to 30 days ago).");
        }
        String[] all = keys();
        for (String k : chosen) {
            if (!contains(all, k)) {
                throw new InvalidInputException("symptoms", "Unknown symptom: " + k);
            }
        }
        String[] reasons = new String[chosen.length + 3];
        int n = 0;
        TriageLevel level = new WatchLevel();

        for (String k : chosen) {
            if (contains(RED_FLAGS, k)) {
                reasons[n++] = String.format(R_RED[lang], name(k, lang));
                level = moreUrgent(level, new EmergencyLevel());
            }
        }
        if (level.rank() < 3) {
            for (String k : chosen) {
                if (contains(DOCTOR, k)) {
                    reasons[n++] = String.format(R_DOCTOR[lang], name(k, lang));
                    level = moreUrgent(level, new SeeDoctorLevel());
                }
            }
            if (contains(chosen, "FEVER") && contains(chosen, "VOMITING")) {
                reasons[n++] = R_FEVER_VOMIT[lang];
                level = moreUrgent(level, new SeeDoctorLevel());
            }
            if (worse) {
                reasons[n++] = R_WORSE[lang];
                level = moreUrgent(level, new SeeDoctorLevel());
            }
            if (days >= 3) {
                reasons[n++] = String.format(R_LONG[lang], days);
                level = moreUrgent(level, new SeeDoctorLevel());
            }
            if (n == 0) {
                reasons[n++] = R_CALM[lang];
            }
        }
        String[] copy = new String[chosen.length];
        System.arraycopy(chosen, 0, copy, 0, chosen.length);
        return new Result(level, reasons, n, copy);
    }

    private static TriageLevel moreUrgent(TriageLevel a, TriageLevel b) {
        return b.rank() > a.rank() ? b : a;
    }

    private static boolean contains(String[] list, String key) {
        for (String s : list) {
            if (s.equals(key)) {
                return true;
            }
        }
        return false;
    }

    /** The choosable symptoms as JSON: key, name, and whether it is a warning sign. */
    public static void symptomsJson(JsonBuilder j, int lang) {
        j.beginArray();
        String[] all = keys();
        for (String k : all) {
            j.beginObject().field("key", k).field("name", name(k, lang)).field("redFlag", isRedFlag(k)).endObject();
        }
        j.endArray();
    }
}
