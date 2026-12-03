package careease.impact;

import careease.core.CareEaseSystem;
import careease.exception.InvalidInputException;
import careease.util.JsonBuilder;

/** The impact screen: the person's real numbers plus a clearly labelled projection for N people. */
public final class Impact {
    public static final int MIN_PEOPLE = 100;
    public static final int MAX_PEOPLE = 1000000;

    private static final ImpactMetric[] METRICS = { new TimeSavedMetric(), new ReportsMetric(), new RemindersMetric() };

    private Impact() {}

    public static int metricCount() { return METRICS.length; }

    public static ImpactMetric metric(int i) { return METRICS[i]; }

    public static void checkPeople(int people) throws InvalidInputException {
        if (people < MIN_PEOPLE || people > MAX_PEOPLE) {
            throw new InvalidInputException("people", "Choose between " + MIN_PEOPLE + " and " + MAX_PEOPLE + " people.");
        }
    }

    public static String json(CareEaseSystem s, int people, int lang) throws InvalidInputException {
        checkPeople(people);
        JsonBuilder j = new JsonBuilder().beginObject()
                .field("people", (long) people)
                .field("signedIn", s != null)
                .field("minPeople", (long) MIN_PEOPLE)
                .field("maxPeople", (long) MAX_PEOPLE)
                .field("estimate", TimeSavedMetric.pick(lang,
                        "Projected estimate, not measured results",
                        "Anggaran unjuran, bukan hasil sebenar",
                        "预测估算，并非实际测量结果",
                        "கணிக்கப்பட்ட மதிப்பீடு, அளவிடப்பட்ட முடிவு அல்ல"))
                .key("metrics").beginArray();
        for (int i = 0; i < METRICS.length; i++) {
            METRICS[i].toJson(j, s, people, lang);
        }
        return j.endArray().endObject().toString();
    }
}
