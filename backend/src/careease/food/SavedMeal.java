package careease.food;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** One checked meal kept in meal_checks.txt, so the person can see if their meals get better over time. */
public class SavedMeal {
    private final int id;
    private final LocalDateTime time;
    private final String keys;
    private final int stars;

    public SavedMeal(int id, LocalDateTime time, String keys, int stars) {
        this.id = id;
        this.time = time;
        this.keys = keys;
        this.stars = stars;
    }

    public int getId() { return id; }
    public LocalDateTime getTime() { return time; }
    public String getKeys() { return keys; }
    public int getStars() { return stars; }

    /** id|time|keys|stars */
    public String toLine() {
        return id + "|" + time + "|" + keys + "|" + stars;
    }

    public static SavedMeal fromLine(String[] f) {
        return new SavedMeal(Integer.parseInt(f[0]), LocalDateTime.parse(f[1]), f[2], Integer.parseInt(f[3]));
    }

    /** Time, stars and the food pictures. */
    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("time", time.toString()).field("stars", stars).key("pictures").beginArray();
        String[] parts = keys.split(",");
        for (String k : parts) {
            MealFood f = MealFoods.byKey(k);
            if (f != null) {
                j.value(f.picture());
            }
        }
        j.endArray().endObject();
    }
}
