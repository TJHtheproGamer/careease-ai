package careease.food;

/**
 * Every praise and tip the meal check can give, most important first. They follow the Malaysian Healthy Plate
 * ("Suku-Suku Separuh") and the usual advice to eat less fried, salty and sweet food. Not medical advice.
 */
public final class MealNotes {
    private static final MealNote[] ALL = {
        // praise
        new HalfVeg(), new NotFried(), new Water(), new WholeGrain(), new HasFruit(),
        // tips, most helpful first
        new AddVeg(), new LessFried(), new LessSugar(), new LessRice(), new AddProtein(), new LessSalt(), new AddFruit(), new TryWholeGrain(),
    };

    private MealNotes() {
    }

    public static int size() {
        return ALL.length;
    }

    public static MealNote get(int i) {
        return ALL[i];
    }

    // ---------------------------------------------------------------- praise

    static class HalfVeg extends MealNote {
        public String key() { return "HALF_VEG"; }
        public String picture() { return "🥦"; }
        public boolean isGood() { return true; }
        public boolean appliesTo(MealCheck m) { return m.vegFruitShare() >= 0.4; }
        public String text(int lang) {
            return new String[] {"Lots of vegetables - great!", "Banyak sayur - bagus!", "蔬菜很多，很好！", "நிறைய காய்கறி - அருமை!"}[lang];
        }
    }

    static class NotFried extends MealNote {
        public String key() { return "NOT_FRIED"; }
        public String picture() { return "♨️"; }
        public boolean isGood() { return true; }
        public boolean appliesTo(MealCheck m) { return m.plateCount() > 0 && m.friedCount() == 0; }
        public String text(int lang) {
            return new String[] {"Nothing fried - well done!", "Tiada makanan goreng - syabas!", "没有油炸食物，做得好！", "வறுத்தது இல்லை - நன்று!"}[lang];
        }
    }

    static class Water extends MealNote {
        public String key() { return "WATER"; }
        public String picture() { return "💧"; }
        public boolean isGood() { return true; }
        public boolean appliesTo(MealCheck m) { return m.has("WATER") && m.sugaryCount() == 0; }
        public String text(int lang) {
            return new String[] {"Plain water - the best drink!", "Air kosong - minuman terbaik!", "白开水是最好的饮料！", "தண்ணீர் - சிறந்த பானம்!"}[lang];
        }
    }

    static class WholeGrain extends MealNote {
        public String key() { return "WHOLE_GRAIN"; }
        public String picture() { return "🌾"; }
        public boolean isGood() { return true; }
        public boolean appliesTo(MealCheck m) { return m.wholeGrainCount() > 0; }
        public String text(int lang) {
            return new String[] {"Whole grains - good for you!", "Bijirin penuh - baik untuk anda!", "全谷物，对身体好！", "முழு தானியம் - நல்லது!"}[lang];
        }
    }

    static class HasFruit extends MealNote {
        public String key() { return "FRUIT"; }
        public String picture() { return "🍎"; }
        public boolean isGood() { return true; }
        public boolean appliesTo(MealCheck m) { return m.partCount("FRUIT") > 0; }
        public String text(int lang) {
            return new String[] {"Fruit too - lovely!", "Ada buah - bagus!", "还有水果，很棒！", "பழமும் உண்டு - அருமை!"}[lang];
        }
    }

    // ---------------------------------------------------------------- tips for next time

    static class AddVeg extends MealNote {
        public String key() { return "ADD_VEG"; }
        public String picture() { return "🥬"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.plateCount() > 0 && m.vegFruitShare() < 0.4; }
        public String text(int lang) {
            return new String[] {"Fill half the plate with vegetables.", "Isi separuh pinggan dengan sayur.", "盘子的一半放蔬菜。", "தட்டில் பாதி காய்கறி வையுங்கள்."}[lang];
        }
    }

    static class LessFried extends MealNote {
        public String key() { return "LESS_FRIED"; }
        public String picture() { return "🍳"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.friedCount() > 0; }
        public String text(int lang) {
            return new String[] {"Choose steamed, boiled or grilled, not fried.", "Pilih kukus, rebus atau bakar, bukan goreng.",
                "选蒸、煮或烤的，不要油炸。", "வறுக்காமல் ஆவியில், வேகவைத்து அல்லது சுட்டு சாப்பிடுங்கள்."}[lang];
        }
    }

    static class LessSugar extends MealNote {
        public String key() { return "LESS_SUGAR"; }
        public String picture() { return "🧋"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.sugaryCount() > 0; }
        public String text(int lang) {
            return new String[] {"Drink plain water, or ask for less sugar.", "Minum air kosong, atau minta kurang manis.",
                "喝白开水，或者要少糖。", "தண்ணீர் குடியுங்கள், அல்லது சர்க்கரை குறைவாகக் கேளுங்கள்."}[lang];
        }
    }

    static class LessRice extends MealNote {
        public String key() { return "LESS_RICE"; }
        public String picture() { return "🍚"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.grainShare() > 0.4; }
        public String text(int lang) {
            return new String[] {"A smaller scoop of rice or noodles.", "Kurangkan nasi atau mi.", "饭或面少一点。", "சாதம் அல்லது நூடுல்ஸ் கொஞ்சம் குறைவாக."}[lang];
        }
    }

    static class AddProtein extends MealNote {
        public String key() { return "ADD_PROTEIN"; }
        public String picture() { return "🐟"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.plateCount() > 0 && m.partCount("PROTEIN") == 0; }
        public String text(int lang) {
            return new String[] {"Add fish, egg, tofu or chicken.", "Tambah ikan, telur, tauhu atau ayam.", "加一点鱼、蛋、豆腐或鸡肉。",
                "மீன், முட்டை, டோஃபு அல்லது கோழி சேருங்கள்."}[lang];
        }
    }

    static class LessSalt extends MealNote {
        public String key() { return "LESS_SALT"; }
        public String picture() { return "🧂"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.saltyCount() > 0; }
        public String text(int lang) {
            return new String[] {"Less sauce, sambal and soup - they are salty.", "Kurangkan sos, sambal dan kuah - ia masin.",
                "少放酱料、参巴和汤，它们很咸。", "சாஸ், சம்பல், குழம்பு குறைவாக - அவை உப்பு அதிகம்."}[lang];
        }
    }

    static class AddFruit extends MealNote {
        public String key() { return "ADD_FRUIT"; }
        public String picture() { return "🍌"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.plateCount() > 0 && m.partCount("FRUIT") == 0; }
        public String text(int lang) {
            return new String[] {"Have a fruit after the meal.", "Makan buah selepas makan.", "饭后吃一个水果。", "உணவுக்குப் பின் ஒரு பழம் சாப்பிடுங்கள்."}[lang];
        }
    }

    static class TryWholeGrain extends MealNote {
        public String key() { return "TRY_WHOLE_GRAIN"; }
        public String picture() { return "🌾"; }
        public boolean isGood() { return false; }
        public boolean appliesTo(MealCheck m) { return m.partCount("GRAIN") > 0 && m.wholeGrainCount() == 0; }
        public String text(int lang) {
            return new String[] {"Try brown rice or wholemeal bread.", "Cuba nasi perang atau roti mil penuh.", "试试糙米饭或全麦面包。",
                "பழுப்பு அரிசி அல்லது முழு கோதுமை ரொட்டி முயலுங்கள்."}[lang];
        }
    }
}
