package careease.translate;

/**
 * Built-in medical term simplifier: 20 common words with general, plain-language meanings in four languages.
 * Meanings are general definitions only - never a diagnosis or advice for a particular person.
 */
public final class Glossary {
    private static final MedicalTerm[] TERMS = {
        new MedicalTerm("Hypertension", new String[] {"high blood pressure", "darah tinggi", "tekanan darah tinggi", "高血压", "உயர் இரத்த அழுத்தம்"},
                "Blood pressure that stays higher than normal. It often has no symptoms, so it is checked regularly.",
                "Tekanan darah yang kekal lebih tinggi daripada biasa. Selalunya tiada tanda, jadi ia perlu diperiksa selalu.",
                "血压长期高于正常水平。通常没有症状，所以需要定期检查。",
                "இரத்த அழுத்தம் வழக்கத்தை விட அதிகமாக இருப்பது. பெரும்பாலும் அறிகுறிகள் இருக்காது, எனவே அடிக்கடி பரிசோதிக்க வேண்டும்."),
        new MedicalTerm("Blood pressure", new String[] {"tekanan darah", "血压", "இரத்த அழுத்தம்"},
                "How hard your blood pushes on the walls of your blood vessels. It is written as two numbers, like 120/80.",
                "Kekuatan darah menolak dinding salur darah. Ia ditulis sebagai dua nombor, contohnya 120/80.",
                "血液对血管壁的压力。用两个数字表示，例如120/80。",
                "இரத்தம் இரத்தக் குழாய்களின் சுவர்களில் அழுத்தும் அளவு. இது 120/80 போன்ற இரண்டு எண்களாக எழுதப்படும்."),
        new MedicalTerm("Diabetes", new String[] {"kencing manis", "糖尿病", "நீரிழிவு", "சர்க்கரை நோய்"},
                "A long-term condition where the body has trouble controlling the sugar level in the blood.",
                "Penyakit jangka panjang di mana badan sukar mengawal paras gula dalam darah.",
                "一种长期疾病，身体难以控制血液中的糖分水平。",
                "இரத்தத்தில் உள்ள சர்க்கரை அளவை உடல் கட்டுப்படுத்த சிரமப்படும் நீண்டகால நிலை."),
        new MedicalTerm("Blood sugar", new String[] {"blood glucose", "glucose", "gula dalam darah", "gula darah", "血糖", "இரத்தச் சர்க்கரை"},
                "The amount of sugar in your blood. Your body uses it for energy.",
                "Jumlah gula dalam darah anda. Badan menggunakannya untuk tenaga.",
                "血液中的糖分含量。身体用它来产生能量。",
                "உங்கள் இரத்தத்தில் உள்ள சர்க்கரையின் அளவு. உடல் அதை ஆற்றலுக்காகப் பயன்படுத்துகிறது."),
        new MedicalTerm("HbA1c", new String[] {"a1c", "hba1c"},
                "A blood test that shows your average blood sugar over the last 2 to 3 months.",
                "Ujian darah yang menunjukkan purata gula dalam darah anda bagi 2 hingga 3 bulan lepas.",
                "一种验血，显示您过去2到3个月的平均血糖。",
                "கடந்த 2 முதல் 3 மாதங்களின் சராசரி இரத்தச் சர்க்கரையைக் காட்டும் இரத்தப் பரிசோதனை."),
        new MedicalTerm("Cholesterol", new String[] {"kolesterol", "胆固醇", "கொலஸ்ட்ரால்"},
                "A fatty substance in the blood. Too much of it can narrow the blood vessels.",
                "Bahan lemak dalam darah. Terlalu banyak boleh menyempitkan salur darah.",
                "血液中的一种脂肪物质。过多会使血管变窄。",
                "இரத்தத்தில் உள்ள ஒரு கொழுப்புப் பொருள். அதிகமானால் இரத்தக் குழாய்கள் குறுகலாம்."),
        new MedicalTerm("Side effect", new String[] {"side effects", "kesan sampingan", "副作用", "பக்க விளைவு"},
                "An unwanted effect of a medicine, such as feeling sleepy or an upset stomach. Tell your doctor or pharmacist about it.",
                "Kesan ubat yang tidak diingini, seperti mengantuk atau sakit perut. Beritahu doktor atau ahli farmasi anda.",
                "药物带来的不想要的反应，例如嗜睡或肠胃不适。请告诉医生或药剂师。",
                "மருந்தின் தேவையற்ற விளைவு, எடுத்துக்காட்டாகத் தூக்கம் அல்லது வயிற்றுக் கோளாறு. உங்கள் மருத்துவர் அல்லது மருந்தாளரிடம் சொல்லுங்கள்."),
        new MedicalTerm("Allergy", new String[] {"allergic", "allergies", "alah", "alahan", "过敏", "ஒவ்வாமை"},
                "When your body reacts badly to something, like a medicine or food. Signs can be a rash, swelling or trouble breathing.",
                "Apabila badan bertindak balas buruk terhadap sesuatu, seperti ubat atau makanan. Tandanya ruam, bengkak atau sukar bernafas.",
                "身体对某些东西（如药物或食物）产生不良反应。可能出现皮疹、肿胀或呼吸困难。",
                "மருந்து அல்லது உணவு போன்றவற்றுக்கு உடல் மோசமாக எதிர்வினையாற்றுவது. தடிப்பு, வீக்கம் அல்லது மூச்சுத் திணறல் ஏற்படலாம்."),
        new MedicalTerm("Antibiotic", new String[] {"antibiotics", "antibiotik", "抗生素", "ஆன்டிபயாடிக்"},
                "A medicine that fights infections caused by bacteria. It does not work on colds or flu, which are caused by viruses.",
                "Ubat yang melawan jangkitan bakteria. Ia tidak berkesan untuk selsema atau flu yang disebabkan oleh virus.",
                "对抗细菌感染的药物。对由病毒引起的感冒或流感无效。",
                "பாக்டீரியா தொற்றுகளை எதிர்க்கும் மருந்து. வைரஸால் ஏற்படும் சளி அல்லது காய்ச்சலுக்கு இது வேலை செய்யாது."),
        new MedicalTerm("Inflammation", new String[] {"inflamed", "radang", "keradangan", "发炎", "炎症", "அழற்சி"},
                "Redness, swelling, heat or pain where the body is reacting to an injury or infection.",
                "Kemerahan, bengkak, panas atau sakit di tempat badan bertindak balas terhadap kecederaan atau jangkitan.",
                "身体对受伤或感染作出反应时出现的红、肿、热或痛。",
                "காயம் அல்லது தொற்றுக்கு உடல் எதிர்வினையாற்றும் இடத்தில் சிவப்பு, வீக்கம், சூடு அல்லது வலி."),
        new MedicalTerm("Fasting", new String[] {"fast", "puasa", "berpuasa", "空腹", "禁食", "உண்ணாவிரதம்"},
                "Not eating for a number of hours, often before a blood test. Follow the exact instructions you were given.",
                "Tidak makan selama beberapa jam, selalunya sebelum ujian darah. Ikut arahan yang diberi dengan tepat.",
                "在一段时间内不进食，通常在验血之前。请严格按照给您的指示去做。",
                "சில மணி நேரம் சாப்பிடாமல் இருப்பது, பொதுவாக இரத்தப் பரிசோதனைக்கு முன். உங்களுக்குக் கொடுத்த வழிமுறைகளைச் சரியாகப் பின்பற்றுங்கள்."),
        new MedicalTerm("Follow-up", new String[] {"follow up", "followup", "susulan", "复诊", "மறுபரிசோதனை"},
                "Another visit so the doctor can check how you are doing.",
                "Lawatan seterusnya supaya doktor boleh memeriksa keadaan anda.",
                "再次就诊，让医生了解您的情况。",
                "நீங்கள் எப்படி இருக்கிறீர்கள் என்பதை மருத்துவர் பார்க்க மீண்டும் வருவது."),
        new MedicalTerm("Physiotherapy", new String[] {"physio", "fisioterapi", "物理治疗", "இயன்முறை மருத்துவம்"},
                "Exercises and treatment that help your body move better and recover after an injury or illness.",
                "Senaman dan rawatan untuk membantu badan bergerak dengan lebih baik dan pulih selepas kecederaan atau sakit.",
                "帮助身体更好地活动、在受伤或生病后康复的运动和治疗。",
                "காயம் அல்லது நோய்க்குப் பிறகு உடல் நன்றாக அசையவும் குணமடையவும் உதவும் பயிற்சிகளும் சிகிச்சையும்."),
        new MedicalTerm("ECG", new String[] {"electrocardiogram", "ekg", "心电图", "இசிஜி"},
                "A quick, painless test that records your heart's electrical signals using small stickers on your chest.",
                "Ujian cepat dan tidak sakit yang merekod isyarat elektrik jantung menggunakan pelekat kecil di dada.",
                "一种快速、无痛的检查，用贴在胸口的小贴片记录心脏的电信号。",
                "மார்பில் ஒட்டும் சிறிய ஸ்டிக்கர்கள் மூலம் இதயத்தின் மின் சமிக்ஞைகளைப் பதிவு செய்யும் வலியற்ற விரைவான பரிசோதனை."),
        new MedicalTerm("X-ray", new String[] {"x ray", "xray", "sinar-x", "x光", "எக்ஸ்ரே"},
                "A picture of the inside of your body, such as your bones or lungs.",
                "Gambar bahagian dalam badan anda, seperti tulang atau paru-paru.",
                "拍摄身体内部（如骨骼或肺部）的图像。",
                "எலும்புகள் அல்லது நுரையீரல் போன்ற உடலின் உட்புறப் படம்."),
        new MedicalTerm("Insulin", new String[] {"胰岛素", "இன்சுலின்"},
                "A hormone that moves sugar from the blood into the body's cells. Some people with diabetes inject it.",
                "Hormon yang memindahkan gula dari darah ke dalam sel badan. Sesetengah pesakit kencing manis menyuntiknya.",
                "一种把血液中的糖送进身体细胞的激素。有些糖尿病患者需要注射。",
                "இரத்தத்தில் உள்ள சர்க்கரையை உடல் செல்களுக்குள் கொண்டு செல்லும் ஹார்மோன். சில நீரிழிவு நோயாளிகள் இதை ஊசியாகப் போடுவார்கள்."),
        new MedicalTerm("Kidney function", new String[] {"renal function", "fungsi buah pinggang", "肾功能", "சிறுநீரக செயல்பாடு"},
                "How well your kidneys clean waste from your blood. It is checked with a blood or urine test.",
                "Sejauh mana buah pinggang membersihkan bahan buangan daripada darah. Ia diperiksa dengan ujian darah atau air kencing.",
                "肾脏清除血液中废物的能力。通过验血或验尿来检查。",
                "சிறுநீரகங்கள் இரத்தத்திலிருந்து கழிவுகளை எவ்வளவு நன்றாகச் சுத்தம் செய்கின்றன என்பது. இரத்த அல்லது சிறுநீர்ப் பரிசோதனையால் அறியலாம்."),
        new MedicalTerm("Dose", new String[] {"dosage", "dos", "剂量", "மருந்தளவு"},
                "How much of a medicine to take at one time. Always take the dose written on your prescription.",
                "Jumlah ubat yang diambil pada satu masa. Sentiasa ambil dos yang tertulis pada preskripsi anda.",
                "每次服用药物的量。请始终按照处方上写的剂量服用。",
                "ஒரு முறை எடுக்க வேண்டிய மருந்தின் அளவு. எப்போதும் மருந்துச்சீட்டில் எழுதியுள்ள அளவையே எடுக்கவும்."),
        new MedicalTerm("Chronic", new String[] {"kronik", "慢性", "நாள்பட்ட"},
                "Long-lasting. A chronic illness usually needs care for months or years.",
                "Berpanjangan. Penyakit kronik biasanya memerlukan rawatan selama berbulan-bulan atau bertahun-tahun.",
                "长期的。慢性病通常需要几个月或几年的护理。",
                "நீண்டகாலம் நீடிப்பது. நாள்பட்ட நோய்க்குப் பொதுவாகப் பல மாதங்கள் அல்லது ஆண்டுகள் கவனிப்பு தேவை."),
        new MedicalTerm("Referral", new String[] {"refer", "rujukan", "转诊", "பரிந்துரை"},
                "A letter from your doctor that sends you to another doctor, specialist or clinic.",
                "Surat daripada doktor anda untuk berjumpa doktor, pakar atau klinik lain.",
                "医生开的转介信，让您去看另一位医生、专科或诊所。",
                "உங்களை வேறு மருத்துவர், நிபுணர் அல்லது மருத்துவமனைக்கு அனுப்பும் உங்கள் மருத்துவரின் கடிதம்."),
    };

    private Glossary() {
    }

    public static int size() {
        return TERMS.length;
    }

    public static MedicalTerm get(int i) {
        return TERMS[i];
    }

    /** Every glossary term found in the text, in glossary order. Returns how many were written into out. */
    public static int find(String text, MedicalTerm[] out) {
        String lower = text == null ? "" : text.toLowerCase();
        int n = 0;
        for (int i = 0; i < TERMS.length && n < out.length; i++) {
            if (TERMS[i].foundIn(lower)) {
                out[n++] = TERMS[i];
            }
        }
        return n;
    }
}
