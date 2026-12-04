package careease.food;

/** Low salt: Kinder to blood pressure and kidneys. */
public class LowSalt extends FoodTag {
    @Override
    public String key() {
        return "LOW_SALT";
    }

    @Override
    public String label(int lang) {
        return new String[] {"Low salt", "Rendah garam", "少盐", "உப்பு குறைவு"}[lang];
    }

    @Override
    public String why(int lang) {
        return new String[] {"Kinder to blood pressure and kidneys.", "Lebih baik untuk tekanan darah dan buah pinggang.", "对血压和肾脏更友好。", "இரத்த அழுத்தத்துக்கும் சிறுநீரகத்துக்கும் நல்லது."}[lang];
    }

    @Override
    protected String conditionWords() {
        return "blood pressure|hypertension|kidney|darah tinggi|tekanan darah|buah pinggang|高血压|血压|肾|இரத்த அழுத்த|சிறுநீரக";
    }
}
