package careease.food;

import careease.rx.Patterns;

/**
 * Every ingredient the recipes use, the shop sections (in the order a list is read) and the allergens, with the
 * words people write for them on their allergy list in 4 languages. Nutrition figures are per 100 g (or 100 ml),
 * rounded from standard food composition tables (USDA FoodData Central, Malaysian Food Composition Database): good
 * enough to compare dishes, not exact.
 */
public final class Pantry {
    private static final Ingredient[] ALL = {
            new Ingredient("OATS", "GRAIN", "", "GRAIN", 0, new double[] {379, 13.2, 6.5, 67.7, 10.1, 6, 362, 2},
                    new String[] {"Rolled oats", "Oat", "燕麦", "ஓட்ஸ்"}),
            new Ingredient("MILK", "DAIRY", "MILK", "", 0, new double[] {42, 3.4, 1, 5, 0, 44, 150, 0},
                    new String[] {"Low-fat milk", "Susu rendah lemak", "低脂牛奶", "கொழுப்பு குறைந்த பால்"}),
            new Ingredient("BANANA", "FRUIT", "", "FRUIT", 120, new double[] {89, 1.1, 0.3, 22.8, 2.6, 1, 358, 0.5},
                    new String[] {"Banana", "Pisang", "香蕉", "வாழைப்பழம்"}),
            new Ingredient("RICE", "GRAIN", "", "GRAIN", 0, new double[] {360, 6.6, 0.6, 79, 1, 1, 86, 0},
                    new String[] {"Rice", "Beras", "白米", "அரிசி"}),
            new Ingredient("BROWN_RICE", "GRAIN", "", "GRAIN", 0, new double[] {367, 7.5, 3.2, 76, 3.4, 4, 268, 1.9},
                    new String[] {"Brown rice", "Beras perang", "糙米", "பழுப்பு அரிசி"}),
            new Ingredient("BREAD", "GRAIN", "GLUTEN", "GRAIN", 30, new double[] {252, 12.4, 3.5, 43, 6, 450, 250, 7.8},
                    new String[] {"Wholemeal bread", "Roti mil penuh", "全麦面包", "முழு கோதுமை ரொட்டி"}),
            new Ingredient("LENTILS", "GRAIN", "", "PROTEIN", 0, new double[] {358, 24, 2.2, 63, 10.8, 7, 578, 5},
                    new String[] {"Red lentils", "Kacang dal", "红扁豆", "மைசூர் பருப்பு"}),
            new Ingredient("MUNG_BEAN", "GRAIN", "", "PROTEIN", 0, new double[] {347, 24, 1.2, 63, 16, 15, 1246, 9},
                    new String[] {"Mung beans", "Kacang hijau", "绿豆", "பச்சைப் பயறு"}),
            new Ingredient("FISH", "PROTEIN", "FISH", "PROTEIN", 0, new double[] {90, 19, 1.2, 0, 0, 70, 350, 0},
                    new String[] {"White fish fillet", "Isi ikan putih", "白鱼片", "வெள்ளை மீன் துண்டு"}),
            new Ingredient("CHICKEN", "PROTEIN", "", "PROTEIN", 0, new double[] {120, 22.5, 2.6, 0, 0, 45, 334, 0},
                    new String[] {"Chicken breast", "Dada ayam", "鸡胸肉", "கோழி நெஞ்சுக்கறி"}),
            new Ingredient("EGG", "PROTEIN", "EGG", "PROTEIN", 50, new double[] {143, 12.6, 9.5, 0.7, 0, 142, 138, 0.3},
                    new String[] {"Eggs", "Telur", "鸡蛋", "முட்டை"}),
            new Ingredient("TOFU", "PROTEIN", "SOY", "PROTEIN", 300, new double[] {144, 15.8, 8.7, 2.8, 2.3, 14, 237, 2.4},
                    new String[] {"Firm tofu", "Tauhu keras", "老豆腐", "கெட்டி டோஃபு"}),
            new Ingredient("GINGER", "VEG", "", "", 3, new double[] {80, 1.8, 0.8, 17.8, 2, 13, 415, 0.1},
                    new String[] {"Ginger", "Halia", "姜", "இஞ்சி"}),
            new Ingredient("SPRING_ONION", "VEG", "", "VEG", 15, new double[] {32, 1.8, 0.2, 7.3, 2.6, 16, 276, 207},
                    new String[] {"Spring onion", "Daun bawang", "葱", "வெங்காயத்தாள்"}),
            new Ingredient("CUCUMBER", "VEG", "", "VEG", 300, new double[] {15, 0.7, 0.1, 3.6, 0.5, 2, 147, 16.4},
                    new String[] {"Cucumber", "Timun", "黄瓜", "வெள்ளரிக்காய்"}),
            new Ingredient("BROCCOLI", "VEG", "", "VEG", 300, new double[] {34, 2.8, 0.4, 6.6, 2.6, 33, 316, 101.6},
                    new String[] {"Broccoli", "Brokoli", "西兰花", "ப்ரோக்கோலி"}),
            new Ingredient("CARROT", "VEG", "", "VEG", 80, new double[] {41, 0.9, 0.2, 9.6, 2.8, 69, 320, 13.2},
                    new String[] {"Carrot", "Lobak merah", "胡萝卜", "கேரட்"}),
            new Ingredient("GARLIC", "VEG", "", "", 4, new double[] {149, 6.4, 0.5, 33, 2.1, 17, 401, 1.7},
                    new String[] {"Garlic", "Bawang putih", "大蒜", "பூண்டு"}),
            new Ingredient("POTATO", "VEG", "", "GRAIN", 170, new double[] {77, 2, 0.1, 17.5, 2.2, 6, 425, 2},
                    new String[] {"Potato", "Kentang", "马铃薯", "உருளைக்கிழங்கு"}),
            new Ingredient("ONION", "VEG", "", "VEG", 110, new double[] {40, 1.1, 0.1, 9.3, 1.7, 4, 146, 0.4},
                    new String[] {"Onion", "Bawang besar", "洋葱", "வெங்காயம்"}),
            new Ingredient("TOMATO", "VEG", "", "VEG", 120, new double[] {18, 0.9, 0.2, 3.9, 1.2, 5, 237, 7.9},
                    new String[] {"Tomato", "Tomato", "番茄", "தக்காளி"}),
            new Ingredient("SPINACH", "VEG", "", "VEG", 0, new double[] {23, 2.9, 0.4, 3.6, 2.2, 79, 558, 483},
                    new String[] {"Spinach", "Bayam", "菠菜", "கீரை"}),
            new Ingredient("SWEET_POTATO", "VEG", "", "GRAIN", 200, new double[] {86, 1.6, 0.1, 20.1, 3, 55, 337, 1.8},
                    new String[] {"Sweet potato", "Ubi keledek", "番薯", "சர்க்கரைவள்ளிக் கிழங்கு"}),
            new Ingredient("PANDAN", "VEG", "", "", 2, new double[] {0, 0, 0, 0, 0, 0, 0, 0},
                    new String[] {"Pandan leaves", "Daun pandan", "香兰叶", "பாண்டன் இலை"}),
            new Ingredient("PAPAYA", "FRUIT", "", "FRUIT", 500, new double[] {43, 0.5, 0.3, 10.8, 1.7, 8, 182, 2.6},
                    new String[] {"Papaya", "Betik", "木瓜", "பப்பாளி"}),
            new Ingredient("YOGURT", "DAIRY", "MILK", "", 0, new double[] {61, 3.5, 3.3, 4.7, 0, 46, 155, 0.2},
                    new String[] {"Plain yogurt", "Yogurt asli", "原味酸奶", "தயிர்"}),
            new Ingredient("SOY_SAUCE", "PANTRY", "SOY", "", 0, new double[] {60, 8, 0, 6, 0, 3300, 200, 0},
                    new String[] {"Low-salt soy sauce", "Kicap rendah garam", "低盐酱油", "உப்பு குறைந்த சோயா சாஸ்"}),
            new Ingredient("OIL", "PANTRY", "", "", 0, new double[] {884, 0, 100, 0, 0, 0, 0, 10},
                    new String[] {"Cooking oil", "Minyak masak", "食用油", "சமையல் எண்ணெய்"}),
            new Ingredient("TURMERIC", "PANTRY", "", "", 0, new double[] {312, 9.7, 3.3, 67, 22.7, 27, 2080, 13.4},
                    new String[] {"Turmeric powder", "Serbuk kunyit", "黄姜粉", "மஞ்சள் தூள்"}),
            new Ingredient("COCONUT_MILK", "PANTRY", "", "", 0, new double[] {75, 0.7, 7.5, 2, 0, 20, 100, 0},
                    new String[] {"Light coconut milk", "Santan cair", "淡椰浆", "லைட் தேங்காய்ப் பால்"}),
            new Ingredient("ANCHOVIES", "PROTEIN", "FISH", "PROTEIN", 0, new double[] {260, 46, 6, 0, 0, 3500, 1000, 0},
                    new String[] {"Dried anchovies (ikan bilis)", "Ikan bilis", "江鱼仔", "நெத்திலி கருவாடு"}),
            new Ingredient("PEANUTS", "PANTRY", "PEANUT", "PROTEIN", 0, new double[] {585, 24, 50, 21, 8, 6, 658, 0},
                    new String[] {"Unsalted peanuts", "Kacang tanah tanpa garam", "无盐花生", "உப்பில்லா வேர்க்கடலை"}),
            new Ingredient("MACKEREL", "PROTEIN", "FISH", "PROTEIN", 150, new double[] {160, 19, 9, 0, 0, 90, 300, 5},
                    new String[] {"Mackerel (ikan kembung)", "Ikan kembung", "甘望鱼", "கானாங்கெளுத்தி மீன்"}),
            new Ingredient("CHILLI", "VEG", "", "", 15, new double[] {40, 1.9, 0.4, 8.8, 1.5, 9, 322, 14},
                    new String[] {"Red chilli", "Cili merah", "红辣椒", "சிவப்பு மிளகாய்"}),
            new Ingredient("LIME", "FRUIT", "", "", 15, new double[] {30, 0.7, 0.2, 10.5, 2.8, 2, 102, 0.6},
                    new String[] {"Calamansi lime", "Limau kasturi", "酸柑", "கலமான்சி எலுமிச்சை"}),
            new Ingredient("KANGKUNG", "VEG", "", "VEG", 0, new double[] {19, 2.6, 0.2, 3.1, 2.1, 113, 312, 250},
                    new String[] {"Water spinach (kangkung)", "Kangkung", "蕹菜", "வள்ளைக்கீரை"}),
            new Ingredient("BELACAN", "PANTRY", "SHELLFISH", "", 0, new double[] {200, 30, 2, 15, 0, 9000, 300, 0},
                    new String[] {"Shrimp paste (belacan)", "Belacan", "峇拉煎", "இறால் பசை (பெலாச்சான்)"}),
            new Ingredient("TAMARIND", "PANTRY", "", "", 0, new double[] {239, 2.8, 0.6, 62.5, 5.1, 28, 628, 2.8},
                    new String[] {"Tamarind paste", "Asam jawa", "亚参膏", "புளி"}),
            new Ingredient("OKRA", "VEG", "", "VEG", 12, new double[] {33, 1.9, 0.2, 7.5, 3.2, 7, 299, 31.3},
                    new String[] {"Okra (lady's fingers)", "Bendi", "羊角豆", "வெண்டைக்காய்"}),
            new Ingredient("BITTER_GOURD", "VEG", "", "VEG", 250, new double[] {17, 1, 0.2, 3.7, 2.8, 5, 296, 4.8},
                    new String[] {"Bitter gourd", "Peria", "苦瓜", "பாகற்காய்"}),
            new Ingredient("PEPPER", "PANTRY", "", "", 0, new double[] {251, 10, 3.3, 64, 25, 20, 1329, 164},
                    new String[] {"Ground black pepper", "Serbuk lada hitam", "黑胡椒粉", "மிளகுத் தூள்"}),
            new Ingredient("CUMIN", "PANTRY", "", "", 0, new double[] {375, 17.8, 22, 44, 10.5, 168, 1788, 5.4},
                    new String[] {"Cumin seeds", "Jintan putih", "小茴香", "சீரகம்"}),
            new Ingredient("CURRY_LEAF", "VEG", "", "", 0.2, new double[] {108, 6, 1, 18, 6, 0, 0, 0},
                    new String[] {"Curry leaves", "Daun kari", "咖哩叶", "கறிவேப்பிலை"}),
            new Ingredient("PINEAPPLE", "FRUIT", "", "FRUIT", 0, new double[] {50, 0.5, 0.1, 13, 1.4, 1, 109, 0.7},
                    new String[] {"Pineapple", "Nanas", "黄梨", "அன்னாசி"}),
            new Ingredient("JICAMA", "VEG", "", "VEG", 0, new double[] {38, 0.7, 0.1, 8.8, 4.9, 4, 150, 0.3},
                    new String[] {"Jicama (sengkuang)", "Sengkuang", "沙葛", "சிங்காமா கிழங்கு"}),
            new Ingredient("GUAVA", "FRUIT", "", "FRUIT", 150, new double[] {68, 2.6, 1, 14.3, 5.4, 2, 417, 2.6},
                    new String[] {"Guava", "Jambu batu", "番石榴", "கொய்யா"}),
            new Ingredient("BARLEY", "GRAIN", "GLUTEN", "", 0, new double[] {352, 9.9, 1.2, 77.7, 15.6, 9, 280, 0.8},
                    new String[] {"Pearl barley", "Barli", "薏米", "பார்லி"}),
            new Ingredient("RICE_NOODLES", "GRAIN", "", "GRAIN", 0, new double[] {364, 6, 0.6, 80, 1.6, 180, 30, 0},
                    new String[] {"Rice vermicelli (bihun)", "Bihun", "米粉", "அரிசி சேமியா"}),
            new Ingredient("SAWI", "VEG", "", "VEG", 0, new double[] {16, 1.6, 0.3, 2.5, 1.6, 30, 250, 90},
                    new String[] {"Choy sum", "Sawi", "菜心", "சோய் சம் கீரை"}),
            new Ingredient("ATTA", "GRAIN", "GLUTEN", "GRAIN", 0, new double[] {340, 13.2, 2.5, 72, 10.7, 2, 363, 1.9},
                    new String[] {"Wholemeal flour (atta)", "Tepung gandum penuh (atta)", "全麦面粉", "கோதுமை மாவு (ஆட்டா)"}),
            new Ingredient("CABBAGE", "VEG", "", "VEG", 0, new double[] {25, 1.3, 0.1, 5.8, 2.5, 18, 170, 76},
                    new String[] {"Cabbage", "Kubis", "包菜", "முட்டைக்கோஸ்"}),
            new Ingredient("LONG_BEAN", "VEG", "", "VEG", 0, new double[] {47, 2.8, 0.4, 8.4, 3, 4, 240, 43},
                    new String[] {"Long beans", "Kacang panjang", "长豆", "நீளவரை (காராமணி)"}),
            new Ingredient("TEMPEH", "PROTEIN", "SOY", "PROTEIN", 0, new double[] {192, 20.3, 10.8, 7.6, 5, 9, 412, 2},
                    new String[] {"Tempeh", "Tempe", "天贝", "டெம்பே"}),
            new Ingredient("CORN", "VEG", "", "GRAIN", 150, new double[] {86, 3.3, 1.4, 19, 2, 15, 270, 0.3},
                    new String[] {"Sweet corn", "Jagung manis", "甜玉米", "இனிப்புச் சோளம்"})
    };

    public static final String[] SECTIONS = {"VEG", "FRUIT", "PROTEIN", "GRAIN", "DAIRY", "PANTRY"};
    private static final String[][] SECTION_NAMES = {
            {"Vegetables", "Fruit", "Fish, meat, eggs and tofu", "Rice, bread, beans and grains", "Milk and yogurt", "Cupboard"},
            {"Sayur-sayuran", "Buah-buahan", "Ikan, daging, telur dan tauhu", "Beras, roti, kekacang dan bijirin", "Susu dan yogurt", "Barang dapur"},
            {"蔬菜", "水果", "鱼、肉、蛋和豆腐", "米、面包、豆类和谷物", "奶和酸奶", "调味和干货"},
            {"காய்கறிகள்", "பழங்கள்", "மீன், இறைச்சி, முட்டை, டோஃபு", "அரிசி, ரொட்டி, பருப்பு, தானியம்", "பால் மற்றும் தயிர்", "சமையலறைப் பொருட்கள்"}};

    public static final String[] ALLERGENS = {"FISH", "EGG", "MILK", "SOY", "GLUTEN", "PEANUT", "SHELLFISH"};
    private static final String[] ALLERGEN_WORDS = {
            "fish|seafood|ikan|makanan laut|鱼|海鲜|மீன்|கடல் உணவு",
            "egg|telur|蛋|முட்டை",
            "milk|dairy|lactose|susu|tenusu|laktosa|奶|乳糖|乳制品|பால்",
            "soy|soya|tofu|tauhu|kacang soya|黄豆|大豆|豆腐|சோயா",
            "gluten|wheat|gandum|麸质|小麦|麦|கோதுமை|பசையம்",
            "peanut|groundnut|kacang tanah|花生|வேர்க்கடலை|நிலக்கடலை",
            "shellfish|prawn|shrimp|crab|udang|ketam|kerang|belacan|虾|蟹|贝|甲壳|இறால்|நண்டு"};
    private static final String[][] ALLERGEN_NAMES = {
            {"fish", "egg", "milk", "soy", "gluten (wheat)", "peanut", "shellfish (prawn)"},
            {"ikan", "telur", "susu", "soya", "gluten (gandum)", "kacang tanah", "kerang-kerangan (udang)"},
            {"鱼", "鸡蛋", "牛奶", "大豆", "麸质（小麦）", "花生", "甲壳类（虾）"},
            {"மீன்", "முட்டை", "பால்", "சோயா", "பசையம் (கோதுமை)", "வேர்க்கடலை", "ஓடுடைய கடலுணவு (இறால்)"}};

    private Pantry() {
    }

    public static Ingredient byKey(String key) {
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].getKey().equals(key)) {
                return ALL[i];
            }
        }
        return null;
    }

    public static int sectionIndex(String section) {
        for (int i = 0; i < SECTIONS.length; i++) {
            if (SECTIONS[i].equals(section)) {
                return i;
            }
        }
        return SECTIONS.length - 1;
    }

    public static String sectionName(int section, int lang) {
        return SECTION_NAMES[lang][section];
    }

    /** True when the person's allergy list mentions this allergen (in any of the 4 languages). */
    public static boolean allergicTo(String allergyNotes, String allergen) {
        if (allergyNotes == null || allergyNotes.isBlank() || allergen.isEmpty()) {
            return false;
        }
        for (int i = 0; i < ALLERGENS.length; i++) {
            if (ALLERGENS[i].equals(allergen)) {
                return Patterns.find(allergyNotes, ALLERGEN_WORDS[i]);
            }
        }
        return false;
    }

    public static String allergenName(String allergen, int lang) {
        for (int i = 0; i < ALLERGENS.length; i++) {
            if (ALLERGENS[i].equals(allergen)) {
                return ALLERGEN_NAMES[lang][i];
            }
        }
        return allergen;
    }
}
