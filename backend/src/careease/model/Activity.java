package careease.model;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;
import java.time.ZoneId;

/** One short, non-sensitive line for the "Recent activity" feed, e.g. "Took Metformin". */
public class Activity {
    public static final String MEDICATION = "MEDICATION";
    public static final String PRESCRIPTION = "PRESCRIPTION";
    public static final String TRANSLATION = "TRANSLATION";
    public static final String REHAB = "REHAB";
    public static final String WELLBEING = "WELLBEING";
    public static final String ACCESSIBILITY = "ACCESSIBILITY";
    public static final String ASSISTANT = "ASSISTANT";
    public static final String CARE = "CARE";
    public static final String REPORT = "REPORT";
    public static final String FOOD = "FOOD";
    public static final String BRAIN = "BRAIN";

    private final int id;
    private final String type;
    private final String title;
    private final LocalDateTime time;

    public Activity(int id, String type, String title, LocalDateTime time) {
        this.id = id;
        this.type = type;
        this.title = title;
        this.time = time;
    }

    public int getId() { return id; }
    public String getType() { return type; }
    public String getTitle() { return title; }
    public LocalDateTime getTime() { return time; }

    /** File format: id|type|title|yyyy-mm-ddThh:mm:ss */
    public String toLine() {
        return id + "|" + type + "|" + title + "|" + time;
    }

    public static Activity fromLine(String[] f) {
        return new Activity(Integer.parseInt(f[0]), f[1], f[2], LocalDateTime.parse(f[3]));
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("type", type).field("title", title)
                .field("occurredAt", time.atZone(ZoneId.systemDefault()).toInstant().toString()).endObject();
    }
}
