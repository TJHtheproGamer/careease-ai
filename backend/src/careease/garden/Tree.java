package careease.garden;

import java.time.LocalDate;

/** A tree grows slower than a flower (5 drops) and the garden has room for 3 of them on the hills. */
public class Tree extends Plant {
    public static final int DROPS = 5;
    public static final int SLOTS = 3;

    public Tree(int id, PlantKind kind, int slot, int water, LocalDate bloomedOn) {
        super(id, kind, slot, water, bloomedOn);
    }

    @Override
    public int dropsToBloom() {
        return DROPS;
    }

    @Override
    public int slotCount() {
        return SLOTS;
    }

    @Override
    public String type() {
        return "TREE";
    }
}
