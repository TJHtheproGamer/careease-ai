package careease.care;

import careease.model.Lang;
import careease.model.Medication;
import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/**
 * The emergency communication card: what the person chose to store, plus the symptoms they tapped.
 * It is shown to paramedics or doctors in English or Malay, and can be read aloud for the person.
 * It contains only what the person entered or their own medicine list - it never guesses a condition.
 */
public class EmergencyCard {
    public static final String[] COMMUNICATION = {"SIMPLE_SPOKEN", "WRITTEN", "INTERPRETER", "HARD_OF_HEARING"};
    public static final String[] BLOOD_TYPES = {"", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"};
    public static final int MAX_TEXT = 200;

    private static final String[][] COMMUNICATION_TEXT = {
            {"Please use short, simple spoken instructions.", "Please write things down for me.",
                    "Please get an interpreter for me.", "I am hard of hearing. Please face me and speak slowly."},
            {"Sila beri arahan lisan yang ringkas dan mudah.", "Sila tuliskan untuk saya.",
                    "Sila dapatkan jurubahasa untuk saya.", "Pendengaran saya kurang. Sila bercakap perlahan sambil menghadap saya."},
            {"请用简短、简单的口头指示。", "请写下来给我看。", "请帮我找翻译。", "我听力不好，请面对我慢慢说。"},
            {"தயவுசெய்து சுருக்கமான, எளிய வாய்மொழி வழிமுறைகளைச் சொல்லுங்கள்.", "தயவுசெய்து எழுதிக் காட்டுங்கள்.",
                    "தயவுசெய்து எனக்கு ஒரு மொழிபெயர்ப்பாளரை ஏற்பாடு செய்யுங்கள்.", "எனக்குக் காது சரியாகக் கேட்காது. என்னைப் பார்த்து மெதுவாகப் பேசுங்கள்."},
    };
    /** Language names written in each language: LANGUAGE_NAMES[inLanguage][language]. */
    private static final String[][] LANGUAGE_NAMES = {
            {"English", "Malay", "Mandarin Chinese", "Tamil"},
            {"Bahasa Inggeris", "Bahasa Melayu", "Bahasa Mandarin", "Bahasa Tamil"},
            {"英语", "马来语", "华语（普通话）", "淡米尔语"},
            {"ஆங்கிலம்", "மலாய்", "மாண்டரின் சீனம்", "தமிழ்"},
    };
    private static final String[][] LABELS = {
            // title, name, language, communication, contact, concern, conditions, allergies, medicines, blood, notes, none, disclaimer
            {"Emergency information", "Name", "Preferred language", "How to talk to me", "Emergency contact", "What I feel now",
                    "Health conditions", "Allergies", "My medicines", "Blood type", "Other notes", "Not given",
                    "Written by the patient in CareEase. It is not a diagnosis."},
            {"Maklumat kecemasan", "Nama", "Bahasa pilihan", "Cara bercakap dengan saya", "Hubungan kecemasan", "Apa yang saya rasa sekarang",
                    "Keadaan kesihatan", "Alahan", "Ubat saya", "Jenis darah", "Nota lain", "Tiada maklumat",
                    "Ditulis oleh pesakit dalam CareEase. Ini bukan diagnosis."},
            {"紧急信息", "姓名", "首选语言", "如何与我沟通", "紧急联系人", "我现在的感觉",
                    "健康状况", "过敏", "我的药物", "血型", "其他备注", "未填写",
                    "由患者在 CareEase 中填写，并非诊断。"},
            {"அவசரத் தகவல்", "பெயர்", "விருப்ப மொழி", "என்னுடன் பேசும் முறை", "அவசரத் தொடர்பு", "இப்போது நான் உணர்வது",
                    "உடல்நிலைகள்", "ஒவ்வாமைகள்", "என் மருந்துகள்", "இரத்த வகை", "பிற குறிப்புகள்", "குறிப்பிடப்படவில்லை",
                    "CareEase இல் நோயாளி எழுதியது. இது நோய் கண்டறிதல் அல்ல."},
    };
    /** Spoken message parts: hello+name, language, symptoms, medicines, allergies, contact. */
    private static final String[][] SPOKEN = {
            {"Hello, I need help. My name is %s.", "I speak %s.", "Right now I have: %s.", "I take: %s.", "My allergies: %s.",
                    "Please call my %s, %s, at %s."},
            {"Helo, saya perlukan bantuan. Nama saya %s.", "Saya bertutur dalam %s.", "Sekarang saya mengalami: %s.",
                    "Saya mengambil ubat: %s.", "Alahan saya: %s.", "Sila hubungi %s saya, %s, di %s."},
            {"您好，我需要帮助。我叫%s。", "我说%s。", "我现在：%s。", "我在服用：%s。", "我的过敏：%s。", "请打电话给我的%s %s，电话 %s。"},
            {"வணக்கம், எனக்கு உதவி தேவை. என் பெயர் %s.", "நான் %s பேசுவேன்.", "இப்போது எனக்கு: %s.", "நான் எடுக்கும் மருந்துகள்: %s.",
                    "என் ஒவ்வாமைகள்: %s.", "தயவுசெய்து என் %s %s அவர்களை %s என்ற எண்ணில் அழையுங்கள்."},
    };
    private static final String[] LIST_SEPARATOR = {", ", ", ", "、", ", "};

    private int preferredLanguage = Lang.EN;
    private int communication;
    private String conditions = "";
    private String allergies = "";
    private String bloodType = "";
    private String notes = "";
    private boolean shareMedicines = true;
    private final boolean[] symptoms = new boolean[Symptom.KEYS.length];
    private LocalDateTime symptomsAt;

    public int getPreferredLanguage() { return preferredLanguage; }
    public int getCommunication() { return communication; }
    public String getConditions() { return conditions; }
    public String getAllergies() { return allergies; }
    public boolean hasSymptom(int i) { return symptoms[i]; }

    public void update(int preferredLanguage, int communication, String conditions, String allergies, String bloodType,
                       String notes, boolean shareMedicines) {
        this.preferredLanguage = preferredLanguage;
        this.communication = communication;
        this.conditions = conditions;
        this.allergies = allergies;
        this.bloodType = bloodType;
        this.notes = notes;
        this.shareMedicines = shareMedicines;
    }

    /** Replaces the tapped symptoms (an empty array clears them). */
    public void setSymptoms(boolean[] chosen, LocalDateTime when) {
        int n = 0;
        for (int i = 0; i < symptoms.length; i++) {
            symptoms[i] = chosen[i];
            if (chosen[i]) {
                n++;
            }
        }
        symptomsAt = n == 0 ? null : when;
    }

    public int symptomCount() {
        int n = 0;
        for (int i = 0; i < symptoms.length; i++) {
            if (symptoms[i]) {
                n++;
            }
        }
        return n;
    }

    /** "Chest pain, Dizzy or faint" in the given language, or "" when none is tapped. */
    public String symptomList(int lang) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < symptoms.length; i++) {
            if (symptoms[i]) {
                if (sb.length() > 0) {
                    sb.append(LIST_SEPARATOR[lang]);
                }
                sb.append(Symptom.name(i, lang));
            }
        }
        return sb.toString();
    }

    private static String medicineList(Medication[] meds, int count, int lang) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < count; i++) {
            if (sb.length() > 0) {
                sb.append(LIST_SEPARATOR[lang]);
            }
            sb.append(meds[i].getName());
            if (!meds[i].getDosage().isEmpty()) {
                sb.append(' ').append(meds[i].getDosage());
            }
        }
        return sb.toString();
    }

    /**
     * The message read aloud to responders, in their language. Parts with nothing to say are left out.
     * contact may be null when no caregiver is saved.
     */
    public String spokenMessage(int lang, String patientName, Caregiver contact, Medication[] meds, int medCount) {
        String[] s = SPOKEN[lang];
        StringBuilder sb = new StringBuilder(String.format(s[0], patientName));
        sb.append(' ').append(String.format(s[1], LANGUAGE_NAMES[lang][preferredLanguage]));
        if (communication > 0 || preferredLanguage != lang) {
            sb.append(' ').append(COMMUNICATION_TEXT[lang][communication]);
        }
        if (symptomCount() > 0) {
            sb.append(' ').append(String.format(s[2], symptomList(lang)));
        }
        if (shareMedicines && medCount > 0) {
            sb.append(' ').append(String.format(s[3], medicineList(meds, medCount, lang)));
        }
        if (!allergies.isEmpty()) {
            sb.append(' ').append(String.format(s[4], allergies));
        }
        if (contact != null) {
            String relation = contact.getRelation().isEmpty() ? LABELS[lang][4].toLowerCase() : contact.getRelation();
            sb.append(' ').append(String.format(s[5], relation, contact.getName(), contact.getPhone()));
        }
        return sb.toString();
    }

    /** The card in one language: labelled rows the screen shows in big text. */
    public void cardJson(JsonBuilder j, int lang, String patientName, Caregiver contact, Medication[] meds, int medCount) {
        String[] l = LABELS[lang];
        j.beginObject().field("language", Lang.CODES[lang]).field("title", l[0]).field("disclaimer", l[12]).key("rows").beginArray();
        row(j, "NAME", l[1], patientName, l[11]);
        row(j, "LANGUAGE", l[2], LANGUAGE_NAMES[lang][preferredLanguage], l[11]);
        row(j, "COMMUNICATION", l[3], COMMUNICATION_TEXT[lang][communication], l[11]);
        row(j, "CONTACT", l[4], contact == null ? "" : contact.getName() + (contact.getRelation().isEmpty() ? "" : " (" + contact.getRelation() + ")")
                + " · " + contact.getPhone(), l[11]);
        row(j, "SYMPTOMS", l[5], symptomList(lang), l[11]);
        row(j, "CONDITIONS", l[6], conditions, l[11]);
        row(j, "ALLERGIES", l[7], allergies, l[11]);
        if (shareMedicines) {
            row(j, "MEDICINES", l[8], medicineList(meds, medCount, lang), l[11]);
        }
        if (!bloodType.isEmpty()) {
            row(j, "BLOOD", l[9], bloodType, l[11]);
        }
        if (!notes.isEmpty()) {
            row(j, "NOTES", l[10], notes, l[11]);
        }
        j.endArray().field("message", spokenMessage(lang, patientName, contact, meds, medCount)).endObject();
    }

    private static void row(JsonBuilder j, String key, String label, String value, String none) {
        j.beginObject().field("key", key).field("label", label).field("value", value.isEmpty() ? none : value)
                .field("empty", value.isEmpty()).endObject();
    }

    /** What the person stored, for the edit form. */
    public void storedJson(JsonBuilder j) {
        j.beginObject().field("preferredLanguage", Lang.CODES[preferredLanguage]).field("communication", COMMUNICATION[communication])
                .field("conditions", conditions).field("allergies", allergies).field("bloodType", bloodType).field("notes", notes)
                .field("shareMedicines", shareMedicines).key("symptoms").beginArray();
        for (int i = 0; i < symptoms.length; i++) {
            if (symptoms[i]) {
                j.value(Symptom.KEYS[i]);
            }
        }
        j.endArray().field("symptomsAt", symptomsAt == null ? null : symptomsAt.toString()).endObject();
    }

    /** lang|communication|conditions|allergies|bloodType|notes|shareMedicines|symptoms(0/1 x10)|symptomsAt */
    public String toLine() {
        StringBuilder flags = new StringBuilder();
        for (int i = 0; i < symptoms.length; i++) {
            flags.append(symptoms[i] ? '1' : '0');
        }
        return Lang.CODES[preferredLanguage] + "|" + COMMUNICATION[communication] + "|" + TextFile.encode(conditions) + "|"
                + TextFile.encode(allergies) + "|" + bloodType + "|" + TextFile.encode(notes) + "|" + shareMedicines + "|"
                + flags + "|" + (symptomsAt == null ? "" : symptomsAt.toString());
    }

    public static EmergencyCard fromLine(String[] f) {
        EmergencyCard c = new EmergencyCard();
        int comm = 0;
        for (int i = 0; i < COMMUNICATION.length; i++) {
            if (COMMUNICATION[i].equals(f[1])) {
                comm = i;
            }
        }
        c.update(Lang.index(f[0]), comm, TextFile.decode(f[2]), TextFile.decode(f[3]), f[4], TextFile.decode(f[5]),
                Boolean.parseBoolean(f[6]));
        for (int i = 0; i < c.symptoms.length && i < f[7].length(); i++) {
            c.symptoms[i] = f[7].charAt(i) == '1';
        }
        c.symptomsAt = f.length > 8 && !f[8].isEmpty() ? LocalDateTime.parse(f[8]) : null;
        return c;
    }
}
