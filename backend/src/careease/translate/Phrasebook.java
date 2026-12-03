package careease.translate;

/**
 * Common clinic sentences in English, Malay, Chinese and Tamil. Used to translate offline (demo mode) and as
 * one-tap quick phrases. A sentence is translated only if it matches a phrase exactly (ignoring case and
 * punctuation); anything else is never guessed.
 */
public final class Phrasebook {
    private static final Phrase[] PHRASES = {
        new Phrase("d-hello", Phrase.DOCTOR, "Hello, how can I help you today?",
                "Helo, apa yang boleh saya bantu hari ini?", "您好，今天有什么可以帮您？",
                "வணக்கம், இன்று நான் உங்களுக்கு எப்படி உதவலாம்?"),
        new Phrase("d-where", Phrase.DOCTOR, "Where does it hurt?",
                "Di mana yang sakit?", "哪里痛？", "எங்கே வலிக்கிறது?"),
        new Phrase("d-howlong", Phrase.DOCTOR, "How long have you had this problem?",
                "Sudah berapa lama anda mengalami masalah ini?", "这个问题有多久了？",
                "இந்தப் பிரச்சினை எவ்வளவு காலமாக இருக்கிறது?"),
        new Phrase("d-allergy", Phrase.DOCTOR, "Do you have any allergies to medicine?",
                "Adakah anda alah kepada mana-mana ubat?", "您对任何药物过敏吗？",
                "உங்களுக்கு ஏதேனும் மருந்து ஒவ்வாமை உள்ளதா?"),
        new Phrase("d-othermeds", Phrase.DOCTOR, "Are you taking any other medicines?",
                "Adakah anda mengambil ubat lain?", "您还在服用其他药物吗？",
                "நீங்கள் வேறு ஏதேனும் மருந்துகளை எடுத்துக்கொள்கிறீர்களா?"),
        new Phrase("d-bphigh", Phrase.DOCTOR, "Your blood pressure is a little high.",
                "Tekanan darah anda agak tinggi.", "您的血压有点高。",
                "உங்கள் இரத்த அழுத்தம் சற்று அதிகமாக உள்ளது."),
        new Phrase("d-sugarok", Phrase.DOCTOR, "Your blood sugar is under control.",
                "Paras gula dalam darah anda terkawal.", "您的血糖控制得很好。",
                "உங்கள் இரத்தச் சர்க்கரை கட்டுப்பாட்டில் உள்ளது."),
        new Phrase("d-continue", Phrase.DOCTOR, "Please continue taking your medicine every day.",
                "Sila teruskan mengambil ubat anda setiap hari.", "请继续每天服药。",
                "தயவுசெய்து தினமும் உங்கள் மருந்தைத் தொடர்ந்து எடுத்துக்கொள்ளுங்கள்."),
        new Phrase("d-twice", Phrase.DOCTOR, "Take this medicine twice a day after meals.",
                "Ambil ubat ini dua kali sehari selepas makan.", "这个药每天吃两次，饭后服用。",
                "இந்த மருந்தை தினமும் இரண்டு முறை உணவுக்குப் பின் எடுத்துக்கொள்ளுங்கள்."),
        new Phrase("d-bloodtest", Phrase.DOCTOR, "We need to do a blood test.",
                "Kita perlu membuat ujian darah.", "我们需要验血。",
                "நாம் இரத்தப் பரிசோதனை செய்ய வேண்டும்."),
        new Phrase("d-fast", Phrase.DOCTOR, "Please do not eat after midnight before the test.",
                "Sila jangan makan selepas tengah malam sebelum ujian.", "检查前一晚午夜后请不要进食。",
                "பரிசோதனைக்கு முன் நள்ளிரவுக்குப் பிறகு எதுவும் சாப்பிட வேண்டாம்."),
        new Phrase("d-followup", Phrase.DOCTOR, "Please come back for a follow-up in two weeks.",
                "Sila datang semula untuk pemeriksaan susulan dalam dua minggu.", "请两周后回来复诊。",
                "இரண்டு வாரங்களில் மறுபரிசோதனைக்கு மீண்டும் வாருங்கள்."),
        new Phrase("d-emergency", Phrase.DOCTOR,
                "If you feel chest pain or have trouble breathing, go to the emergency department immediately.",
                "Jika anda rasa sakit dada atau sukar bernafas, segera pergi ke jabatan kecemasan.",
                "如果您感到胸痛或呼吸困难，请立即去急诊室。",
                "நெஞ்சு வலி அல்லது மூச்சுத் திணறல் ஏற்பட்டால், உடனே அவசர சிகிச்சைப் பிரிவுக்குச் செல்லுங்கள்."),
        new Phrase("d-walk", Phrase.DOCTOR, "Please walk for 30 minutes every day.",
                "Sila berjalan selama 30 minit setiap hari.", "请每天步行30分钟。",
                "தயவுசெய்து தினமும் 30 நிமிடங்கள் நடக்கவும்."),
        new Phrase("d-salt", Phrase.DOCTOR, "Reduce salt and sugar in your food.",
                "Kurangkan garam dan gula dalam makanan anda.", "饮食中要少盐少糖。",
                "உணவில் உப்பு மற்றும் சர்க்கரையைக் குறைத்துக்கொள்ளுங்கள்."),
        new Phrase("d-questions", Phrase.DOCTOR, "Do you have any questions?",
                "Ada apa-apa soalan?", "您有什么问题吗？", "உங்களுக்கு ஏதேனும் கேள்விகள் உள்ளதா?"),

        new Phrase("p-headache", Phrase.PATIENT, "I have a headache.",
                "Saya sakit kepala.", "我头痛。", "எனக்குத் தலைவலி இருக்கிறது."),
        new Phrase("p-dizzy", Phrase.PATIENT, "I feel dizzy.",
                "Saya rasa pening.", "我觉得头晕。", "எனக்குத் தலைச்சுற்றலாக இருக்கிறது."),
        new Phrase("p-knee", Phrase.PATIENT, "My knee hurts when I walk.",
                "Lutut saya sakit bila berjalan.", "我走路时膝盖痛。", "நடக்கும்போது என் முழங்கால் வலிக்கிறது."),
        new Phrase("p-cough", Phrase.PATIENT, "I have had a cough for three days.",
                "Saya sudah batuk selama tiga hari.", "我咳嗽三天了。", "எனக்கு மூன்று நாட்களாக இருமல் இருக்கிறது."),
        new Phrase("p-forgot", Phrase.PATIENT, "I forgot to take my medicine yesterday.",
                "Saya terlupa makan ubat semalam.", "我昨天忘了吃药。",
                "நேற்று என் மருந்தை எடுத்துக்கொள்ள மறந்துவிட்டேன்."),
        new Phrase("p-penicillin", Phrase.PATIENT, "I am allergic to penicillin.",
                "Saya alah kepada penisilin.", "我对青霉素过敏。", "எனக்கு பெனிசிலின் ஒவ்வாமை உள்ளது."),
        new Phrase("p-slowly", Phrase.PATIENT, "Can you please speak more slowly?",
                "Boleh tolong cakap dengan lebih perlahan?", "可以请您说慢一点吗？",
                "தயவுசெய்து இன்னும் மெதுவாகப் பேச முடியுமா?"),
        new Phrase("p-sideeffects", Phrase.PATIENT, "Does this medicine have side effects?",
                "Adakah ubat ini ada kesan sampingan?", "这个药有副作用吗？",
                "இந்த மருந்துக்குப் பக்க விளைவுகள் உள்ளதா?"),
        new Phrase("p-together", Phrase.PATIENT, "Can I take this medicine with my other medicines?",
                "Bolehkah saya ambil ubat ini bersama ubat saya yang lain?", "这个药可以和我的其他药一起吃吗？",
                "இந்த மருந்தை என் மற்ற மருந்துகளுடன் எடுத்துக்கொள்ளலாமா?"),
        new Phrase("p-when", Phrase.PATIENT, "When should I come back?",
                "Bila saya perlu datang semula?", "我什么时候需要回来复诊？", "நான் எப்போது மீண்டும் வர வேண்டும்?"),
        new Phrase("p-repeat", Phrase.PATIENT, "I do not understand. Can you explain again?",
                "Saya tidak faham. Boleh terangkan sekali lagi?", "我不明白，可以再解释一遍吗？",
                "எனக்குப் புரியவில்லை. மீண்டும் விளக்க முடியுமா?"),
        new Phrase("p-thanks", Phrase.PATIENT, "Thank you, doctor.",
                "Terima kasih, doktor.", "谢谢医生。", "நன்றி, டாக்டர்."),
    };

    /** The order of the "Play a demo visit" conversation. */
    public static final String[] DEMO_SCRIPT = {
        "d-hello", "p-dizzy", "d-howlong", "p-forgot", "d-allergy", "p-penicillin", "d-bphigh", "d-continue",
        "p-sideeffects", "d-bloodtest", "d-fast", "p-when", "d-followup", "d-emergency", "p-thanks",
    };

    private Phrasebook() {
    }

    public static int size() {
        return PHRASES.length;
    }

    public static Phrase get(int i) {
        return PHRASES[i];
    }

    public static Phrase byId(String id) {
        for (int i = 0; i < PHRASES.length; i++) {
            if (PHRASES[i].getId().equals(id)) {
                return PHRASES[i];
            }
        }
        return null;
    }

    /** The phrase whose text in lang equals the sentence (ignoring case, spaces and punctuation), or null. */
    public static Phrase match(String sentence, int lang) {
        String key = normalize(sentence);
        if (key.isEmpty()) {
            return null;
        }
        for (int i = 0; i < PHRASES.length; i++) {
            if (normalize(PHRASES[i].text(lang)).equals(key)) {
                return PHRASES[i];
            }
        }
        return null;
    }

    /** Lower case, punctuation removed, single spaces. */
    public static String normalize(String s) {
        StringBuilder sb = new StringBuilder();
        boolean space = false;
        String lower = s == null ? "" : s.toLowerCase();
        for (int i = 0; i < lower.length(); i++) {
            char c = lower.charAt(i);
            if (".,!?;:'\"。，！？；：“”’-".indexOf(c) >= 0) {
                continue;
            }
            if (Character.isWhitespace(c)) {
                space = sb.length() > 0;
                continue;
            }
            if (space) {
                sb.append(' ');
                space = false;
            }
            sb.append(c);
        }
        return sb.toString();
    }
}
