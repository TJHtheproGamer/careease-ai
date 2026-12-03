package careease.garden;

import careease.store.GardenJournal;
import careease.store.GardenPlot;
import careease.store.KeepsakeBox;
import careease.util.JsonBuilder;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.IsoFields;

/**
 * MindGarden's game rules and the JSON the screens draw from. Rewards come only from finished activities:
 * a check-in gives a seed, breathing gives 2 water drops, a Rainy Thought gives a flower token, the daily challenge
 * gives a drop, and 5 activities in a week (any days) give a special decoration. Nothing is ever taken away.
 */
public final class Garden {
    public static final int CHECKIN_SEEDS = 1;
    public static final int BREATH_DROPS = 2, BREATH_REWARDS_PER_DAY = 3;
    public static final int THOUGHT_TOKENS = 1, THOUGHT_REWARDS_PER_DAY = 2;
    public static final int CHALLENGE_DROPS = 1;
    public static final int WEEK_GOAL = 5;
    public static final int SCENE_KEEPSAKES = 10;

    private Garden() {
    }

    public static int level(GardenPlot plot) {
        return GardenLevel.forGrowth(plot.getGrowth());
    }

    public static LocalDate weekStart(LocalDate day) {
        return day.with(DayOfWeek.MONDAY);
    }

    public static String weekKey(LocalDate day) {
        return day.get(IsoFields.WEEK_BASED_YEAR) + "-W" + day.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR);
    }

    public static int activitiesThisWeek(GardenJournal journal, LocalDate today) {
        return journal.countBetween(null, weekStart(today), today);
    }

    /** Milo's greeting when the garden opens: sleepy late at night, a warm "welcome back" after a break. */
    public static String greeting(GardenJournal journal, LocalDate today, int hour) {
        if (hour >= 22 || hour < 6) {
            return "NIGHT";
        }
        LocalDate last = journal.lastDay();
        return last != null && last.isBefore(today.minusDays(3)) ? "RETURN" : "WELCOME";
    }

    public static void toJson(GardenJournal journal, GardenPlot plot, KeepsakeBox keepsakes, LocalDate today, int hour,
                              int lang, GardenEvent event, JsonBuilder j) {
        int level = level(plot);
        j.beginObject().field("level", level).field("levelName", GardenLevel.name(level, lang)).field("growth", plot.getGrowth())
                .field("levelStartsAt", GardenLevel.NEEDS[level - 1]).field("nextLevelAt", GardenLevel.nextAt(level))
                .field("seeds", plot.getSeeds()).field("drops", plot.getDrops()).field("tokens", plot.getTokens())
                .field("blooms", plot.getBlooms());

        j.key("plants").beginArray();
        for (int i = 0; i < plot.plantCount(); i++) {
            plot.plant(i).toJson(j, lang);
        }
        j.endArray();

        j.key("kinds").beginArray();
        for (int i = 0; i < PlantKind.size(); i++) {
            PlantKind k = PlantKind.get(i);
            j.beginObject().field("key", k.getKey()).field("name", k.name(lang)).field("tree", k.isTree())
                    .field("tokenCost", k.getTokenCost()).field("minLevel", k.getMinLevel())
                    .field("unlocked", plot.isUnlocked(k.getKey())).field("levelReached", level >= k.getMinLevel()).endObject();
        }
        j.endArray();
        j.field("freeFlowerSlots", plot.freeSlot(false) >= 0).field("freeTreeSlots", plot.freeSlot(true) >= 0);

        j.key("decorations").beginArray();
        for (int i = 0; i < plot.decorationCount(); i++) {
            j.beginObject().field("key", plot.decoration(i)).field("name", Decoration.name(plot.decoration(i), lang))
                    .field("shown", plot.isShown(i)).endObject();
        }
        j.endArray();

        j.key("keepsakes").beginArray();
        for (int i = keepsakes.size() - 1; i >= Math.max(0, keepsakes.size() - SCENE_KEEPSAKES); i--) {
            keepsakes.get(i).toJson(j);
        }
        j.endArray();

        CheckIn checkIn = (CheckIn) journal.findOn("CHECKIN", today);
        int challenge = PositiveChallenge.forDay(today);
        j.key("today").beginObject().key("checkIn");
        if (checkIn == null) {
            j.nullValue();
        } else {
            checkIn.toJson(j, lang);
        }
        j.field("needsSupport", checkIn != null && checkIn.needsSupport())
                .field("breathingRewardsLeft", Math.max(0, BREATH_REWARDS_PER_DAY - journal.rewardedOn("BREATHING", today)))
                .field("thoughtRewardsLeft", Math.max(0, THOUGHT_REWARDS_PER_DAY - journal.rewardedOn("THOUGHT", today)))
                .field("challenge", PositiveChallenge.text(challenge, lang))
                .field("challengeDone", journal.findOn("CHALLENGE", today) != null).endObject();

        j.key("week").beginObject().field("done", Math.min(WEEK_GOAL, activitiesThisWeek(journal, today))).field("goal", WEEK_GOAL)
                .field("rewarded", weekKey(today).equals(plot.getRewardedWeek())).endObject();

        j.key("emotions").beginArray();
        for (int i = 0; i < Emotion.KEYS.length; i++) {
            j.beginObject().field("key", Emotion.KEYS[i]).field("name", Emotion.name(Emotion.KEYS[i], lang)).endObject();
        }
        j.endArray();

        String moment = greeting(journal, today, hour);
        j.key("milo").beginObject().field("moment", moment).field("look", Milo.look(moment)).field("line", Milo.say(moment, lang)).endObject();
        j.key("event");
        if (event == null) {
            j.nullValue();
        } else {
            event.toJson(j, lang);
        }
        j.endObject();
    }

    /** "My emotional journey": counts and the last 7 days. Descriptive only - no scores, labels or assessments. */
    public static void journeyJson(GardenJournal journal, GardenPlot plot, KeepsakeBox keepsakes, LocalDate today, int lang, JsonBuilder j) {
        int level = level(plot);
        j.beginObject().key("days").beginArray();
        for (int d = 6; d >= 0; d--) {
            LocalDate day = today.minusDays(d);
            CheckIn c = (CheckIn) journal.findOn("CHECKIN", day);
            j.beginObject().field("date", day.toString()).field("emotion", c == null ? null : c.getEmotion())
                    .field("emotionName", c == null ? null : Emotion.name(c.getEmotion(), lang))
                    .field("activities", journal.countBetween(null, day, day)).endObject();
        }
        j.endArray();

        j.key("feelings").beginArray();
        LocalDate from = today.minusDays(29);
        for (int i = 0; i < Emotion.KEYS.length; i++) {
            int n = 0;
            for (int e = 0; e < journal.size(); e++) {
                WellbeingEntry w = journal.get(e);
                if (w instanceof CheckIn && !w.getDate().isBefore(from) && ((CheckIn) w).getEmotion().equals(Emotion.KEYS[i])) {
                    n++;
                }
            }
            j.beginObject().field("key", Emotion.KEYS[i]).field("name", Emotion.name(Emotion.KEYS[i], lang)).field("count", n).endObject();
        }
        j.endArray();

        int breathSeconds = 0;
        for (int e = 0; e < journal.size(); e++) {
            if (journal.get(e) instanceof BreathingSession) {
                breathSeconds += ((BreathingSession) journal.get(e)).seconds();
            }
        }
        j.key("totals").beginObject().field("checkIns", journal.countOf("CHECKIN")).field("breathing", journal.countOf("BREATHING"))
                .field("breathingMinutes", (breathSeconds + 30) / 60).field("thoughts", journal.countOf("THOUGHT"))
                .field("challenges", journal.countOf("CHALLENGE")).field("memories", keepsakes.countOf("MEMORY"))
                .field("clouds", keepsakes.countOf("CLOUD")).field("blooms", plot.getBlooms()).field("plants", plot.plantCount())
                .field("level", level).field("levelName", GardenLevel.name(level, lang)).field("growth", plot.getGrowth())
                .field("nextLevelAt", GardenLevel.nextAt(level)).endObject();

        LocalDate monday = weekStart(today);
        j.key("thisWeek").beginObject().field("activities", journal.countBetween(null, monday, today))
                .field("checkIns", journal.countBetween("CHECKIN", monday, today))
                .field("breathing", journal.countBetween("BREATHING", monday, today))
                .field("thoughts", journal.countBetween("THOUGHT", monday, today))
                .field("challenges", journal.countBetween("CHALLENGE", monday, today)).endObject();

        j.key("entries").beginArray();
        for (int i = journal.size() - 1; i >= Math.max(0, journal.size() - 40); i--) {
            journal.get(i).toJson(j, lang);
        }
        j.endArray().endObject();
    }
}
