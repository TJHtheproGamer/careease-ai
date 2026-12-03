package careease.report;

/**
 * The laboratory tests CareEase can explain, in a plain array. Order matters where names overlap:
 * HbA1c before haemoglobin, LDL/HDL before total cholesterol, fasting glucose before glucose.
 */
public final class LabGlossary {
    private static final LabTest[] ALL = {
        new LabTest("HBA1C", "hba1c|hb a1c|\\ba1c\\b|glycated|glycosylated",
            new String[] {"HbA1c (average blood sugar)", "HbA1c (purata gula darah)", "糖化血红蛋白 HbA1c（平均血糖）", "HbA1c (சராசரி இரத்தச் சர்க்கரை)"},
            new String[] {"Shows your average blood sugar over the last 2 to 3 months. Doctors use it to check and follow diabetes.",
                "Menunjukkan purata gula dalam darah anda bagi 2 hingga 3 bulan lepas. Doktor menggunakannya untuk memeriksa dan memantau diabetes.",
                "反映过去 2 到 3 个月的平均血糖。医生用它来检查和跟进糖尿病。",
                "கடந்த 2 முதல் 3 மாதங்களின் சராசரி இரத்தச் சர்க்கரையைக் காட்டுகிறது. நீரிழிவைச் சோதிக்கவும் கண்காணிக்கவும் மருத்துவர்கள் இதைப் பயன்படுத்துகிறார்கள்."}),
        new LabTest("HB", "haemoglobin|hemoglobin|\\bhb\\b|\\bhgb\\b",
            new String[] {"Haemoglobin", "Hemoglobin", "血红蛋白", "ஹீமோகுளோபின்"},
            new String[] {"Haemoglobin is a protein in your red blood cells that carries oxygen around your body.",
                "Hemoglobin ialah protein dalam sel darah merah yang membawa oksigen ke seluruh badan.",
                "血红蛋白是红细胞里的一种蛋白质，负责把氧气运送到全身。",
                "ஹீமோகுளோபின் என்பது இரத்த சிவப்பணுக்களில் உள்ள ஒரு புரதம்; அது உடல் முழுவதும் ஆக்ஸிஜனைக் கொண்டு செல்கிறது."}),
        new LabTest("WBC", "white (blood )?cell|white cell count|\\bwbc\\b|leu[ck]ocyte|\\btwc\\b",
            new String[] {"White blood cells", "Sel darah putih", "白细胞", "இரத்த வெள்ளையணுக்கள்"},
            new String[] {"White blood cells are part of your immune system and help your body fight infections.",
                "Sel darah putih ialah sebahagian daripada sistem imun dan membantu badan melawan jangkitan.",
                "白细胞是免疫系统的一部分，帮助身体对抗感染。",
                "வெள்ளையணுக்கள் நோய் எதிர்ப்பு அமைப்பின் ஒரு பகுதி; அவை உடல் தொற்றுகளை எதிர்க்க உதவுகின்றன."}),
        new LabTest("PLT", "platelet|\\bplt\\b",
            new String[] {"Platelets", "Platelet", "血小板", "தட்டணுக்கள்"},
            new String[] {"Platelets are tiny blood cells that help your blood clot and stop bleeding.",
                "Platelet ialah sel darah kecil yang membantu darah membeku dan menghentikan pendarahan.",
                "血小板是很小的血细胞，帮助血液凝固、止血。",
                "தட்டணுக்கள் இரத்தம் உறைந்து இரத்தப்போக்கு நிற்க உதவும் சிறிய இரத்த அணுக்கள்."}),
        new LabTest("RBC", "red (blood )?cell|\\brbc\\b|erythrocyte",
            new String[] {"Red blood cells", "Sel darah merah", "红细胞", "இரத்த சிவப்பணுக்கள்"},
            new String[] {"Red blood cells carry oxygen from your lungs to the rest of your body. This counts how many you have.",
                "Sel darah merah membawa oksigen dari paru-paru ke seluruh badan. Ujian ini mengira bilangannya.",
                "红细胞把氧气从肺部运到全身。这项检查计算红细胞的数量。",
                "சிவப்பணுக்கள் நுரையீரலிலிருந்து உடல் முழுவதும் ஆக்ஸிஜனைக் கொண்டு செல்கின்றன. இது அவற்றின் எண்ணிக்கையை அளவிடுகிறது."}),
        new LabTest("HCT", "haematocrit|hematocrit|\\bhct\\b|\\bpcv\\b",
            new String[] {"Haematocrit", "Hematokrit", "红细胞压积", "ஹீமாடோக்ரிட்"},
            new String[] {"The share of your blood that is made up of red blood cells.",
                "Bahagian darah anda yang terdiri daripada sel darah merah.",
                "血液中红细胞所占的比例。",
                "உங்கள் இரத்தத்தில் சிவப்பணுக்கள் எவ்வளவு பங்கு உள்ளன என்பது."}),
        new LabTest("MCV", "\\bmcv\\b|mean (corpuscular|cell) volume",
            new String[] {"MCV (red cell size)", "MCV (saiz sel darah merah)", "平均红细胞体积 MCV", "MCV (சிவப்பணு அளவு)"},
            new String[] {"The average size of your red blood cells.", "Purata saiz sel darah merah anda.", "红细胞的平均大小。",
                "உங்கள் சிவப்பணுக்களின் சராசரி அளவு."}),
        new LabTest("GLU", "glucose|blood sugar|\\bfbs\\b|\\bfbg\\b|\\brbs\\b",
            new String[] {"Blood glucose (sugar)", "Glukosa darah (gula)", "血糖", "இரத்த குளுக்கோஸ் (சர்க்கரை)"},
            new String[] {"The amount of sugar in your blood when the sample was taken. \"Fasting\" means you had not eaten for several hours.",
                "Jumlah gula dalam darah semasa sampel diambil. \"Berpuasa\" bermaksud anda tidak makan selama beberapa jam.",
                "抽血时血液中的糖分。“空腹”表示抽血前几个小时没有进食。",
                "மாதிரி எடுத்தபோது இரத்தத்தில் இருந்த சர்க்கரையின் அளவு. \"வெறும் வயிற்றில்\" என்றால் பல மணி நேரம் சாப்பிடாமல் இருந்தீர்கள்."}),
        new LabTest("LDL", "\\bldl\\b",
            new String[] {"LDL cholesterol", "Kolesterol LDL", "低密度脂蛋白胆固醇 LDL", "LDL கொலஸ்ட்ரால்"},
            new String[] {"LDL is often called \"bad\" cholesterol because it can build up in the walls of blood vessels.",
                "LDL sering dipanggil kolesterol \"jahat\" kerana ia boleh berkumpul pada dinding salur darah.",
                "LDL 常被称为“坏”胆固醇，因为它可能堆积在血管壁上。",
                "இரத்தக் குழாய்ச் சுவர்களில் படியக்கூடும் என்பதால் LDL பெரும்பாலும் \"கெட்ட\" கொலஸ்ட்ரால் எனப்படுகிறது."}),
        new LabTest("HDL", "\\bhdl\\b",
            new String[] {"HDL cholesterol", "Kolesterol HDL", "高密度脂蛋白胆固醇 HDL", "HDL கொலஸ்ட்ரால்"},
            new String[] {"HDL is often called \"good\" cholesterol because it helps carry cholesterol away from blood vessels.",
                "HDL sering dipanggil kolesterol \"baik\" kerana ia membantu membawa kolesterol keluar dari salur darah.",
                "HDL 常被称为“好”胆固醇，因为它帮助把胆固醇从血管带走。",
                "இரத்தக் குழாய்களிலிருந்து கொலஸ்ட்ராலை அகற்ற உதவுவதால் HDL பெரும்பாலும் \"நல்ல\" கொலஸ்ட்ரால் எனப்படுகிறது."}),
        new LabTest("TG", "triglyceride|\\btg\\b",
            new String[] {"Triglycerides", "Trigliserida", "甘油三酯", "ட்ரைகிளிசரைடுகள்"},
            new String[] {"A type of fat in your blood. It is often checked together with cholesterol.",
                "Sejenis lemak dalam darah. Ia selalu diperiksa bersama kolesterol.",
                "血液中的一种脂肪，通常和胆固醇一起检查。",
                "இரத்தத்தில் உள்ள ஒரு வகைக் கொழுப்பு. பொதுவாக கொலஸ்ட்ராலுடன் சேர்த்துச் சோதிக்கப்படுகிறது."}),
        new LabTest("CHOL", "cholesterol",
            new String[] {"Total cholesterol", "Jumlah kolesterol", "总胆固醇", "மொத்த கொலஸ்ட்ரால்"},
            new String[] {"The total amount of cholesterol, a fatty substance, in your blood. Doctors use it with LDL and HDL to look at heart health.",
                "Jumlah keseluruhan kolesterol, sejenis bahan berlemak, dalam darah. Doktor menggunakannya bersama LDL dan HDL untuk melihat kesihatan jantung.",
                "血液中胆固醇（一种脂类物质）的总量。医生会结合 LDL 和 HDL 来了解心脏健康。",
                "இரத்தத்தில் உள்ள கொலஸ்ட்ரால் (ஒரு கொழுப்புப் பொருள்) மொத்த அளவு. இதய நலனைப் பார்க்க LDL, HDL உடன் மருத்துவர்கள் இதைப் பயன்படுத்துகிறார்கள்."}),
        new LabTest("EGFR", "egfr|\\bgfr\\b",
            new String[] {"eGFR (kidney filtering)", "eGFR (penapisan buah pinggang)", "估算肾小球滤过率 eGFR", "eGFR (சிறுநீரக வடிகட்டல்)"},
            new String[] {"An estimate of how well your kidneys filter waste from your blood, worked out from creatinine.",
                "Anggaran sejauh mana buah pinggang menapis bahan buangan daripada darah, dikira daripada kreatinin.",
                "根据肌酐估算肾脏过滤血液中废物的能力。",
                "கிரியேட்டினினில் இருந்து கணக்கிடப்படும், சிறுநீரகங்கள் இரத்தத்திலிருந்து கழிவுகளை எவ்வளவு நன்றாக வடிகட்டுகின்றன என்பதன் மதிப்பீடு."}),
        new LabTest("CREA", "creatinine|\\bcreat\\b|\\bcr\\b",
            new String[] {"Creatinine", "Kreatinin", "肌酐", "கிரியேட்டினின்"},
            new String[] {"A waste product from your muscles that your kidneys remove. Doctors use it to check how your kidneys are working.",
                "Bahan buangan daripada otot yang dibuang oleh buah pinggang. Doktor menggunakannya untuk memeriksa fungsi buah pinggang.",
                "肌肉产生、由肾脏排出的废物。医生用它来了解肾脏的工作情况。",
                "தசைகளிலிருந்து வரும், சிறுநீரகங்கள் வெளியேற்றும் ஒரு கழிவுப் பொருள். சிறுநீரகங்கள் எப்படி வேலை செய்கின்றன என்று பார்க்க இது உதவுகிறது."}),
        new LabTest("UREA", "\\burea\\b|\\bbun\\b",
            new String[] {"Urea", "Urea", "尿素", "யூரியா"},
            new String[] {"A waste product from breaking down protein, removed by the kidneys.",
                "Bahan buangan daripada pemecahan protein, yang dibuang oleh buah pinggang.",
                "蛋白质分解后产生的废物，由肾脏排出。",
                "புரதம் உடைவதால் வரும், சிறுநீரகங்கள் வெளியேற்றும் ஒரு கழிவுப் பொருள்."}),
        new LabTest("NA", "sodium|\\bna\\b",
            new String[] {"Sodium", "Natrium", "钠", "சோடியம்"},
            new String[] {"A salt (electrolyte) that helps control the water balance in your body and how your nerves work.",
                "Garam (elektrolit) yang membantu mengawal keseimbangan air dalam badan dan fungsi saraf.",
                "一种盐分（电解质），帮助维持体内水分平衡和神经功能。",
                "உடலின் நீர்ச் சமநிலையையும் நரம்புகள் செயல்படுவதையும் கட்டுப்படுத்த உதவும் ஒரு உப்பு (மின்பகுபொருள்)."}),
        new LabTest("K", "potassium|\\bk\\b",
            new String[] {"Potassium", "Kalium", "钾", "பொட்டாசியம்"},
            new String[] {"A salt (electrolyte) that your muscles and heart need to work properly.",
                "Garam (elektrolit) yang diperlukan oleh otot dan jantung untuk berfungsi dengan baik.",
                "一种盐分（电解质），肌肉和心脏正常工作需要它。",
                "தசைகளும் இதயமும் சரியாக இயங்கத் தேவையான ஒரு உப்பு (மின்பகுபொருள்)."}),
        new LabTest("ALT", "\\balt\\b|\\bsgpt\\b|alanine",
            new String[] {"ALT (liver enzyme)", "ALT (enzim hati)", "谷丙转氨酶 ALT（肝酶）", "ALT (கல்லீரல் நொதி)"},
            new String[] {"An enzyme found mainly in the liver. Doctors use it to look at liver health.",
                "Enzim yang kebanyakannya terdapat dalam hati. Doktor menggunakannya untuk melihat kesihatan hati.",
                "主要存在于肝脏的一种酶。医生用它来了解肝脏健康。",
                "முக்கியமாகக் கல்லீரலில் காணப்படும் ஒரு நொதி. கல்லீரல் நலனைப் பார்க்க மருத்துவர்கள் இதைப் பயன்படுத்துகிறார்கள்."}),
        new LabTest("AST", "\\bast\\b|\\bsgot\\b|aspartate",
            new String[] {"AST (liver enzyme)", "AST (enzim hati)", "谷草转氨酶 AST（肝酶）", "AST (கல்லீரல் நொதி)"},
            new String[] {"An enzyme found in the liver and muscles. It is usually read together with ALT.",
                "Enzim yang terdapat dalam hati dan otot. Ia biasanya dibaca bersama ALT.",
                "存在于肝脏和肌肉中的一种酶，通常和 ALT 一起看。",
                "கல்லீரலிலும் தசைகளிலும் காணப்படும் ஒரு நொதி. பொதுவாக ALT உடன் சேர்த்துப் பார்க்கப்படுகிறது."}),
        new LabTest("TSH", "\\btsh\\b|thyroid stimulating",
            new String[] {"TSH (thyroid)", "TSH (tiroid)", "促甲状腺激素 TSH", "TSH (தைராய்டு)"},
            new String[] {"A hormone that tells your thyroid gland how much thyroid hormone to make.",
                "Hormon yang memberitahu kelenjar tiroid berapa banyak hormon tiroid perlu dihasilkan.",
                "一种激素，告诉甲状腺要产生多少甲状腺激素。",
                "தைராய்டு சுரப்பி எவ்வளவு ஹார்மோன் உருவாக்க வேண்டும் என்று சொல்லும் ஒரு ஹார்மோன்."}),
        new LabTest("URIC", "uric acid|\\burate\\b",
            new String[] {"Uric acid", "Asid urik", "尿酸", "யூரிக் அமிலம்"},
            new String[] {"A waste product that your kidneys remove. It is often checked when people have joint pain such as gout.",
                "Bahan buangan yang dibuang oleh buah pinggang. Ia sering diperiksa apabila seseorang sakit sendi seperti gout.",
                "由肾脏排出的一种废物，关节痛（例如痛风）时常会检查。",
                "சிறுநீரகங்கள் வெளியேற்றும் ஒரு கழிவுப் பொருள். கீல்வாதம் போன்ற மூட்டு வலி இருக்கும்போது அடிக்கடி சோதிக்கப்படுகிறது."}),
        new LabTest("VITD", "vitamin d|25-?oh|\\bvit d\\b",
            new String[] {"Vitamin D", "Vitamin D", "维生素 D", "வைட்டமின் D"},
            new String[] {"A vitamin your body needs for strong bones. Your skin makes it in sunlight.",
                "Vitamin yang diperlukan badan untuk tulang yang kuat. Kulit menghasilkannya apabila terkena cahaya matahari.",
                "身体保持骨骼强健所需的维生素，皮肤晒太阳时会产生。",
                "வலுவான எலும்புகளுக்கு உடலுக்குத் தேவையான ஒரு வைட்டமின். சூரிய ஒளியில் தோல் இதை உருவாக்குகிறது."}),
    };

    private LabGlossary() {
    }

    public static int size() {
        return ALL.length;
    }

    public static LabTest get(int i) {
        return ALL[i];
    }

    /** The test this name refers to, or null when CareEase does not know it. */
    public static LabTest find(String name) {
        String lower = name.toLowerCase();
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].matches(lower)) {
                return ALL[i];
            }
        }
        return null;
    }
}
