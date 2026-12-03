package careease.store;

import careease.garden.Decoration;
import careease.garden.Flower;
import careease.garden.Plant;
import careease.garden.PlantKind;
import careease.garden.Tree;

/**
 * garden.txt: the person's garden - seeds, water drops, flower tokens, growth points, unlocked plants,
 * decorations and every plant. Nothing here ever decreases by itself: plants never wilt, levels never drop.
 */
public class GardenPlot extends TextFileStore {
    public static final int MAX_PLANTS = Flower.SLOTS + Tree.SLOTS;

    private int seeds, drops, tokens, growth, blooms;
    private String rewardedWeek = "-";
    private String[] unlocked = new String[PlantKind.size()];
    private int unlockedCount;
    private String[] decorations = new String[Decoration.KEYS.length];
    private boolean[] shown = new boolean[Decoration.KEYS.length];
    private int decorationCount;
    private Plant[] plants = new Plant[MAX_PLANTS];
    private int plantCount;
    private int nextPlantId = 1;

    public GardenPlot(String folder) {
        super(folder + "/garden.txt");
    }

    public int getSeeds() { return seeds; }
    public int getDrops() { return drops; }
    public int getTokens() { return tokens; }
    public int getGrowth() { return growth; }
    public int getBlooms() { return blooms; }
    public String getRewardedWeek() { return rewardedWeek; }

    public void addSeeds(int n) { seeds += n; }
    public void addDrops(int n) { drops += n; }
    public void addTokens(int n) { tokens += n; }
    public void addGrowth(int n) { growth += n; }
    public void addBloom() { blooms++; }
    public void setRewardedWeek(String week) { rewardedWeek = week; }

    public int plantCount() { return plantCount; }
    public Plant plant(int i) { return plants[i]; }
    public int newPlantId() { return nextPlantId++; }

    public void addPlant(Plant p) {
        plants[plantCount++] = p;
    }

    public Plant findPlant(int id) {
        for (int i = 0; i < plantCount; i++) {
            if (plants[i].getId() == id) {
                return plants[i];
            }
        }
        return null;
    }

    /** First free place for a flower (tree = false) or a tree, or -1 when that part of the garden is full. */
    public int freeSlot(boolean tree) {
        int slots = tree ? Tree.SLOTS : Flower.SLOTS;
        for (int s = 0; s < slots; s++) {
            boolean taken = false;
            for (int i = 0; i < plantCount; i++) {
                if (plants[i].getKind().isTree() == tree && plants[i].getSlot() == s) {
                    taken = true;
                }
            }
            if (!taken) {
                return s;
            }
        }
        return -1;
    }

    public boolean isUnlocked(String kind) {
        for (int i = 0; i < unlockedCount; i++) {
            if (unlocked[i].equals(kind)) {
                return true;
            }
        }
        PlantKind k = PlantKind.byKey(kind);
        return k != null && k.freeFromStart();
    }

    public void unlock(String kind) {
        if (!isUnlocked(kind) && unlockedCount < unlocked.length) {
            unlocked[unlockedCount++] = kind;
        }
    }

    public int decorationCount() { return decorationCount; }
    public String decoration(int i) { return decorations[i]; }
    public boolean isShown(int i) { return shown[i]; }

    public boolean hasDecoration(String key) {
        return decorationIndex(key) >= 0;
    }

    private int decorationIndex(String key) {
        for (int i = 0; i < decorationCount; i++) {
            if (decorations[i].equals(key)) {
                return i;
            }
        }
        return -1;
    }

    /** Adds the next decoration not owned yet (shown at once); returns its key, or null when all are owned. */
    public String addNextDecoration() {
        for (int k = 0; k < Decoration.KEYS.length; k++) {
            if (!hasDecoration(Decoration.KEYS[k])) {
                decorations[decorationCount] = Decoration.KEYS[k];
                shown[decorationCount] = true;
                decorationCount++;
                return Decoration.KEYS[k];
            }
        }
        return null;
    }

    /** Shows or hides an owned decoration. Returns false if it is not owned. */
    public boolean setShown(String key, boolean show) {
        int i = decorationIndex(key);
        if (i < 0) {
            return false;
        }
        shown[i] = show;
        return true;
    }

    @Override
    protected String header() {
        return "# STATE|seeds|drops|tokens|growth|blooms|rewardedWeek|unlocked,kinds|DECORATION:1(shown) ...   PLANT|id|kind|slot|water|bloomedOn";
    }

    @Override
    protected void clear() {
        seeds = drops = tokens = growth = blooms = 0;
        rewardedWeek = "-";
        unlocked = new String[PlantKind.size()];
        unlockedCount = 0;
        decorations = new String[Decoration.KEYS.length];
        shown = new boolean[Decoration.KEYS.length];
        decorationCount = 0;
        plants = new Plant[MAX_PLANTS];
        plantCount = 0;
        nextPlantId = 1;
    }

    @Override
    protected void readRecord(String[] f) {
        if ("STATE".equals(f[0])) {
            seeds = Integer.parseInt(f[1]);
            drops = Integer.parseInt(f[2]);
            tokens = Integer.parseInt(f[3]);
            growth = Integer.parseInt(f[4]);
            blooms = Integer.parseInt(f[5]);
            rewardedWeek = f[6];
            String[] kinds = f.length > 7 && !f[7].isEmpty() ? f[7].split(",") : new String[0];
            for (int i = 0; i < kinds.length; i++) {
                if (PlantKind.byKey(kinds[i]) != null) {
                    unlock(kinds[i]);
                }
            }
            String[] decor = f.length > 8 && !f[8].isEmpty() ? f[8].split(",") : new String[0];
            for (int i = 0; i < decor.length && decorationCount < decorations.length; i++) {
                String[] kv = decor[i].split(":");
                if (Decoration.index(kv[0]) >= 0 && !hasDecoration(kv[0])) {
                    decorations[decorationCount] = kv[0];
                    shown[decorationCount] = kv.length < 2 || !"0".equals(kv[1]);
                    decorationCount++;
                }
            }
        } else if ("PLANT".equals(f[0]) && plantCount < MAX_PLANTS) {
            Plant p = Plant.fromLine(f);
            nextPlantId = Math.max(nextPlantId, p.getId() + 1);
            addPlant(p);
        }
    }

    @Override
    protected int writeRecords(String[] out) {
        StringBuilder kinds = new StringBuilder();
        for (int i = 0; i < unlockedCount; i++) {
            kinds.append(i > 0 ? "," : "").append(unlocked[i]);
        }
        StringBuilder decor = new StringBuilder();
        for (int i = 0; i < decorationCount; i++) {
            decor.append(i > 0 ? "," : "").append(decorations[i]).append(shown[i] ? ":1" : ":0");
        }
        out[0] = "STATE|" + seeds + "|" + drops + "|" + tokens + "|" + growth + "|" + blooms + "|" + rewardedWeek + "|" + kinds + "|" + decor;
        for (int i = 0; i < plantCount; i++) {
            out[i + 1] = plants[i].toLine();
        }
        return plantCount + 1;
    }

    @Override
    protected int recordCapacity() {
        return plantCount + 1;
    }
}
