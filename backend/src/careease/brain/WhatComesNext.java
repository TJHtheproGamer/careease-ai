package careease.brain;

/** What comes next: a row of pictures repeats a pattern; pick the picture that comes next. Trains patterns. */
public class WhatComesNext extends BrainGame {
    private static final String[] NAMES = {"What comes next?", "Apa seterusnya?", "下一个是什么？", "அடுத்தது என்ன?"};
    private static final String[] SKILLS = {"Patterns", "Corak", "规律", "வடிவங்கள்"};

    @Override public String key() { return "NEXT"; }
    @Override public String name(int lang) { return NAMES[lang]; }
    @Override public String skill(int lang) { return SKILLS[lang]; }

    @Override
    public BrainRound makeRound(int level, Dice dice) {
        // level 1: A B A B ..., level 2: A B C or A A B, level 3: A B B C or A B C D
        String[] unit;
        String[] fresh = Pictures.pickAny(5, dice);
        if (level == 1) {
            unit = new String[] {fresh[0], fresh[1]};
        } else if (level == 2) {
            unit = dice.next(2) == 0 ? new String[] {fresh[0], fresh[1], fresh[2]} : new String[] {fresh[0], fresh[0], fresh[1]};
        } else {
            unit = dice.next(2) == 0 ? new String[] {fresh[0], fresh[1], fresh[1], fresh[2]} : new String[] {fresh[0], fresh[1], fresh[2], fresh[3]};
        }
        int shown = unit.length * 2 + dice.next(unit.length);
        String[] row = new String[shown];
        for (int i = 0; i < shown; i++) {
            row[i] = unit[i % unit.length];
        }
        String right = unit[shown % unit.length];
        // choices: the pictures in the pattern plus one that is not, without repeats
        int n = level == 1 ? 3 : 4;
        String[] choices = new String[n];
        int k = 0;
        for (String u : unit) {
            if (k < n && !Pictures.contains(slice(choices, k), u)) {
                choices[k++] = u;
            }
        }
        for (int i = 4; k < n; i--) {
            if (!Pictures.contains(slice(choices, k), fresh[i])) {
                choices[k++] = fresh[i];
            }
        }
        int answer = place(choices, right, dice);
        return new BrainRound("NEXT", row, "", choices, answer, 0);
    }

    private static String[] slice(String[] a, int n) {
        String[] out = new String[n];
        for (int i = 0; i < n; i++) {
            out[i] = a[i];
        }
        return out;
    }
}
