package careease.brain;

/** The pictures the brain games use: everyday things in groups, so no reading is needed to play. */
public final class Pictures {
    public static final String[] FRUIT = {"🍎", "🍌", "🍇", "🍊", "🍓", "🍐", "🍒", "🍍", "🍉", "🍋"};
    public static final String[] ANIMALS = {"🐶", "🐱", "🐰", "🐮", "🐘", "🐔", "🐟", "🐦", "🐴", "🐑"};
    public static final String[] VEHICLES = {"🚗", "🚌", "🚲", "🚂", "🚢", "✈️", "🚕", "🚜"};
    public static final String[] PLANTS = {"🌻", "🌹", "🌷", "🌸", "🌵", "🌲", "🌴", "🍀"};
    public static final String[] HOME = {"☕", "🔑", "📞", "⏰", "👓", "💡", "📺", "✂️"};

    public static final String[][] GROUPS = {FRUIT, ANIMALS, VEHICLES, PLANTS, HOME};

    private Pictures() {
    }

    /** n different pictures from one group, in random order. */
    public static String[] pick(String[] group, int n, Dice dice) {
        String[] copy = new String[group.length];
        for (int i = 0; i < group.length; i++) {
            copy[i] = group[i];
        }
        dice.shuffle(copy);
        String[] out = new String[n];
        for (int i = 0; i < n; i++) {
            out[i] = copy[i];
        }
        return out;
    }

    /** n different pictures taken from all groups together. */
    public static String[] pickAny(int n, Dice dice) {
        int total = 0;
        for (String[] g : GROUPS) {
            total += g.length;
        }
        String[] all = new String[total];
        int k = 0;
        for (String[] g : GROUPS) {
            for (String s : g) {
                all[k++] = s;
            }
        }
        return pick(all, n, dice);
    }

    /** True when the picture is in the list. */
    public static boolean contains(String[] list, String picture) {
        for (String s : list) {
            if (s.equals(picture)) {
                return true;
            }
        }
        return false;
    }
}
