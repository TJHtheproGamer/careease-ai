package careease.assistant;

import careease.core.CareEaseSystem;
import careease.core.DoseEntry;
import careease.exception.CareEaseException;

/** "I took my medicine" - marks the earliest dose that is due (or next upcoming) as taken. */
public class MarkTakenCommand extends VoiceCommand {
    private static final String[] DONE = {
            "Okay. I marked %s at %s as taken.",
            "Baik. Saya tandakan %s pada %s sebagai sudah diambil.",
            "好的，已将%s（%s）标记为已服用。",
            "சரி. %s (%s) எடுத்ததாகக் குறித்துவிட்டேன்."};
    private static final String[] NOTHING = {
            "There is no dose waiting right now.", "Tiada dos yang menunggu sekarang.", "现在没有需要服用的药。", "இப்போது எடுக்க வேண்டிய அளவு எதுவும் இல்லை."};

    @Override
    public String intent() {
        return "MARK_TAKEN";
    }

    @Override
    protected String triggers() {
        return "\\b(took|taken|have taken|i take)\\b"
                // how people really say it: "I ate my pills", "dah makan ubat", "吃完药了"
                + "|\\b(ate|had|swallowed|finished) (my |the )?(pills?|medicines?|tablets?|meds)\\b"
                + "|(sudah|dah) (makan|ambil|minum)|吃了|服了|吃过|吃完|எடுத்தேன்|எடுத்துவிட்டேன்|சாப்பிட்டேன்";
    }

    /**
     * A question ("what should I take?", "have I taken my medicine?", "sudahkah saya makan ubat?") must never tick
     * off a dose: older people often check before they take something. Questions go on to ShowReminders instead.
     */
    @Override
    public boolean matches(String lower) {
        if (careease.rx.Patterns.find(lower, "\\?|？|^(what|when|which|how|have i|did i|do i|should i|shall i|can i|is it)\\b"
                + "|^(apa|bila|perlukah|sudahkah|dah ke)\\b|\\b(ke|kah)\\s*$|吗|嗎|几点|什么时候|சாப்பிட்டேனா|எடுத்தேனா|எப்போது"
                // "I forgot if I took my pills": unsure is not the same as taken
                + "|forg[eo]t|not sure|don'?t remember|can'?t remember|lupa|tak ingat|tidak ingat|tidak pasti"
                + "|忘了|忘记|不记得|记不得|不确定|மறந்து|நினைவில்லை")) {
            return false;
        }
        return super.matches(lower);
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) throws CareEaseException {
        DoseEntry[] doses = system.todaySchedule();
        DoseEntry target = null;
        for (int i = 0; i < doses.length && target == null; i++) {
            if (doses[i].isDue()) {
                target = doses[i];
            }
        }
        for (int i = 0; i < doses.length && target == null; i++) {
            if (!doses[i].isTaken()) {
                target = doses[i];
            }
        }
        if (target == null) {
            return new AssistantReply(intent(), say(NOTHING, lang), "/medibridge/reminders", null);
        }
        system.markTaken(target.getReminder().getId(), true);
        return new AssistantReply(intent(), say(DONE, lang, target.getMedication().getName(), target.spokenTime()),
                "/medibridge/reminders", null);
    }
}
