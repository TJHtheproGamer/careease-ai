package careease.report;

/** "< 5.7" (or "<= 5.7"): the value should stay under the limit. There is no "below" for this kind of range. */
public class UpperLimit extends ReferenceRange {
    private static final String[] BELOW_WORD = {"below ", "bawah ", "低于 ", "கீழ் "};
    private static final String[] UP_TO_WORD = {"up to ", "sehingga ", "不超过 ", "வரை "};

    private final double limit;
    private final boolean inclusive;

    public UpperLimit(double limit, boolean inclusive) {
        this.limit = limit;
        this.inclusive = inclusive;
    }

    @Override
    public String classify(double value) {
        return value < limit || (inclusive && value == limit) ? WITHIN : ABOVE;
    }

    @Override
    public String text(int lang) {
        return (inclusive ? UP_TO_WORD : BELOW_WORD)[lang] + num(limit);
    }

    @Override
    public double low() {
        return Double.NaN;
    }

    @Override
    public double high() {
        return limit;
    }
}
