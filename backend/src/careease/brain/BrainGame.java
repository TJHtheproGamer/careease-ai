package careease.brain;

/**
 * A short picture game that gives the brain a workout: memory, focus, thinking or patterns. Each subclass makes its
 * own questions; the level (1 easy to 3 harder) changes how many pictures there are. No game claims to prevent
 * dementia - they are for keeping the mind active.
 *
 * Inheritance hierarchy: BrainGame <- OddOneOut, CountPictures, WhatComesNext, RememberPictures
 */
public abstract class BrainGame {
    public static final int MIN_LEVEL = 1;
    public static final int MAX_LEVEL = 3;

    public abstract String key();

    /** Name in the given language (index = Lang.EN..Lang.TA). */
    public abstract String name(int lang);

    /** The brain skill it trains, in one or two words. */
    public abstract String skill(int lang);

    /** Makes one new question at this level (1 to 3). */
    public abstract BrainRound makeRound(int level, Dice dice);

    /** Questions in one game. */
    public int roundsPerGame() {
        return 5;
    }

    /** Puts the right answer among the wrong ones at a random place; returns the choices, answer index last. */
    protected static int place(String[] choices, String right, Dice dice) {
        dice.shuffle(choices);
        for (int i = 0; i < choices.length; i++) {
            if (choices[i].equals(right)) {
                return i;
            }
        }
        throw new IllegalStateException("right answer missing");
    }
}
