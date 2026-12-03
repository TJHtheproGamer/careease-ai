package careease.translate.summary;

/** Food, exercise and daily habits the doctor mentioned. */
public class LifestyleRule extends SummaryRule {
    @Override
    public String key() {
        return "LIFESTYLE";
    }

    @Override
    public String title(int lang) {
        return new String[] {"Daily habits", "Tabiat harian", "日常习惯", "தினசரிப் பழக்கங்கள்"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Small steps every day count.", "Langkah kecil setiap hari amat bermakna.",
                "每天一小步也很重要。", "ஒவ்வொரு நாளும் சிறிய முயற்சிகளும் முக்கியம்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[] {"walk", "exercise", "salt", "diet", "sleep", "smok", "berjalan", "senaman", "garam",
                "makanan", "步行", "运动", "盐", "饮食", "நடக்க", "உப்பு", "உணவில்"};
    }
}
