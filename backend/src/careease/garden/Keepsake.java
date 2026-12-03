package careease.garden;

import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/**
 * Something personal the person chose to keep in their garden. Only kept when they ask, and they can delete it.
 * File line: TYPE|id|time|text|shape
 *
 * Inheritance hierarchy: Keepsake <- GardenMemory, MemoryCloud
 */
public abstract class Keepsake {
    private final int id;
    private final LocalDateTime time;
    private final String text;

    protected Keepsake(int id, LocalDateTime time, String text) {
        this.id = id;
        this.time = time;
        this.text = text;
    }

    public int getId() { return id; }
    public LocalDateTime getTime() { return time; }
    public String getText() { return text; }

    /** MEMORY or CLOUD. */
    public abstract String type();

    /** How it appears in the garden: STONE, FLOWER, LANTERN or CLOUD. */
    public abstract String shape();

    public String toLine() {
        return type() + "|" + id + "|" + time + "|" + TextFile.encode(text) + "|" + shape();
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("type", type()).field("shape", shape()).field("text", text)
                .field("time", time.toString()).endObject();
    }

    /** Factory: rebuilds the right subclass from a file line. */
    public static Keepsake fromLine(String[] f) {
        int id = Integer.parseInt(f[1]);
        LocalDateTime time = LocalDateTime.parse(f[2]);
        String text = TextFile.decode(f[3]);
        switch (f[0]) {
            case "MEMORY": return new GardenMemory(id, time, text, f[4]);
            case "CLOUD": return new MemoryCloud(id, time, text);
            default: throw new IllegalArgumentException("Unknown keepsake " + f[0]);
        }
    }
}
