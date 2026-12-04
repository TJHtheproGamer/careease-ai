package careease.food;

/** Warfarin and vitamin K: green leafy vegetables are fine, but the amount should stay about the same each week. */
public class VitaminKNote extends MedicineFoodNote {
    @Override
    protected String medicineWords() {
        return "warfarin|coumadin|marevan|acenocoumarol";
    }

    @Override
    protected boolean isFood(Ingredient g, double grams) {
        return g.nutrient(Ingredient.VITAMIN_K_UG, grams) >= 30;
    }

    @Override
    protected boolean concerns(Recipe r, Nutrition n) {
        return n.get(Ingredient.VITAMIN_K_UG) >= 60;
    }

    @Override
    protected String text(String med, String foods, Recipe r, Nutrition n, int lang) {
        return new String[] {
                "You take " + med + ". This dish is rich in vitamin K, from " + foods + ". You can still eat it - just keep the amount about the same each week, and tell your doctor if you change your diet a lot.",
                "Anda mengambil " + med + ". Hidangan ini kaya dengan vitamin K, daripada " + foods + ". Anda masih boleh makan - cuma kekalkan jumlah yang lebih kurang sama setiap minggu, dan beritahu doktor jika pemakanan anda banyak berubah.",
                "您在服用 " + med + "。这道菜含有丰富的维生素K，来自" + foods + "。可以照常吃，只要每周的分量大致不变；如果饮食改变很多，请告诉医生。",
                "நீங்கள் " + med + " எடுக்கிறீர்கள். இந்த உணவில் வைட்டமின் K அதிகம்: " + foods + ". இதைச் சாப்பிடலாம் - ஒவ்வொரு வாரமும் ஏறக்குறைய அதே அளவில் வையுங்கள்; உணவை நிறைய மாற்றினால் மருத்துவரிடம் சொல்லுங்கள்."}[lang];
    }
}
