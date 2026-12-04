package careease.food;

/** Heart-friendly: Little saturated fat, good for the heart. */
public class HeartFriendly extends FoodTag {
    @Override
    public String key() {
        return "HEART";
    }

    @Override
    public String label(int lang) {
        return new String[] {"Heart-friendly", "Mesra jantung", "护心", "இதயத்துக்கு நல்லது"}[lang];
    }

    @Override
    public String why(int lang) {
        return new String[] {"Little saturated fat, good for the heart.", "Kurang lemak tepu, baik untuk jantung.", "饱和脂肪少，对心脏好。", "நிறைவுற்ற கொழுப்பு குறைவு, இதயத்துக்கு நல்லது."}[lang];
    }

    @Override
    protected String conditionWords() {
        return "heart|cholesterol|stroke|blood pressure|jantung|kolesterol|strok|darah tinggi|心脏|胆固醇|中风|高血压|இதய|கொலஸ்ட்ரால்|பக்கவாத";
    }
}
