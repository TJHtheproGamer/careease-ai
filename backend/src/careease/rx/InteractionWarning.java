package careease.rx;

/** A well-known pair that pharmacists like to check: more bleeding, or extra strain on the kidneys. */
public class InteractionWarning extends MedicineWarning {
    public static final int BLEEDING = 0;
    public static final int KIDNEYS = 1;

    private static final String[][] REASONS = {
            {"together they can raise the chance of bleeding.",
             "bersama-sama ia boleh meningkatkan risiko pendarahan.",
             "一起服用可能增加出血的风险。",
             "இவை இரண்டும் சேர்ந்து இரத்தப்போக்கு அபாயத்தை அதிகரிக்கலாம்."},
            {"together they can put strain on the kidneys and raise blood pressure.",
             "bersama-sama ia boleh membebankan buah pinggang dan menaikkan tekanan darah.",
             "一起服用可能加重肾脏负担并使血压升高。",
             "இவை இரண்டும் சேர்ந்து சிறுநீரகங்களுக்குச் சுமையை அதிகரித்து இரத்த அழுத்தத்தை உயர்த்தலாம்."},
    };

    private final int kind;

    public InteractionWarning(String first, String second, int kind) {
        super(first, second);
        this.kind = kind;
    }

    @Override
    public String type() {
        return "INTERACTION";
    }

    @Override
    protected String reason(int lang) {
        return REASONS[kind][lang];
    }
}
