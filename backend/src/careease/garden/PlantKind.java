package careease.garden;

/**
 * Everything that can be planted. Some kinds are free from the start; others are unlocked once with flower tokens
 * (earned in Rainy Thoughts) and from a garden level. Unlocking never runs out or expires.
 */
public final class PlantKind {
    private static final PlantKind[] ALL = {
        new PlantKind("DAISY", false, 0, 1, new String[] {"Daisy", "Bunga daisi", "雏菊", "டெய்சி"}),
        new PlantKind("TULIP", false, 0, 1, new String[] {"Tulip", "Tulip", "郁金香", "துலிப்"}),
        new PlantKind("SUNFLOWER", false, 1, 1, new String[] {"Sunflower", "Bunga matahari", "向日葵", "சூரியகாந்தி"}),
        new PlantKind("ROSE", false, 1, 2, new String[] {"Rose", "Mawar", "玫瑰", "ரோஜா"}),
        new PlantKind("LAVENDER", false, 1, 2, new String[] {"Lavender", "Lavender", "薰衣草", "லாவெண்டர்"}),
        new PlantKind("LOTUS", false, 2, 3, new String[] {"Moon lotus", "Teratai bulan", "月光莲", "நிலா தாமரை"}),
        new PlantKind("BLOSSOM_TREE", true, 2, 3, new String[] {"Blossom tree", "Pokok bunga", "花树", "பூ மரம்"}),
        new PlantKind("FRUIT_TREE", true, 2, 4, new String[] {"Fruit tree", "Pokok buah", "果树", "பழ மரம்"}),
    };

    private final String key;
    private final boolean tree;
    private final int tokenCost;
    private final int minLevel;
    private final String[] names;

    private PlantKind(String key, boolean tree, int tokenCost, int minLevel, String[] names) {
        this.key = key;
        this.tree = tree;
        this.tokenCost = tokenCost;
        this.minLevel = minLevel;
        this.names = names;
    }

    public static int size() { return ALL.length; }
    public static PlantKind get(int i) { return ALL[i]; }

    public static PlantKind byKey(String key) {
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].key.equals(key)) {
                return ALL[i];
            }
        }
        return null;
    }

    public String getKey() { return key; }
    public boolean isTree() { return tree; }
    public int getTokenCost() { return tokenCost; }
    public int getMinLevel() { return minLevel; }
    public String name(int lang) { return names[lang]; }

    /** Free kinds are ready to plant from the first day. */
    public boolean freeFromStart() {
        return tokenCost == 0;
    }
}
