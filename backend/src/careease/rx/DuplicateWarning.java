package careease.rx;

/** Two medicines of the same kind (for example two different cholesterol medicines, or paracetamol twice). */
public class DuplicateWarning extends MedicineWarning {
    private static final String[] SAME = {
            "these look like the same kind of medicine, so you may be taking it twice.",
            "kedua-duanya kelihatan seperti ubat yang sama jenis, jadi anda mungkin mengambilnya dua kali.",
            "这两种看起来是同一类药，您可能重复服用了。",
            "இவை இரண்டும் ஒரே வகை மருந்தாகத் தெரிகின்றன, எனவே நீங்கள் இரண்டு முறை எடுத்துக்கொள்ளக்கூடும்.",
    };
    private static final String[] PARACETAMOL = {
            "both contain paracetamol. Too much paracetamol can harm the liver.",
            "kedua-duanya mengandungi parasetamol. Terlalu banyak parasetamol boleh merosakkan hati.",
            "两者都含有扑热息痛。扑热息痛过量会伤肝。",
            "இரண்டிலும் பாராசிட்டமால் உள்ளது. அதிகமான பாராசிட்டமால் கல்லீரலைப் பாதிக்கலாம்.",
    };

    private final boolean paracetamol;

    public DuplicateWarning(String first, String second, boolean paracetamol) {
        super(first, second);
        this.paracetamol = paracetamol;
    }

    @Override
    public String type() {
        return "DUPLICATE";
    }

    @Override
    protected String reason(int lang) {
        return (paracetamol ? PARACETAMOL : SAME)[lang];
    }
}
