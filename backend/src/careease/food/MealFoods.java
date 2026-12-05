package careease.food;

/**
 * The foods the meal check knows, everyday Malaysian meals first. Flags: F fried, S salty, G sugary, W whole grain.
 * Numbers are rough estimates for one usual portion (kcal, protein g, fibre g, added sugar g, sodium mg), from food
 * composition tables (Malaysian Food Composition Database, USDA).
 * The AI may only answer with these keys, so Java always knows what each food means for health.
 */
public final class MealFoods {
    private static final MealFood[] ALL = {
        new MealFood("RICE", "🍚", "GRAIN", "", new double[] {210, 4, 0.6, 0, 2}, "White rice", "Nasi putih", "白饭", "வெள்ளை சாதம்"),
        new MealFood("BROWN_RICE", "🌾", "GRAIN", "W", new double[] {215, 5, 3.5, 0, 5}, "Brown rice", "Nasi perang", "糙米饭", "பழுப்பு அரிசி"),
        new MealFood("FRIED_RICE", "🍛", "GRAIN", "FS", new double[] {520, 14, 2, 2, 1100}, "Fried rice", "Nasi goreng", "炒饭", "வறுத்த சாதம்"),
        new MealFood("NOODLE_SOUP", "🍜", "GRAIN", "S", new double[] {400, 18, 2, 2, 1800}, "Noodle soup", "Mi sup", "汤面", "சூப் நூடுல்ஸ்"),
        new MealFood("FRIED_NOODLES", "🍝", "GRAIN", "FS", new double[] {600, 15, 3, 6, 1500}, "Fried noodles", "Mi goreng", "炒面", "வறுத்த நூடுல்ஸ்"),
        new MealFood("BREAD", "🍞", "GRAIN", "", new double[] {160, 5, 1.5, 3, 300}, "Bread", "Roti", "面包", "ரொட்டி"),
        new MealFood("WHOLEMEAL", "🥪", "GRAIN", "W", new double[] {160, 7, 4, 3, 280}, "Wholemeal bread", "Roti mil penuh", "全麦面包", "முழு கோதுமை ரொட்டி"),
        new MealFood("ROTI_CANAI", "🥞", "GRAIN", "F", new double[] {300, 6, 1.5, 2, 400}, "Roti canai", "Roti canai", "印度煎饼", "பரோட்டா"),
        new MealFood("FISH", "🐟", "PROTEIN", "", new double[] {120, 22, 0, 0, 300}, "Fish", "Ikan", "鱼", "மீன்"),
        new MealFood("FRIED_FISH", "🎣", "PROTEIN", "F", new double[] {230, 22, 0, 0, 450}, "Fried fish", "Ikan goreng", "炸鱼", "வறுத்த மீன்"),
        new MealFood("CHICKEN", "🍗", "PROTEIN", "", new double[] {180, 26, 0, 0, 350}, "Chicken", "Ayam", "鸡肉", "கோழி"),
        new MealFood("FRIED_CHICKEN", "🍖", "PROTEIN", "F", new double[] {320, 22, 0.5, 0, 650}, "Fried chicken", "Ayam goreng", "炸鸡", "வறுத்த கோழி"),
        new MealFood("EGG", "🥚", "PROTEIN", "", new double[] {75, 6, 0, 0, 70}, "Boiled egg", "Telur rebus", "水煮蛋", "அவித்த முட்டை"),
        new MealFood("FRIED_EGG", "🍳", "PROTEIN", "F", new double[] {110, 6, 0, 0, 200}, "Fried egg", "Telur goreng", "煎蛋", "வறுத்த முட்டை"),
        new MealFood("TOFU_BEANS", "🥜", "PROTEIN", "", new double[] {120, 12, 2, 0, 150}, "Tofu or beans", "Tauhu atau kacang", "豆腐或豆类", "டோஃபு / பருப்பு"),
        new MealFood("PRAWN", "🦐", "PROTEIN", "", new double[] {110, 22, 0, 0, 450}, "Prawns", "Udang", "虾", "இறால்"),
        new MealFood("CURRY", "🥘", "PROTEIN", "S", new double[] {300, 15, 2, 3, 900}, "Curry", "Kari", "咖喱", "கறி"),
        new MealFood("MEAT", "🥩", "PROTEIN", "", new double[] {250, 25, 0, 0, 400}, "Red meat", "Daging", "红肉", "இறைச்சி"),
        new MealFood("VEGETABLES", "🥦", "VEG", "", new double[] {60, 2.5, 3, 2, 300}, "Vegetables", "Sayur", "蔬菜", "காய்கறி"),
        new MealFood("LEAFY_GREENS", "🥬", "VEG", "", new double[] {50, 3, 3, 0, 250}, "Green leaves", "Sayur hijau", "青菜", "கீரை"),
        new MealFood("SALAD", "🥗", "VEG", "", new double[] {30, 1.5, 2.5, 2, 20}, "Salad", "Salad", "沙拉", "சாலட்"),
        new MealFood("CUCUMBER_TOMATO", "🥒", "VEG", "", new double[] {25, 1, 1.5, 0, 5}, "Cucumber, tomato", "Timun, tomato", "黄瓜、番茄", "வெள்ளரி, தக்காளி"),
        new MealFood("FRUIT", "🍎", "FRUIT", "", new double[] {80, 0.5, 3, 0, 2}, "Fruit", "Buah", "水果", "பழம்"),
        new MealFood("BANANA", "🍌", "FRUIT", "", new double[] {100, 1, 2.5, 0, 1}, "Banana", "Pisang", "香蕉", "வாழைப்பழம்"),
        new MealFood("WATERMELON", "🍉", "FRUIT", "", new double[] {45, 1, 0.5, 0, 2}, "Watermelon", "Tembikai", "西瓜", "தர்பூசணி"),
        new MealFood("WATER", "💧", "DRINK", "", new double[] {0, 0, 0, 0, 0}, "Plain water", "Air kosong", "白开水", "தண்ணீர்"),
        new MealFood("SWEET_DRINK", "🧋", "DRINK", "G", new double[] {200, 3, 0, 30, 60}, "Sweet tea or coffee", "Teh / kopi manis", "甜茶或咖啡", "இனிப்பு டீ / காபி"),
        new MealFood("SOFT_DRINK", "🥤", "DRINK", "G", new double[] {140, 0, 0, 35, 30}, "Soft drink", "Air berkarbonat", "汽水", "குளிர்பானம்"),
        new MealFood("SAMBAL", "🌶️", "EXTRA", "S", new double[] {80, 1, 1, 4, 500}, "Sambal or sauce", "Sambal atau sos", "参巴或酱料", "சம்பல் / சாஸ்"),
        new MealFood("CRACKERS", "🍘", "EXTRA", "FS", new double[] {150, 2, 0, 1, 350}, "Crackers (keropok)", "Keropok", "虾饼", "அப்பளம்"),
        new MealFood("CAKE_KUIH", "🍰", "EXTRA", "G", new double[] {200, 3, 0.5, 18, 150}, "Cake or kuih", "Kek atau kuih", "蛋糕或糕点", "கேக் / இனிப்பு"),
    };

    private MealFoods() {
    }

    public static int size() {
        return ALL.length;
    }

    public static MealFood get(int i) {
        return ALL[i];
    }

    /** The food with this key, or null. */
    public static MealFood byKey(String key) {
        for (MealFood f : ALL) {
            if (f.key().equals(key)) {
                return f;
            }
        }
        return null;
    }

    /** Every key, comma separated, with its English name - the list the AI must choose from. */
    public static String keyListForAi() {
        StringBuilder b = new StringBuilder();
        for (MealFood f : ALL) {
            b.append(f.key()).append(" (").append(f.name(0)).append(")\n");
        }
        return b.toString();
    }
}
