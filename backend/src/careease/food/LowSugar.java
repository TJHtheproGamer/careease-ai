package careease.food;

/** Low sugar: Helps keep blood sugar steady. */
public class LowSugar extends FoodTag {
    @Override
    public String key() {
        return "LOW_SUGAR";
    }

    @Override
    public String label(int lang) {
        return new String[] {"Low sugar", "Rendah gula", "少糖", "சர்க்கரை குறைவு"}[lang];
    }

    @Override
    public String why(int lang) {
        return new String[] {"Helps keep blood sugar steady.", "Membantu gula darah stabil.", "有助于血糖稳定。", "இரத்தச் சர்க்கரையைச் சீராக வைக்க உதவும்."}[lang];
    }

    @Override
    protected String conditionWords() {
        return "diabet|blood sugar|kencing manis|gula darah|糖尿|血糖|நீரிழிவு|சர்க்கரை நோய்";
    }
}
