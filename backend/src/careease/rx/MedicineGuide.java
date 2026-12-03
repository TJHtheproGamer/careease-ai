package careease.rx;

/**
 * A small built-in guide to medicines older people in Malaysia often take: what each kind is usually for, one
 * simple tip, and which pairs are worth checking with a pharmacist. General information only: it never says
 * what dose to take and never tells anyone to start or stop a medicine. Plain arrays, no collections.
 */
public final class MedicineGuide {
    // kinds of medicine
    static final int CCB = 0, ACE_ARB = 1, BETA = 2, METFORMIN = 3, SULFONYLUREA = 4, STATIN = 5, ANTIPLATELET = 6,
            ANTICOAGULANT = 7, PARACETAMOL = 8, NSAID = 9, PPI = 10, THYROID = 11, DIURETIC = 12;

    /** Generic and common brand names (lower case) and the kind each belongs to (parallel arrays). */
    private static final String[] NAMES = {
            "amlodipine", "nifedipine", "felodipine", "norvasc",
            "perindopril", "lisinopril", "enalapril", "ramipril", "captopril", "losartan", "valsartan", "telmisartan",
            "irbesartan", "coversyl", "cozaar", "diovan", "micardis",
            "bisoprolol", "atenolol", "metoprolol", "propranolol", "carvedilol", "concor",
            "metformin", "glucophage",
            "gliclazide", "glibenclamide", "glipizide", "glimepiride", "diamicron",
            "atorvastatin", "simvastatin", "rosuvastatin", "lovastatin", "pravastatin", "lipitor", "zocor", "crestor",
            "aspirin", "clopidogrel", "cardiprin", "plavix",
            "warfarin", "rivaroxaban", "apixaban", "dabigatran", "xarelto", "eliquis",
            "paracetamol", "acetaminophen", "panadol",
            "ibuprofen", "diclofenac", "naproxen", "mefenamic", "celecoxib", "etoricoxib", "brufen", "nurofen",
            "voltaren", "ponstan", "arcoxia", "celebrex",
            "omeprazole", "esomeprazole", "pantoprazole", "lansoprazole", "rabeprazole", "losec", "nexium",
            "levothyroxine", "thyroxine", "eltroxin",
            "furosemide", "frusemide", "hydrochlorothiazide", "indapamide", "spironolactone", "lasix",
    };
    private static final int[] KINDS = {
            CCB, CCB, CCB, CCB,
            ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB,
            ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB, ACE_ARB,
            BETA, BETA, BETA, BETA, BETA, BETA,
            METFORMIN, METFORMIN,
            SULFONYLUREA, SULFONYLUREA, SULFONYLUREA, SULFONYLUREA, SULFONYLUREA,
            STATIN, STATIN, STATIN, STATIN, STATIN, STATIN, STATIN, STATIN,
            ANTIPLATELET, ANTIPLATELET, ANTIPLATELET, ANTIPLATELET,
            ANTICOAGULANT, ANTICOAGULANT, ANTICOAGULANT, ANTICOAGULANT, ANTICOAGULANT, ANTICOAGULANT,
            PARACETAMOL, PARACETAMOL, PARACETAMOL,
            NSAID, NSAID, NSAID, NSAID, NSAID, NSAID, NSAID, NSAID,
            NSAID, NSAID, NSAID, NSAID,
            PPI, PPI, PPI, PPI, PPI, PPI, PPI,
            THYROID, THYROID, THYROID,
            DIURETIC, DIURETIC, DIURETIC, DIURETIC, DIURETIC, DIURETIC,
    };

    /** What each kind is usually for: [kind][lang]. */
    private static final String[][] PURPOSE = {
            {"is usually used to lower blood pressure.", "biasanya digunakan untuk menurunkan tekanan darah.",
             "通常用来降血压。", "பொதுவாக இரத்த அழுத்தத்தைக் குறைக்கப் பயன்படுகிறது."},
            {"is usually used to lower blood pressure and protect the heart and kidneys.",
             "biasanya digunakan untuk menurunkan tekanan darah serta melindungi jantung dan buah pinggang.",
             "通常用来降血压，并保护心脏和肾脏。", "பொதுவாக இரத்த அழுத்தத்தைக் குறைத்து இதயம், சிறுநீரகங்களைப் பாதுகாக்கப் பயன்படுகிறது."},
            {"is usually used to slow the heartbeat and lower blood pressure.",
             "biasanya digunakan untuk memperlahankan degupan jantung dan menurunkan tekanan darah.",
             "通常用来减慢心跳和降血压。", "பொதுவாக இதயத் துடிப்பைக் குறைத்து இரத்த அழுத்தத்தைக் குறைக்கப் பயன்படுகிறது."},
            {"is usually used to lower blood sugar.", "biasanya digunakan untuk menurunkan gula dalam darah.",
             "通常用来降血糖。", "பொதுவாக இரத்தச் சர்க்கரையைக் குறைக்கப் பயன்படுகிறது."},
            {"is usually used to lower blood sugar.", "biasanya digunakan untuk menurunkan gula dalam darah.",
             "通常用来降血糖。", "பொதுவாக இரத்தச் சர்க்கரையைக் குறைக்கப் பயன்படுகிறது."},
            {"is usually used to lower cholesterol (fat in the blood).",
             "biasanya digunakan untuk menurunkan kolesterol (lemak dalam darah).",
             "通常用来降低胆固醇（血液中的脂肪）。", "பொதுவாக கொலஸ்ட்ராலை (இரத்தத்தில் உள்ள கொழுப்பு) குறைக்கப் பயன்படுகிறது."},
            {"is usually used to stop blood clots, to protect the heart and brain.",
             "biasanya digunakan untuk mencegah darah beku, bagi melindungi jantung dan otak.",
             "通常用来防止血栓，保护心脏和大脑。", "பொதுவாக இரத்தக் கட்டிகளைத் தடுத்து இதயம், மூளையைப் பாதுகாக்கப் பயன்படுகிறது."},
            {"is a blood thinner, used to stop blood clots.", "ialah ubat pencair darah, untuk mencegah darah beku.",
             "是抗凝血药，用来防止血栓。", "இரத்தத்தை நீர்க்கச் செய்யும் மருந்து, இரத்தக் கட்டிகளைத் தடுக்கிறது."},
            {"is usually used for pain or fever.", "biasanya digunakan untuk sakit atau demam.",
             "通常用来止痛或退烧。", "பொதுவாக வலி அல்லது காய்ச்சலுக்குப் பயன்படுகிறது."},
            {"is usually used for pain and swelling.", "biasanya digunakan untuk sakit dan bengkak.",
             "通常用来止痛和消肿。", "பொதுவாக வலி மற்றும் வீக்கத்திற்குப் பயன்படுகிறது."},
            {"is usually used to reduce stomach acid.", "biasanya digunakan untuk mengurangkan asid perut.",
             "通常用来减少胃酸。", "பொதுவாக வயிற்று அமிலத்தைக் குறைக்கப் பயன்படுகிறது."},
            {"is used to replace thyroid hormone.", "digunakan untuk menggantikan hormon tiroid.",
             "用来补充甲状腺激素。", "தைராய்டு ஹார்மோனை ஈடுசெய்யப் பயன்படுகிறது."},
            {"is a water pill, used to remove extra water and lower blood pressure.",
             "ialah pil air, untuk membuang air berlebihan dan menurunkan tekanan darah.",
             "是利尿药，用来排出多余水分和降血压。", "சிறுநீர் பெருக்கி மாத்திரை, அதிக நீரை வெளியேற்றி இரத்த அழுத்தத்தைக் குறைக்கிறது."},
    };

    /** One simple, safe tip per kind: [kind][lang]. */
    private static final String[][] TIP = {
            {"Take it at the same time each day. Stand up slowly if you feel dizzy.",
             "Ambil pada masa yang sama setiap hari. Bangun perlahan-lahan jika rasa pening.",
             "每天同一时间服用。如果头晕，起身时要慢一点。",
             "தினமும் ஒரே நேரத்தில் எடுங்கள். தலைசுற்றினால் மெதுவாக எழுந்திருங்கள்."},
            {"Stand up slowly. Tell your doctor about a dry cough or swelling of the lips.",
             "Bangun perlahan-lahan. Beritahu doktor jika batuk kering atau bibir bengkak.",
             "起身要慢。如有干咳或嘴唇肿胀，请告诉医生。",
             "மெதுவாக எழுந்திருங்கள். வறட்டு இருமல் அல்லது உதடு வீக்கம் இருந்தால் மருத்துவரிடம் சொல்லுங்கள்."},
            {"Do not stop it suddenly. Ask your doctor first.",
             "Jangan berhenti secara mengejut. Tanya doktor dahulu.",
             "不要突然停药，先问医生。",
             "திடீரென்று நிறுத்த வேண்டாம். முதலில் மருத்துவரிடம் கேளுங்கள்."},
            {"Take it with or just after food, to be kind to your stomach.",
             "Ambil bersama atau selepas makan, supaya perut lebih selesa.",
             "随餐或饭后服用，对胃比较好。",
             "வயிற்றுக்கு நல்லது: உணவுடன் அல்லது உணவுக்குப் பின் எடுங்கள்."},
            {"Do not skip meals. If you feel shaky or sweaty, eat something sweet and tell your doctor.",
             "Jangan langkau makan. Jika rasa menggeletar atau berpeluh, makan sesuatu yang manis dan beritahu doktor.",
             "不要不吃饭。如果发抖或冒汗，吃点甜的东西并告诉医生。",
             "உணவைத் தவிர்க்க வேண்டாம். நடுக்கம் அல்லது வியர்வை இருந்தால் இனிப்பு சாப்பிட்டு மருத்துவரிடம் சொல்லுங்கள்."},
            {"Tell your doctor about any unusual muscle pain.",
             "Beritahu doktor jika ada sakit otot yang luar biasa.",
             "如有不寻常的肌肉疼痛，请告诉医生。",
             "வழக்கத்திற்கு மாறான தசை வலி இருந்தால் மருத்துவரிடம் சொல்லுங்கள்."},
            {"You may bruise more easily. Tell your dentist you take it.",
             "Anda mungkin lebih mudah lebam. Beritahu doktor gigi anda mengambilnya.",
             "可能比较容易瘀青。看牙医时请告诉牙医您在服用。",
             "எளிதில் சிராய்ப்பு ஏற்படலாம். பல் மருத்துவரிடம் இதை எடுப்பதாகச் சொல்லுங்கள்."},
            {"Ask before taking any other medicine or herbal remedy. Watch for unusual bleeding.",
             "Tanya dahulu sebelum mengambil ubat lain atau ubat herba. Perhatikan pendarahan luar biasa.",
             "服用其他药物或草药前要先问。注意不寻常的出血。",
             "வேறு மருந்து அல்லது மூலிகை எடுக்கும் முன் கேளுங்கள். அசாதாரண இரத்தப்போக்கைக் கவனியுங்கள்."},
            {"Do not take more than the label says. Many cold medicines also contain it.",
             "Jangan ambil lebih daripada yang tertulis. Banyak ubat selesema juga mengandunginya.",
             "不要超过标签上的用量。很多感冒药也含有它。",
             "லேபிளில் உள்ளதை விட அதிகம் எடுக்க வேண்டாம். பல சளி மருந்துகளிலும் இது உள்ளது."},
            {"Take it with food. Ask your doctor before using it for a long time.",
             "Ambil bersama makanan. Tanya doktor sebelum menggunakannya untuk masa yang lama.",
             "随餐服用。长期使用前请先问医生。",
             "உணவுடன் எடுங்கள். நீண்ட காலம் பயன்படுத்தும் முன் மருத்துவரிடம் கேளுங்கள்."},
            {"It is usually taken before breakfast.", "Biasanya diambil sebelum sarapan.",
             "通常在早餐前服用。", "பொதுவாக காலை உணவுக்கு முன் எடுக்கப்படும்."},
            {"Take it on an empty stomach, about 30 minutes before breakfast.",
             "Ambil semasa perut kosong, kira-kira 30 minit sebelum sarapan.",
             "空腹服用，大约早餐前30分钟。",
             "வெறும் வயிற்றில், காலை உணவுக்கு சுமார் 30 நிமிடம் முன் எடுங்கள்."},
            {"Take it in the morning, so you do not need the toilet at night.",
             "Ambil pada waktu pagi supaya tidak perlu ke tandas pada waktu malam.",
             "早上服用，晚上就不用常起来上厕所。",
             "இரவில் கழிப்பறைக்குச் செல்ல வேண்டாமென காலையில் எடுங்கள்."},
    };

    private static final String[] NOT_KNOWN = {
            "I do not have %s in my simple guide. Your pharmacist can tell you what it is for.",
            "Saya tiada maklumat tentang %s dalam panduan ringkas saya. Ahli farmasi boleh memberitahu kegunaannya.",
            "我的简单指南里没有%s的资料。药剂师可以告诉您它的用途。",
            "என் எளிய வழிகாட்டியில் %s பற்றிய தகவல் இல்லை. அது எதற்கு என்று உங்கள் மருந்தாளர் சொல்வார்.",
    };
    private static final String[] YOUR_DOCTOR = {
            "Your doctor may use it for another reason.", "Doktor anda mungkin menggunakannya untuk sebab lain.",
            "医生也可能因其他原因开这种药。", "உங்கள் மருத்துவர் வேறு காரணத்திற்காகவும் இதைக் கொடுத்திருக்கலாம்.",
    };

    private MedicineGuide() {}

    /** The kind of medicine named in this text (generic or brand name), or -1 when it is not in the guide. */
    public static int kindOf(String medicineName) {
        int i = indexIn(medicineName);
        return i < 0 ? -1 : KINDS[i];
    }

    /** Index into NAMES of the first known name inside the text, or -1. */
    private static int indexIn(String text) {
        if (text == null) {
            return -1;
        }
        String lower = text.toLowerCase();
        for (int i = 0; i < NAMES.length; i++) {
            if (Patterns.find(lower, "\\b" + NAMES[i])) {
                return i;
            }
        }
        return -1;
    }

    /** The first medicine name from the guide that appears in a sentence, as it is written in the guide; or null. */
    public static String nameIn(String sentence) {
        int i = indexIn(sentence);
        return i < 0 ? null : NAMES[i];
    }

    /** "Amlodipine is usually used to lower blood pressure. Take it at the same time each day..." */
    public static String explain(String medicineName, int lang) {
        int kind = kindOf(medicineName);
        if (kind < 0) {
            return String.format(NOT_KNOWN[lang], medicineName);
        }
        String name = medicineName.trim();
        if (lang == 2) {
            return name + PURPOSE[kind][lang] + YOUR_DOCTOR[lang] + TIP[kind][lang];
        }
        return name + " " + PURPOSE[kind][lang] + " " + YOUR_DOCTOR[lang] + " " + TIP[kind][lang];
    }

    /**
     * Checks every pair of the person's medicines: two of the same kind (a possible double dose) and well-known
     * pairs that raise bleeding or strain the kidneys. Fills out and returns how many warnings were found.
     */
    public static int check(String[] medicineNames, int count, MedicineWarning[] out) {
        int n = 0;
        for (int a = 0; a < count; a++) {
            for (int b = a + 1; b < count && n < out.length; b++) {
                MedicineWarning w = checkPair(medicineNames[a], medicineNames[b]);
                if (w != null) {
                    out[n++] = w;
                }
            }
        }
        return n;
    }

    private static MedicineWarning checkPair(String first, String second) {
        int ka = kindOf(first);
        int kb = kindOf(second);
        if (ka < 0 || kb < 0) {
            return null;
        }
        if (ka == kb && ka == ANTIPLATELET && indexIn(first) != indexIn(second)) {
            // aspirin with clopidogrel is often planned by a heart doctor; it is still worth a bleeding check
            return new InteractionWarning(first, second, InteractionWarning.BLEEDING);
        }
        if (ka == kb && (ka != DIURETIC || indexIn(first) == indexIn(second))) {
            // two water pills of different kinds are often given on purpose, so only the very same one counts
            return new DuplicateWarning(first, second, ka == PARACETAMOL);
        }
        if (isPair(ka, kb, NSAID, ANTIPLATELET) || isPair(ka, kb, NSAID, ANTICOAGULANT) || isPair(ka, kb, ANTIPLATELET, ANTICOAGULANT)) {
            return new InteractionWarning(first, second, InteractionWarning.BLEEDING);
        }
        if (isPair(ka, kb, NSAID, ACE_ARB) || isPair(ka, kb, NSAID, DIURETIC)) {
            return new InteractionWarning(first, second, InteractionWarning.KIDNEYS);
        }
        return null;
    }

    private static boolean isPair(int a, int b, int x, int y) {
        return (a == x && b == y) || (a == y && b == x);
    }
}
