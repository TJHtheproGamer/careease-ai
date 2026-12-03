package careease.garden;

import careease.util.JsonBuilder;

import java.time.LocalDate;

/**
 * Something growing in the garden. Every water drop moves it on: seed -> sprout -> growing -> blooming.
 * Plants never wilt or die, however long the person is away.
 * File line: PLANT|id|kind|slot|water|bloomedOn
 *
 * Inheritance hierarchy: Plant <- Flower, Tree
 */
public abstract class Plant {
    public static final int SEED = 0, SPROUT = 1, GROWING = 2, BLOOM = 3;
    public static final String[] STAGE_KEYS = {"SEED", "SPROUT", "GROWING", "BLOOM"};
    private static final String[][] STAGE_NAMES = {
        {"Seed", "Sprout", "Growing", "Blooming"},
        {"Benih", "Tunas", "Sedang membesar", "Mekar"},
        {"种子", "嫩芽", "成长中", "开花"},
        {"விதை", "முளை", "வளர்கிறது", "மலர்கிறது"},
    };

    private final int id;
    private final PlantKind kind;
    private final int slot;
    private int water;
    private LocalDate bloomedOn;

    protected Plant(int id, PlantKind kind, int slot, int water, LocalDate bloomedOn) {
        this.id = id;
        this.kind = kind;
        this.slot = slot;
        this.water = water;
        this.bloomedOn = bloomedOn;
    }

    /** Drops this kind of plant needs to bloom. */
    public abstract int dropsToBloom();

    /** How many places the garden has for this kind of plant. */
    public abstract int slotCount();

    /** FLOWER or TREE. */
    public abstract String type();

    public int getId() { return id; }
    public PlantKind getKind() { return kind; }
    public int getSlot() { return slot; }
    public int getWater() { return water; }
    public LocalDate getBloomedOn() { return bloomedOn; }

    public boolean isBlooming() {
        return water >= dropsToBloom();
    }

    /** 0 seed, 1 sprout, 2 growing, 3 blooming; spread evenly over the drops this plant needs. */
    public int stage() {
        if (water <= 0) {
            return SEED;
        }
        if (isBlooming()) {
            return BLOOM;
        }
        return Math.min(GROWING, 1 + (water - 1) * 2 / Math.max(1, dropsToBloom() - 1));
    }

    /** Gives one drop. Returns true when this drop made it bloom. */
    public boolean water(LocalDate today) {
        if (isBlooming()) {
            return false;
        }
        water++;
        if (isBlooming()) {
            bloomedOn = today;
            return true;
        }
        return false;
    }

    public String toLine() {
        return "PLANT|" + id + "|" + kind.getKey() + "|" + slot + "|" + water + "|" + (bloomedOn == null ? "-" : bloomedOn.toString());
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("id", id).field("type", type()).field("kind", kind.getKey()).field("name", kind.name(lang))
                .field("slot", slot).field("water", water).field("dropsToBloom", dropsToBloom())
                .field("stage", STAGE_KEYS[stage()]).field("stageName", STAGE_NAMES[lang][stage()])
                .field("bloomedOn", bloomedOn == null ? null : bloomedOn.toString()).endObject();
    }

    /** Factory: a tree kind becomes a Tree, everything else a Flower. */
    public static Plant create(int id, PlantKind kind, int slot, int water, LocalDate bloomedOn) {
        return kind.isTree() ? new Tree(id, kind, slot, water, bloomedOn) : new Flower(id, kind, slot, water, bloomedOn);
    }

    public static Plant fromLine(String[] f) {
        PlantKind kind = PlantKind.byKey(f[2]);
        if (kind == null) {
            throw new IllegalArgumentException("Unknown plant " + f[2]);
        }
        return create(Integer.parseInt(f[1]), kind, Integer.parseInt(f[3]), Integer.parseInt(f[4]),
                "-".equals(f[5]) ? null : LocalDate.parse(f[5]));
    }
}
