package careease.food;

import careease.util.JsonBuilder;

/**
 * The Malaysian Healthy Plate, "Suku-Suku Separuh" (KKM): a quarter rice or other grains, a quarter fish, chicken,
 * eggs, tofu or beans, and half vegetables and fruit. It weighs a dish's ingredients into those three parts and gives
 * one simple tip to bring the meal closer to the plate. Snacks are not meals, so they get no plate.
 */
public class HealthyPlate {
    private final double grain;
    private final double protein;
    private final double vegFruit;

    private HealthyPlate(double grain, double protein, double vegFruit) {
        this.grain = grain;
        this.protein = protein;
        this.vegFruit = vegFruit;
    }

    public static HealthyPlate of(Recipe r) {
        double g = 0, p = 0, v = 0;
        for (int i = 0; i < r.ingredientCount(); i++) {
            Ingredient in = r.ingredient(i);
            double grams = in.grams(r.amount(i), r.unit(i));
            // dry grains and beans swell about 2.5 times when cooked; compare what lands on the plate
            if (in.getSection().equals("GRAIN") && !in.getKey().equals("BREAD")) {
                grams *= 2.5;
            }
            switch (in.getPlate()) {
                case "GRAIN": g += grams; break;
                case "PROTEIN": p += grams; break;
                case "VEG": case "FRUIT": v += grams; break;
                default: break;
            }
        }
        double all = g + p + v;
        return all == 0 ? new HealthyPlate(0, 0, 0) : new HealthyPlate(g / all, p / all, v / all);
    }

    public int grainPercent() { return (int) Math.round(grain * 100); }
    /** Rounded so the three parts always add up to 100. */
    public int proteinPercent() { return Math.min((int) Math.round(protein * 100), 100 - grainPercent()); }
    public int vegFruitPercent() { return grain + protein + vegFruit == 0 ? 0 : 100 - grainPercent() - proteinPercent(); }

    /** BALANCED, ADD_VEG, LESS_RICE or ADD_PROTEIN: the one change that helps this meal most. */
    public String tip() {
        if (vegFruit < 0.35) {
            return "ADD_VEG";
        }
        if (grain > 0.40) {
            return "LESS_RICE";
        }
        if (protein < 0.15) {
            return "ADD_PROTEIN";
        }
        return "BALANCED";
    }

    public String tipText(int lang) {
        switch (tip()) {
            case "ADD_VEG": return new String[] {
                    "Add a plate of vegetables or ulam on the side to fill half your plate.",
                    "Tambah sepinggan sayur atau ulam di tepi supaya separuh pinggan berisi sayur.",
                    "旁边加一盘青菜或生菜（ulam），让半个盘子都是蔬菜。",
                    "தட்டில் பாதி காய்கறியாக இருக்க, ஒரு தட்டு காய்கறி அல்லது உலாம் சேர்த்துக்கொள்ளுங்கள்."}[lang];
            case "LESS_RICE": return new String[] {
                    "Take a smaller portion of rice, oats or other grains - about a quarter of the plate - and more vegetables.",
                    "Kurangkan nasi, oat atau bijirin lain - kira-kira suku pinggan - dan tambah sayur.",
                    "饭、燕麦等谷物少一点，大约占盘子的四分之一，多吃蔬菜。",
                    "சாதம், ஓட்ஸ் போன்ற தானியத்தைத் தட்டின் கால் பங்காகக் குறைத்து, காய்கறியை அதிகமாக்குங்கள்."}[lang];
            case "ADD_PROTEIN": return new String[] {
                    "Add an egg, tofu, fish or beans to fill a quarter of the plate.",
                    "Tambah telur, tauhu, ikan atau kekacang untuk suku pinggan.",
                    "加一个蛋、豆腐、鱼或豆类，占盘子的四分之一。",
                    "தட்டின் கால் பங்குக்கு முட்டை, டோஃபு, மீன் அல்லது பருப்பு சேர்த்துக்கொள்ளுங்கள்."}[lang];
            default: return new String[] {
                    "Well balanced: close to a quarter grains, a quarter protein and half vegetables.",
                    "Seimbang: hampir suku bijirin, suku protein dan separuh sayur.",
                    "很均衡：接近四分之一谷物、四分之一蛋白质、一半蔬菜。",
                    "சமநிலையானது: கால் பங்கு தானியம், கால் பங்கு புரதம், பாதி காய்கறி."}[lang];
        }
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("grain", grainPercent()).field("protein", proteinPercent()).field("vegFruit", vegFruitPercent())
                .field("tip", tip()).field("tipText", tipText(lang)).endObject();
    }
}
