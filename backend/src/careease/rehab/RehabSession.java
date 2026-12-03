package careease.rehab;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** One finished RehabVision practice, saved in rehab_sessions.txt. */
public class RehabSession {
    private final int id;
    private final String exerciseKey;
    private final LocalDateTime startedAt;
    private final int seconds;
    private final int reps;
    private final int targetReps;
    private final int fastReps;
    private final int partialReps;
    private final int bestAngle;   // -1 when never measured
    private final String source;   // CAMERA or SIMULATED
    private final int goodFormPercent; // -1 when not measured (older lines)

    public RehabSession(int id, String exerciseKey, LocalDateTime startedAt, int seconds, int reps, int targetReps,
                        int fastReps, int partialReps, int bestAngle, String source) {
        this(id, exerciseKey, startedAt, seconds, reps, targetReps, fastReps, partialReps, bestAngle, source, -1);
    }

    public RehabSession(int id, String exerciseKey, LocalDateTime startedAt, int seconds, int reps, int targetReps,
                        int fastReps, int partialReps, int bestAngle, String source, int goodFormPercent) {
        this.id = id;
        this.exerciseKey = exerciseKey;
        this.startedAt = startedAt;
        this.seconds = seconds;
        this.reps = reps;
        this.targetReps = targetReps;
        this.fastReps = fastReps;
        this.partialReps = partialReps;
        this.bestAngle = bestAngle;
        this.source = source;
        this.goodFormPercent = goodFormPercent;
    }

    public int getId() { return id; }
    public String getExerciseKey() { return exerciseKey; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public int getReps() { return reps; }
    public int getTargetReps() { return targetReps; }
    public String getSource() { return source; }

    public int getGoodFormPercent() { return goodFormPercent; }

    /** id|exercise|startedAt|seconds|reps|targetReps|fastReps|partialReps|bestAngle|source|goodFormPercent */
    public String toLine() {
        return id + "|" + exerciseKey + "|" + startedAt + "|" + seconds + "|" + reps + "|" + targetReps + "|" + fastReps
                + "|" + partialReps + "|" + bestAngle + "|" + source + "|" + goodFormPercent;
    }

    public static RehabSession fromLine(String[] f) {
        return new RehabSession(Integer.parseInt(f[0]), f[1], LocalDateTime.parse(f[2]), Integer.parseInt(f[3]),
                Integer.parseInt(f[4]), Integer.parseInt(f[5]), Integer.parseInt(f[6]), Integer.parseInt(f[7]),
                Integer.parseInt(f[8]), f[9], f.length > 10 ? Integer.parseInt(f[10]) : -1);
    }

    public void toJson(JsonBuilder j, String exerciseName) {
        j.beginObject().field("id", id).field("exercise", exerciseKey).field("exerciseName", exerciseName)
                .field("startedAt", startedAt.toString()).field("seconds", seconds).field("reps", reps)
                .field("targetReps", targetReps).field("fastReps", fastReps).field("partialReps", partialReps)
                .key("bestAngle").raw(bestAngle < 0 ? "null" : String.valueOf(bestAngle))
                .field("source", source).key("goodFormPercent").raw(goodFormPercent < 0 ? "null" : String.valueOf(goodFormPercent))
                .endObject();
    }
}
