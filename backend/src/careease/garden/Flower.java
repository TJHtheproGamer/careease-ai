package careease.garden;

import java.time.LocalDate;

/** A flower: 3 drops from seed to bloom, 12 places along the path and the flower beds. */
public class Flower extends Plant {
    public static final int DROPS = 3;
    public static final int SLOTS = 12;

    public Flower(int id, PlantKind kind, int slot, int water, LocalDate bloomedOn) {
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
        return "FLOWER";
    }
}
