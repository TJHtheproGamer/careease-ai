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
        return "\\b(took|taken|have taken|i take)\\b|sudah (makan|ambil|minum)|吃了|服了|吃过|எடுத்தேன்|எடுத்துவிட்டேன்";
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
