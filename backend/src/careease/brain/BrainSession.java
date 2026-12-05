package careease.brain;

import careease.exception.CareEaseException;
import careease.exception.InvalidInputException;
import careease.exception.NotFoundException;
import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** A brain game being played: its questions, which one is showing, and how many were right so far. */
public class BrainSession {
    private final BrainGame game;
    private final int level;
    private final BrainRound[] rounds;
    private final LocalDateTime startedAt;
    private int current;
    private int correct;

    public BrainSession(BrainGame game, int level, Dice dice, LocalDateTime startedAt) {
        this.game = game;
        this.level = Math.max(BrainGame.MIN_LEVEL, Math.min(BrainGame.MAX_LEVEL, level));
        this.startedAt = startedAt;
        rounds = new BrainRound[game.roundsPerGame()];
        for (int i = 0; i < rounds.length; i++) {
            rounds[i] = game.makeRound(this.level, dice);
        }
    }

    public BrainGame getGame() { return game; }
    public int getLevel() { return level; }
    public int getCorrect() { return correct; }
    public int getTotal() { return rounds.length; }
    public int getCurrentIndex() { return current; }
    public LocalDateTime getStartedAt() { return startedAt; }

    public boolean isFinished() {
        return current >= rounds.length;
    }

    public BrainRound currentRound() throws NotFoundException {
        if (isFinished()) {
            throw new NotFoundException("This game is already finished.");
        }
        return rounds[current];
    }

    /** Checks the tapped choice, moves to the next question and returns true when it was right. */
    public boolean answer(int choice) throws CareEaseException {
        BrainRound r = currentRound();
        if (choice < 0 || choice >= r.getChoices().length) {
            throw new InvalidInputException("choice", "Please tap one of the pictures.");
        }
        boolean right = choice == r.getAnswer();
        if (right) {
            correct++;
        }
        current++;
        return right;
    }

    /** Game, level, question number and the question itself. */
    public void toJson(JsonBuilder j, int lang) throws NotFoundException {
        j.beginObject().field("game", game.key()).field("name", game.name(lang)).field("level", level)
                .field("index", current).field("total", rounds.length).field("correct", correct).key("round");
        currentRound().toJson(j);
        j.endObject();
    }
}
