package careease.assistant;

import careease.core.CareEaseSystem;
import careease.rx.Patterns;
import careease.translate.Glossary;
import careease.translate.MedicalTerm;

/**
 * "What is a painkiller?", "apa itu demam", "骨折是什么意思", "explain hypertension" - explains a medical word from
 * Java's glossary and opens the Term simplifier on that word, with its picture story.
 * Questions about the person's own things ("explain my prescription", "my allergies") are left to the other commands.
 */
public class TermCommand extends VoiceCommand {
    private static final String ASKING = "what('s| is| are| does)|\\bmeans?\\b|meaning|explain|define|tell me about|what about"
            + "|apa itu|apakah|maksud|erti|terangkan|什么是|是什么|什么意思|意思|解释|என்ன|அர்த்தம்|விளக்க";
    private static final String MINE = "\\bmy\\b|\\bsaya\\b|我的|என்\\b|என்னுடைய";
    private static final String[] MEANS = {"%s means: %s", "%s bermaksud: %s", "%s的意思是：%s", "%s என்றால்: %s"};

    @Override
    public String intent() {
        return "EXPLAIN_TERM";
    }

    @Override
    protected String triggers() {
        return ASKING;
    }

    /** A question about a word in the glossary, not about the person's own records. */
    @Override
    public boolean matches(String lower) {
        if (!Patterns.find(lower, ASKING) || Patterns.find(lower, MINE)) {
            return false;
        }
        return Glossary.find(lower, new MedicalTerm[1]) > 0;
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        MedicalTerm[] found = new MedicalTerm[Glossary.size()];
        int n = Glossary.find(lower, found);
        StringBuilder query = new StringBuilder();
        for (int i = 0; i < n; i++) {
            query.append(i == 0 ? "" : ", ").append(found[i].getTerm());
        }
        String text = say(MEANS, lang, found[0].getTerm(), found[0].plain(lang));
        return new AssistantReply(intent(), text, "/terms?q=" + query.toString().replace(" ", "%20"), null);
    }
}
