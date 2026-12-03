package careease.report;

/** "> 1.0" (or ">= 1.0"): the value should stay over the limit. There is no "above" for this kind of range. */
public class LowerLimit extends ReferenceRange {
    private static final String[] ABOVE_WORD = {"above ", "atas ", "高于 ", "மேல் "};
    private static final String[] FROM_WORD = {"at least ", "sekurang-kurangnya ", "至少 ", "குறைந்தது "};

    private final double limit;
    private final boolean inclusive;

    public LowerLimit(double limit, boolean inclusive) {
        this.limit = limit;
        this.inclusive = inclusive;
    }

    @Override
    public String classify(double value) {
        return value > limit || (inclusive && value == limit) ? WITHIN : BELOW;
    }

    @Override
    public String text(int lang) {
        return (inclusive ? FROM_WORD : ABOVE_WORD)[lang] + num(limit);
    }

    @Override
    public double low() {
        return limit;
    }

    @Override
    public double high() {
        return Double.NaN;
    }
}
