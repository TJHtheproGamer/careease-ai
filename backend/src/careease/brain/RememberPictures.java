package careease.brain;

/** Remember: look at a few pictures, they hide, then tap the one you saw. Trains short-term memory. */
public class RememberPictures extends BrainGame {
    private static final String[] NAMES = {"Remember", "Ingat", "记一记", "நினைவில் வை"};
    private static final String[] SKILLS = {"Memory", "Ingatan", "记忆", "நினைவாற்றல்"};

    @Override public String key() { return "REMEMBER"; }
    @Override public String name(int lang) { return NAMES[lang]; }
    @Override public String skill(int lang) { return SKILLS[lang]; }

    @Override
    public BrainRound makeRound(int level, Dice dice) {
        int seen = level + 1;          // 2, 3 or 4 pictures to remember
        int options = level == 1 ? 3 : 4;
        String[] all = Pictures.pickAny(seen + options - 1, dice);
        String[] shown = new String[seen];
        for (int i = 0; i < seen; i++) {
            shown[i] = all[i];
        }
        String right = shown[dice.next(seen)];
        String[] choices = new String[options];
        choices[0] = right;
        for (int i = 1; i < options; i++) {
            choices[i] = all[seen + i - 1];
        }
        int answer = place(choices, right, dice);
        return new BrainRound("REMEMBER", shown, "", choices, answer, 3 + level * 2);
    }
}
