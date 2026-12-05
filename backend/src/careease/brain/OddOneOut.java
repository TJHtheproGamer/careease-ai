package careease.brain;

/** Odd one out: all pictures are from one group except one. Tap the one that does not belong. Trains thinking. */
public class OddOneOut extends BrainGame {
    private static final String[] NAMES = {"Odd one out", "Mana yang lain", "找不同", "வேறுபட்டது எது"};
    private static final String[] SKILLS = {"Thinking", "Berfikir", "思考", "சிந்தனை"};

    @Override public String key() { return "ODD"; }
    @Override public String name(int lang) { return NAMES[lang]; }
    @Override public String skill(int lang) { return SKILLS[lang]; }

    @Override
    public BrainRound makeRound(int level, Dice dice) {
        int size = level + 3; // 4, 5 or 6 pictures
        int g = dice.next(Pictures.GROUPS.length);
        int other = (g + 1 + dice.next(Pictures.GROUPS.length - 1)) % Pictures.GROUPS.length;
        String[] same = Pictures.pick(Pictures.GROUPS[g], size - 1, dice);
        String odd = Pictures.pick(Pictures.GROUPS[other], 1, dice)[0];
        String[] choices = new String[size];
        for (int i = 0; i < size - 1; i++) {
            choices[i] = same[i];
        }
        choices[size - 1] = odd;
        int answer = place(choices, odd, dice);
        return new BrainRound("ODD", new String[0], "", choices, answer, 0);
    }
}
