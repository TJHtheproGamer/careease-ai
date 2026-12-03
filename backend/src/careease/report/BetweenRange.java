package careease.report;

/** "12.0 - 15.0": the value should be from low to high (both included). */
public class BetweenRange extends ReferenceRange {
    private final double low;
    private final double high;

    public BetweenRange(double low, double high) {
        this.low = low;
        this.high = high;
    }

    @Override
    public String classify(double value) {
        return value < low ? BELOW : value > high ? ABOVE : WITHIN;
    }

    @Override
    public String text(int lang) {
        return num(low) + "–" + num(high);
    }

    @Override
    public double low() {
        return low;
    }

    @Override
    public double high() {
        return high;
    }
}
