package careease.rx;

import careease.model.Lang;

/**
 * Fixed, reviewed phrases used to write simple instructions in English, Malay, Chinese and Tamil.
 * Using templates (not free AI text) means the simple version can never contain a dose that was not
 * on the prescription. Arrays are indexed by {@link Lang} numbers.
 */
public final class PhraseBook {
    private PhraseBook() {
    }

    // ---- units (index = Dose unit constant)
    public static final int TABLET = 0, CAPSULE = 1, ML = 2, PUFF = 3, DROP = 4, SACHET = 5, UNIT = 6;
    public static final String[] UNIT_KEYS = {"tablet", "capsule", "ml", "puff", "drop", "sachet", "unit"};
    private static final String[][] UNIT_NAMES = {
            {"tablet", "capsule", "ml", "puff", "drop", "sachet", "unit"},
            {"biji tablet", "biji kapsul", "ml", "sedutan", "titis", "paket", "unit"},
            {"片", "粒", "毫升", "喷", "滴", "包", "单位"},
            {"மாத்திரை", "கேப்சூல்", "மி.லி.", "முறை உள்ளிழுப்பு", "சொட்டு", "பொட்டலம்", "அலகு"},
    };

    // ---- meals (0 breakfast, 1 lunch, 2 dinner)
    private static final String[][] MEAL = {
            {"breakfast", "lunch", "dinner"},
            {"sarapan", "makan tengah hari", "makan malam"},
            {"早餐", "午餐", "晚餐"},
            {"காலை உணவு", "மதிய உணவு", "இரவு உணவு"},
    };

    // ---- times of day (index = Slot.MORNING ... Slot.ONCE)
    private static final String[][] TIME = {
            {"in the morning", "at noon", "in the afternoon", "in the evening", "at night", "at bedtime", "once a day"},
            {"pada waktu pagi", "pada tengah hari", "pada waktu petang", "pada waktu senja", "pada waktu malam", "sebelum tidur", "sekali sehari"},
            {"早上", "中午", "下午", "傍晚", "晚上", "睡前", "每天一次"},
            {"காலையில்", "மதியம்", "பிற்பகலில்", "மாலையில்", "இரவில்", "தூங்கும் முன்", "தினமும் ஒரு முறை"},
    };

    // ---- problems found on a line (index = Flag constant)
    public static final int FLAG_UNREADABLE = 0, FLAG_NO_FREQUENCY = 1, FLAG_NO_DOSE = 2, FLAG_NO_MAX = 3;
    public static final String[] FLAG_KEYS = {"UNREADABLE", "NO_FREQUENCY", "NO_DOSE", "NO_MAX"};
    private static final String[][] FLAG = {
            {"Part of this text could not be read.", "How often to take it is not clear.",
                    "The amount per dose is not written.", "The maximum amount per day is not written."},
            {"Sebahagian teks tidak dapat dibaca.", "Kekerapan pengambilan tidak jelas.",
                    "Jumlah setiap dos tidak dinyatakan.", "Had maksimum sehari tidak dinyatakan."},
            {"部分文字无法辨认。", "服用次数不清楚。", "每次剂量没有写明。", "每天最多可服用量没有写明。"},
            {"இந்த உரையின் ஒரு பகுதியைப் படிக்க முடியவில்லை.", "எத்தனை முறை எடுக்க வேண்டும் என்பது தெளிவாக இல்லை.",
                    "ஒவ்வொரு முறையும் எடுக்க வேண்டிய அளவு குறிப்பிடப்படவில்லை.", "ஒரு நாளுக்கான அதிகபட்ச அளவு குறிப்பிடப்படவில்லை."},
    };

    private static final String[] LABEL_DOSE = {"the amount on your label", "jumlah seperti pada label", "标签上写的剂量", "லேபிளில் உள்ள அளவு"};
    private static final String[] AS_NEEDED = {"Take %s only when you need it.", "Ambil %s hanya apabila perlu.", "需要时才服用%s。", "தேவைப்படும்போது மட்டும் %s எடுத்துக்கொள்ளுங்கள்."};
    private static final String[] DURATION = {" Keep doing this for %d days.", " Teruskan selama %d hari.", "连续服用%d天。", " இதை %d நாட்களுக்குத் தொடருங்கள்."};
    private static final String[] EMPTY_STOMACH = {" Take it on an empty stomach.", " Ambil semasa perut kosong.", "请空腹服用。", " வெறும் வயிற்றில் எடுத்துக்கொள்ளுங்கள்."};
    private static final String[] CONFIRM = {
            "Please check anything marked unclear with your pharmacist or doctor before taking it.",
            "Sila sahkan apa-apa yang tidak jelas dengan ahli farmasi atau doktor anda sebelum mengambilnya.",
            "标记为不清楚的内容，请在服药前向药剂师或医生确认。",
            "தெளிவில்லாதவற்றை எடுப்பதற்கு முன் உங்கள் மருந்தாளர் அல்லது மருத்துவரிடம் உறுதிப்படுத்துங்கள்."};

    public static String unit(int lang, int unit, boolean plural) {
        String u = UNIT_NAMES[lang][unit];
        if (lang == Lang.EN && plural && unit != ML) {
            u = u + "s";
        }
        return u;
    }

    /** "1 tablet", "half a tablet", "1片", ... or "the amount on your label" when no dose was written. */
    public static String dose(int lang, String amount, int unit) {
        if (amount == null || unit < 0) {
            return LABEL_DOSE[lang];
        }
        if (lang == Lang.EN && amount.equals("½")) {
            return "half a " + unit(lang, unit, false);
        }
        boolean plural = !(amount.equals("1") || amount.equals("½"));
        if (lang == Lang.ZH) {
            return amount + unit(lang, unit, false);
        }
        return amount + " " + unit(lang, unit, plural);
    }

    /** Words for one moment in the day, e.g. "after breakfast" or "早餐后". */
    public static String slot(int lang, int slot, MealTiming meal) {
        if (Slot.isMeal(slot)) {
            String m = MEAL[lang][slot - Slot.BREAKFAST];
            if (meal == MealTiming.NONE) {
                meal = MealTiming.WITH;
            }
            switch (lang) {
                case Lang.MS: return (meal == MealTiming.AFTER ? "selepas " : meal == MealTiming.BEFORE ? "sebelum " : "semasa ") + m;
                case Lang.ZH: return m + (meal == MealTiming.AFTER ? "后" : meal == MealTiming.BEFORE ? "前" : "时");
                case Lang.TA: return m + (meal == MealTiming.AFTER ? "க்குப் பிறகு" : meal == MealTiming.BEFORE ? "க்கு முன்" : "டன்");
                default: return (meal == MealTiming.AFTER ? "after " : meal == MealTiming.BEFORE ? "before " : "with ") + m;
            }
        }
        return TIME[lang][slot];
    }

    /** Joins "dose at moment" parts into one sentence in the right word order for each language. */
    public static String takeSentence(int lang, String dose, String[] moments, int count) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < count; i++) {
            if (i > 0) {
                boolean last = i == count - 1;
                switch (lang) {
                    case Lang.MS: sb.append(last ? " dan " : ", "); break;
                    case Lang.ZH: sb.append("，"); break;
                    case Lang.TA: sb.append(last ? " மற்றும் " : ", "); break;
                    default: sb.append(last ? " and " : ", ");
                }
            }
            if (lang == Lang.ZH) {
                sb.append(moments[i]).append("服用").append(dose);
            } else if (lang == Lang.TA) {
                sb.append(moments[i]).append(' ').append(dose);
            } else {
                sb.append(dose).append(' ').append(moments[i]);
            }
        }
        switch (lang) {
            case Lang.MS: return "Ambil " + sb + ".";
            case Lang.ZH: return sb + "。";
            case Lang.TA: return sb + " எடுத்துக்கொள்ளுங்கள்.";
            default: return "Take " + sb + ".";
        }
    }

    public static String asNeeded(int lang, String dose) {
        return String.format(AS_NEEDED[lang], dose);
    }

    public static String duration(int lang, int days) {
        return String.format(DURATION[lang], days);
    }

    public static String emptyStomach(int lang) {
        return EMPTY_STOMACH[lang];
    }

    public static String flag(int lang, int flag) {
        return FLAG[lang][flag];
    }

    public static String confirm(int lang) {
        return CONFIRM[lang];
    }
}
