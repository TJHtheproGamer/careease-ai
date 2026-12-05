package careease.brain;

/** Every brain game CareEase offers, in the order they appear on screen. */
public final class BrainGames {
    private static final BrainGame[] ALL = {new RememberPictures(), new OddOneOut(), new CountPictures(), new WhatComesNext()};

    private BrainGames() {
    }

    public static int size() {
        return ALL.length;
    }

    public static BrainGame get(int i) {
        return ALL[i];
    }

    /** The game with this key, or null. */
    public static BrainGame byKey(String key) {
        for (BrainGame g : ALL) {
            if (g.key().equals(key)) {
                return g;
            }
        }
        return null;
    }
}
