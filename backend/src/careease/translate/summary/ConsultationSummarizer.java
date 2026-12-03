package careease.translate.summary;

import careease.translate.Consultation;
import careease.translate.Glossary;
import careease.translate.MedicalTerm;
import careease.translate.Utterance;
import careease.util.JsonBuilder;

/**
 * Builds the consultation summary with Java rules: every sentence goes into the first section whose rule
 * matches (polymorphic {@link SummaryRule#matches}), and medical words used in the visit are explained from
 * the glossary. Sentences are quoted exactly; nothing is invented.
 */
public class ConsultationSummarizer {
    private final SummaryRule[] rules = {
        new WarningRule(), new TestRule(), new FollowUpRule(), new MedicineRule(), new LifestyleRule(),
        new PatientQuestionRule(), new PatientReportRule(), new DoctorNoteRule(),
    };

    /** Index of the section each sentence belongs to, or -1. */
    public int[] sort(Consultation c) {
        int[] section = new int[c.size()];
        for (int i = 0; i < c.size(); i++) {
            section[i] = -1;
            for (int r = 0; r < rules.length; r++) {
                if (rules[r].matches(c.get(i))) {
                    section[i] = r;
                    break;
                }
            }
        }
        return section;
    }

    public String sectionKey(int index) {
        return rules[index].key();
    }

    public void toJson(Consultation c, int lang, boolean aiLive, JsonBuilder j) {
        int[] section = sort(c);
        int untranslated = 0;
        StringBuilder all = new StringBuilder();
        for (int i = 0; i < c.size(); i++) {
            Utterance u = c.get(i);
            all.append(u.getOriginal()).append('\n');
            if (u.getTranslated() != null) {
                all.append(u.getTranslated()).append('\n');
            }
            if ("NONE".equals(u.getMethod())) {
                untranslated++;
            }
        }
        j.beginObject().field("consultationId", c.getId()).field("title", c.title())
                .field("startedAt", c.getStartedAt().toString()).field("utteranceCount", c.size())
                .field("untranslatedCount", untranslated);
        j.key("sections").beginArray();
        for (int r = 0; r < rules.length; r++) {
            boolean any = false;
            for (int i = 0; i < section.length; i++) {
                if (section[i] != r) {
                    continue;
                }
                if (!any) {
                    j.beginObject().field("key", rules[r].key()).field("title", rules[r].title(lang))
                            .field("tip", rules[r].tip(lang)).key("items").beginArray();
                    any = true;
                }
                Utterance u = c.get(i);
                String shown = u.textIn(lang);
                j.beginObject().field("speaker", u.getSpeaker()).field("text", shown)
                        .field("original", shown.equals(u.getOriginal()) ? null : u.getOriginal())
                        .field("method", u.getMethod()).endObject();
            }
            if (any) {
                j.endArray().endObject();
            }
        }
        j.endArray();
        MedicalTerm[] found = new MedicalTerm[Glossary.size()];
        int n = Glossary.find(all.toString(), found);
        j.key("terms").beginArray();
        for (int i = 0; i < n; i++) {
            found[i].toJson(j, lang);
        }
        j.endArray();
        j.field("aiLive", aiLive).field("aiSummary", c.getAiSummary()).endObject();
    }
}
