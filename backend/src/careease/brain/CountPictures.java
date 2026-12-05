package careease.brain;

/** Count: how many of one picture are in the grid? Trains focus and attention. */
public class CountPictures extends BrainGame {
    private static final String[] NAMES = {"Count", "Kira", "数一数", "எண்ணுங்கள்"};
    private static final String[] SKILLS = {"Focus", "Tumpuan", "专注", "கவனம்"};

    @Override public String key() { return "COUNT"; }
    @Override public String name(int lang) { return NAMES[lang]; }
    @Override public String skill(int lang) { return SKILLS[lang]; }

    @Override
    public BrainRound makeRound(int level, Dice dice) {
        int cells = level == 1 ? 6 : level == 2 ? 9 : 12;
        int count = level == 1 ? dice.between(1, 4) : level == 2 ? dice.between(2, 6) : dice.between(3, 8);
        // harder levels mix in look-alikes from the same group
        String[] group = Pictures.GROUPS[dice.next(Pictures.GROUPS.length)];
        String[] picked = Pictures.pick(group, 3, dice);
        String target = picked[0];
        String[] others = level == 1 ? Pictures.pick(Pictures.GROUPS[(indexOf(group) + 1) % Pictures.GROUPS.length], 2, dice)
                : new String[] {picked[1], picked[2]};
        String[] grid = new String[cells];
        for (int i = 0; i < cells; i++) {
            grid[i] = i < count ? target : others[dice.next(others.length)];
        }
        dice.shuffle(grid);
        // three number buttons: the right count and two near it (never below 1)
        int low = Math.max(1, count - dice.between(1, 2));
        if (low == count) {
            low = count + 2;
        }
        String[] choices = {String.valueOf(count), String.valueOf(low), String.valueOf(count + 1 == low ? count + 3 : count + 1)};
        int answer = place(choices, String.valueOf(count), dice);
        return new BrainRound("COUNT", grid, target, choices, answer, 0);
    }

    private static int indexOf(String[] group) {
        for (int i = 0; i < Pictures.GROUPS.length; i++) {
            if (Pictures.GROUPS[i] == group) {
                return i;
            }
        }
        return 0;
    }
}
