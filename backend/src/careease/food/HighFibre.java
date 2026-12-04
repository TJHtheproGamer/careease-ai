package careease.food;

/** High fibre: Helps the stomach and bowels. */
public class HighFibre extends FoodTag {
    @Override
    public String key() {
        return "HIGH_FIBRE";
    }

    @Override
    public String label(int lang) {
        return new String[] {"High fibre", "Tinggi serat", "高纤维", "நார்ச்சத்து அதிகம்"}[lang];
    }

    @Override
    public String why(int lang) {
        return new String[] {"Helps the stomach and bowels.", "Membantu perut dan usus.", "有助于肠胃和排便。", "வயிறு மற்றும் குடலுக்கு உதவும்."}[lang];
    }

    @Override
    protected String conditionWords() {
        return "constipat|bowel|diabet|cholesterol|sembelit|usus|kencing manis|kolesterol|便秘|肠|糖尿|胆固醇|மலச்சிக்கல்|குடல்|நீரிழிவு|கொலஸ்ட்ரால்";
    }
}
