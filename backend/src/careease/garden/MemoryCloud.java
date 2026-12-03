package careease.garden;

import java.time.LocalDateTime;

/** A Rainy Thought the person chose to keep. It floats over the garden as a soft glowing cloud until they delete it. */
public class MemoryCloud extends Keepsake {
    public static final int MAX_LENGTH = 300;

    public MemoryCloud(int id, LocalDateTime time, String text) {
        super(id, time, text);
    }

    @Override
    public String type() {
        return "CLOUD";
    }

    @Override
    public String shape() {
        return "CLOUD";
    }
}
