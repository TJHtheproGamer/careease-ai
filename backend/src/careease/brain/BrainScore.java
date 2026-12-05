package careease.brain;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** One finished brain game, saved in brain_games.txt. */
public class BrainScore {
    private final int id;
    private final String gameKey;
    private final int level;
    private final LocalDateTime playedAt;
    private final int seconds;
    private final int correct;
    private final int total;

    public BrainScore(int id, String gameKey, int level, LocalDateTime playedAt, int seconds, int correct, int total) {
        this.id = id;
        this.gameKey = gameKey;
        this.level = level;
        this.playedAt = playedAt;
        this.seconds = seconds;
        this.correct = correct;
        this.total = total;
    }

    public int getId() { return id; }
    public String getGameKey() { return gameKey; }
    public int getLevel() { return level; }
    public LocalDateTime getPlayedAt() { return playedAt; }
    public int getCorrect() { return correct; }
    public int getTotal() { return total; }

    /** 1 to 3 stars: 3 for all or all but one right, 2 for at least half, otherwise 1 for playing. */
    public int stars() {
        if (correct >= total - 1) {
            return 3;
        }
        return correct * 2 >= total ? 2 : 1;
    }

    /** id|game|level|playedAt|seconds|correct|total */
    public String toLine() {
        return id + "|" + gameKey + "|" + level + "|" + playedAt + "|" + seconds + "|" + correct + "|" + total;
    }

    public static BrainScore fromLine(String[] f) {
        return new BrainScore(Integer.parseInt(f[0]), f[1], Integer.parseInt(f[2]), LocalDateTime.parse(f[3]),
                Integer.parseInt(f[4]), Integer.parseInt(f[5]), Integer.parseInt(f[6]));
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("game", gameKey).field("level", level).field("playedAt", playedAt.toString())
                .field("correct", correct).field("total", total).field("stars", stars()).endObject();
    }
}
