package careease.food;

/** Soft to chew: Easy on teeth and dentures. */
public class SoftFood extends FoodTag {
    @Override
    public String key() {
        return "SOFT";
    }

    @Override
    public String label(int lang) {
        return new String[] {"Soft to chew", "Lembut dikunyah", "软烂易嚼", "மெல்ல எளிது"}[lang];
    }

    @Override
    public String why(int lang) {
        return new String[] {"Easy on teeth and dentures.", "Mudah untuk gigi dan gigi palsu.", "对牙齿和假牙都很友好。", "பற்களுக்கும் பொய்ப்பற்களுக்கும் எளிது."}[lang];
    }

    @Override
    protected String conditionWords() {
        return "denture|chew|swallow|teeth|gigi|kunyah|telan|假牙|咀嚼|吞咽|牙|பல்|மெல்ல|விழுங்க";
    }
}
