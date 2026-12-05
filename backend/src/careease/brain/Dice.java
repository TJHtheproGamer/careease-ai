package careease.brain;

/**
 * A small random number maker for the brain games (xorshift). A fixed seed always gives the same games, which the
 * self-tests use; the app seeds it from the clock.
 */
public class Dice {
    private long state;

    public Dice(long seed) {
        state = seed == 0 ? 0x9E3779B97F4A7C15L : seed;
    }

    /** A number from 0 to bound - 1. */
    public int next(int bound) {
        state ^= state << 13;
        state ^= state >>> 7;
        state ^= state << 17;
        return (int) Math.floorMod(state, (long) bound);
    }

    /** A number from min to max, both included. */
    public int between(int min, int max) {
        return min + next(max - min + 1);
    }

    /** Mixes the array in place (Fisher-Yates). */
    public void shuffle(String[] a) {
        for (int i = a.length - 1; i > 0; i--) {
            int j = next(i + 1);
            String t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
    }
}
