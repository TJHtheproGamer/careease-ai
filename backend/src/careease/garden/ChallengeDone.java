package careease.garden;

import careease.util.JsonBuilder;

import java.time.LocalDateTime;

/** Today's small positive challenge was done (for example "Step outside and look at the sky"). */
public class ChallengeDone extends WellbeingEntry {
    private final int challenge;

    public ChallengeDone(int id, LocalDateTime time, boolean rewarded, int challenge) {
        super(id, time, rewarded);
        this.challenge = challenge;
    }

    @Override
    public String type() {
        return "CHALLENGE";
    }

    @Override
    public String activityTitle() {
        return "Daily challenge: " + PositiveChallenge.text(challenge, 0);
    }

    @Override
    protected String extraFields() {
        return String.valueOf(challenge);
    }

    @Override
    protected void extraJson(JsonBuilder j, int lang) {
        j.field("challenge", PositiveChallenge.text(challenge, lang));
    }

    static ChallengeDone read(int id, LocalDateTime time, boolean rewarded, String[] f) {
        return new ChallengeDone(id, time, rewarded, Integer.parseInt(f[4]));
    }
}
