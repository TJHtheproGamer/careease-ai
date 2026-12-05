package careease.food;

/**
 * The six health numbers the meal check shows. Guides: about 500-700 kcal for a main meal; at most 2000 mg sodium
 * (one teaspoon of salt) a day; at most about 10 teaspoons of added sugar a day; about 20 g protein and 8 g fibre a
 * meal (Malaysian Dietary Guidelines, WHO). These are rough guides from usual portions, not a measurement.
 * Levels use the rounded number the person sees, so "6 g" never shows a different level from "6 g".
 */
public final class MealMeasures {
    public static final double SODIUM_A_DAY = 2000;
    public static final double SUGAR_TSP_A_DAY = 10;
    public static final double GRAMS_PER_TSP = 4;

    private static final MealMeasure[] ALL = {new Energy(), new Salt(), new Sugar(), new Protein(), new Fibre(), new Oil()};

    private MealMeasures() {
    }

    public static int size() {
        return ALL.length;
    }

    public static MealMeasure get(int i) {
        return ALL[i];
    }

    public static MealMeasure byKey(String key) {
        for (MealMeasure m : ALL) {
            if (m.key().equals(key)) {
                return m;
            }
        }
        return null;
    }

    static final class Energy extends MealMeasure {
        public String key() { return "ENERGY"; }
        public String picture() { return "🔥"; }
        public String unit() { return "kcal"; }
        public long value(MealCheck m) { return Math.round(m.total(MealFood.KCAL)); }
        public int bar(MealCheck m) { return percent(m.total(MealFood.KCAL), 700); }
        public String level(MealCheck m) {
            long k = value(m);
            return k > 900 ? "HIGH" : k > 700 ? "OK" : k < 250 ? "LOW" : "GOOD";
        }
    }

    static final class Salt extends MealMeasure {
        public String key() { return "SALT"; }
        public String picture() { return "🧂"; }
        public String unit() { return "%"; }
        public long value(MealCheck m) { return Math.round(m.total(MealFood.SODIUM) / SODIUM_A_DAY * 100); }
        public int bar(MealCheck m) { return percent(m.total(MealFood.SODIUM), SODIUM_A_DAY); }
        public String level(MealCheck m) {
            long p = value(m);
            return p > 50 ? "HIGH" : p > 30 ? "OK" : "GOOD";
        }
        @Override
        public String detail(MealCheck m) { return Math.round(m.total(MealFood.SODIUM)) + " mg"; }
    }

    static final class Sugar extends MealMeasure {
        public String key() { return "SUGAR"; }
        public String picture() { return "🍬"; }
        public String unit() { return "tsp"; }
        public long value(MealCheck m) { return Math.round(m.total(MealFood.SUGAR) / GRAMS_PER_TSP); }
        public int bar(MealCheck m) { return percent(value(m), SUGAR_TSP_A_DAY); }
        public String level(MealCheck m) {
            long t = value(m);
            return t > 3 ? "HIGH" : t > 1 ? "OK" : "GOOD";
        }
        @Override
        public String detail(MealCheck m) { return Math.round(m.total(MealFood.SUGAR)) + " g"; }
    }

    static final class Protein extends MealMeasure {
        public String key() { return "PROTEIN"; }
        public String picture() { return "💪"; }
        public String unit() { return "g"; }
        public long value(MealCheck m) { return Math.round(m.total(MealFood.PROTEIN)); }
        public int bar(MealCheck m) { return percent(m.total(MealFood.PROTEIN), 20); }
        public String level(MealCheck m) {
            long g = value(m);
            return g >= 15 ? "GOOD" : g >= 8 ? "OK" : "LOW";
        }
    }

    static final class Fibre extends MealMeasure {
        public String key() { return "FIBRE"; }
        public String picture() { return "🥬"; }
        public String unit() { return "g"; }
        public long value(MealCheck m) { return Math.round(m.total(MealFood.FIBRE)); }
        public int bar(MealCheck m) { return percent(m.total(MealFood.FIBRE), 8); }
        public String level(MealCheck m) {
            long g = value(m);
            return g >= 6 ? "GOOD" : g >= 3 ? "OK" : "LOW";
        }
    }

    static final class Oil extends MealMeasure {
        public String key() { return "OIL"; }
        public String picture() { return "🫒"; }
        public String unit() { return "count"; }
        public long value(MealCheck m) { return m.friedCount(); }
        public int bar(MealCheck m) { return percent(m.friedCount(), 2); }
        public String level(MealCheck m) {
            int f = m.friedCount();
            return f >= 2 ? "HIGH" : f == 1 ? "OK" : "GOOD";
        }
    }
}
