package careease.store;

import careease.brain.BrainGame;
import careease.brain.BrainScore;

import java.time.LocalDate;

/** brain_games.txt: finished brain games, oldest first. When full the oldest is dropped. */
public class BrainLog extends TextFileStore {
    public static final int MAX = 300;

    private BrainScore[] items = new BrainScore[MAX];
    private int count;
    private int nextId = 1;

    public BrainLog(String folder) {
        super(folder + "/brain_games.txt");
    }

    public int newId() { return nextId++; }
    public int size() { return count; }

    public void add(BrainScore s) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = s;
    }

    /** Newest first. */
    public BrainScore newest(int index) {
        return items[count - 1 - index];
    }

    /** The most recent score for this game, or null if it was never played. */
    public BrainScore lastOf(String gameKey) {
        for (int i = count - 1; i >= 0; i--) {
            if (items[i].getGameKey().equals(gameKey)) {
                return items[i];
            }
        }
        return null;
    }

    /** Most stars ever earned in this game (0 when never played). */
    public int bestStars(String gameKey) {
        int best = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].getGameKey().equals(gameKey)) {
                best = Math.max(best, items[i].stars());
            }
        }
        return best;
    }

    /** Games finished on this day. */
    public int countOn(LocalDate day) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            if (items[i].getPlayedAt().toLocalDate().equals(day)) {
                n++;
            }
        }
        return n;
    }

    /**
     * Days in a row with at least one game, counting back from today (or from yesterday when nothing was played yet
     * today, so the streak is not lost before the day is over).
     */
    public int streak(LocalDate today) {
        LocalDate day = countOn(today) > 0 ? today : today.minusDays(1);
        int days = 0;
        while (days < 366 && countOn(day) > 0) {
            days++;
            day = day.minusDays(1);
        }
        return days;
    }

    /**
     * The level to play next: one harder after 4 or 5 right, one easier after 2 or fewer, otherwise the same.
     * A game never played starts easy.
     */
    public int suggestedLevel(String gameKey) {
        BrainScore last = lastOf(gameKey);
        if (last == null) {
            return BrainGame.MIN_LEVEL;
        }
        int level = last.getLevel();
        if (last.getCorrect() * 5 >= last.getTotal() * 4) {
            level++;
        } else if (last.getCorrect() * 5 <= last.getTotal() * 2) {
            level--;
        }
        return Math.max(BrainGame.MIN_LEVEL, Math.min(BrainGame.MAX_LEVEL, level));
    }

    @Override
    protected String header() {
        return "# id|game|level|playedAt|seconds|correct|total";
    }

    @Override
    protected void clear() {
        items = new BrainScore[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        BrainScore s = BrainScore.fromLine(f);
        nextId = Math.max(nextId, s.getId() + 1);
        add(s);
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = items[i].toLine();
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
