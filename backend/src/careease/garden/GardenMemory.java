package careease.garden;

import java.time.LocalDateTime;

/** A Garden Memory such as "Today, I gave myself time to rest." It glows in the garden as a stone, flower or lantern. */
public class GardenMemory extends Keepsake {
    public static final String[] SHAPES = {"STONE", "FLOWER", "LANTERN"};
    public static final int MAX_LENGTH = 200;

    private final String shape;

    public GardenMemory(int id, LocalDateTime time, String text, String shape) {
        super(id, time, text);
        this.shape = isShape(shape) ? shape : "STONE";
    }

    public static boolean isShape(String s) {
        for (int i = 0; i < SHAPES.length; i++) {
            if (SHAPES[i].equals(s)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public String type() {
        return "MEMORY";
    }

    @Override
    public String shape() {
        return shape;
    }
}
