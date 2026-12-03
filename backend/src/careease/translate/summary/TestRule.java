package careease.translate.summary;

/** Blood tests, scans and how to prepare for them. */
public class TestRule extends SummaryRule {
    @Override
    public String key() {
        return "TEST";
    }

    @Override
    public String title(int lang) {
        return new String[] {"Tests to do", "Ujian yang perlu dibuat", "需要做的检查", "செய்ய வேண்டிய பரிசோதனைகள்"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Ask the clinic where and when to go if you are not sure.",
                "Tanya klinik di mana dan bila perlu pergi jika anda tidak pasti.", "如果不确定去哪里、什么时候去，请询问诊所。",
                "எங்கே, எப்போது செல்ல வேண்டும் என்று தெரியாவிட்டால் மருத்துவமனையிடம் கேளுங்கள்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[] {"test", "x-ray", "scan", "ecg", "urine", "midnight", "fasting", "ujian", "imbasan",
                "puasa", "检查", "验血", "化验", "心电图", "பரிசோதனை", "ஸ்கேன்"};
    }
}
