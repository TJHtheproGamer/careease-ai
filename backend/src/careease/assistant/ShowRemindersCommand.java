package careease.assistant;

import careease.core.CareEaseSystem;
import careease.core.DoseEntry;

/** "Show my medication reminders" / "What is my next medicine?" */
public class ShowRemindersCommand extends VoiceCommand {
    private static final String[] NEXT = {
            "You have %d doses left today. Next: %s at %s.",
            "Anda ada %d dos lagi hari ini. Seterusnya: %s pada %s.",
            "今天还有%d次药要吃。下一次：%s，%s。",
            "இன்று இன்னும் %d அளவுகள் உள்ளன. அடுத்தது: %s, %s."};
    private static final String[] DONE = {
            "You have taken all your medicine for today. Well done!",
            "Anda sudah mengambil semua ubat hari ini. Syabas!",
            "今天的药都吃完了，做得好！",
            "இன்றைய அனைத்து மருந்துகளையும் எடுத்துவிட்டீர்கள். நன்று!"};
    private static final String[] NONE = {
            "You have no medicine reminders yet.", "Anda belum ada peringatan ubat.", "您还没有服药提醒。", "உங்களுக்கு இன்னும் மருந்து நினைவூட்டல்கள் இல்லை."};

    @Override
    public String intent() {
        return "SHOW_REMINDERS";
    }

    @Override
    protected String triggers() {
        return "remind|medic|medicine|pill|dose|next|ubat|peringatan|药|提醒|மருந்து|நினைவூட்ட";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        DoseEntry[] doses = system.todaySchedule();
        int pending = 0;
        DoseEntry next = null;
        for (int i = 0; i < doses.length; i++) {
            if (!doses[i].isTaken()) {
                pending++;
                if (next == null) {
                    next = doses[i];
                }
            }
        }
        String text;
        if (doses.length == 0) {
            text = say(NONE, lang);
        } else if (next == null) {
            text = say(DONE, lang);
        } else {
            text = say(NEXT, lang, pending, next.getMedication().getName(), next.spokenTime());
        }
        return new AssistantReply(intent(), text, "/medibridge/reminders", null);
    }
}
