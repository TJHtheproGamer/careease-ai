package careease.translate;

import careease.util.JsonBuilder;

/** Result of the term simplifier: glossary matches (Java) and, only if none matched and AI is on, an AI explanation. */
public class TermLookup {
    private final MedicalTerm[] terms;
    private final int count;
    private final String aiExplanation;

    public TermLookup(MedicalTerm[] terms, int count, String aiExplanation) {
        this.terms = terms;
        this.count = count;
        this.aiExplanation = aiExplanation;
    }

    public int getCount() { return count; }
    public String getAiExplanation() { return aiExplanation; }

    public void toJson(JsonBuilder j, int lang, boolean aiLive) {
        j.beginObject().key("terms").beginArray();
        for (int i = 0; i < count; i++) {
            terms[i].toJson(j, lang);
        }
        j.endArray().field("aiExplanation", aiExplanation).field("aiLive", aiLive).endObject();
    }
}
