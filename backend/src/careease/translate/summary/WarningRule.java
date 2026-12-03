package careease.translate.summary;

/** "Go to the emergency department if..." - always shown first. */
public class WarningRule extends SummaryRule {
    @Override
    public String key() {
        return "WARNING";
    }

    @Override
    public String title(int lang) {
        return new String[] {"When to get help urgently", "Bila perlu dapatkan bantuan segera", "何时需要紧急求助",
                "எப்போது உடனடியாக உதவி பெற வேண்டும்"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Keep this where you and your family can see it.",
                "Simpan di tempat yang anda dan keluarga boleh nampak.", "请放在您和家人都能看到的地方。",
                "நீங்களும் உங்கள் குடும்பத்தினரும் பார்க்கும் இடத்தில் வைத்திருங்கள்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[] {"emergency", "immediately", "call 999", "ambulance", "kecemasan", "segera", "ambulans",
                "急诊", "立即", "救护车", "அவசர", "உடனே"};
    }
}
