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

    private static final String ASKS_TAKEN = "forg[eo]t|not sure|remember|did i (take|have)|have i taken|took|taken"
            + "|lupa|tak ingat|sudah(kah)? (makan|ambil)|dah (makan|ambil)|忘|记得|吃了|吃过|மறந்து|எடுத்தேனா|எடுத்தேன்";
    private static final String[] TAKEN_TODAY = {
            "Today you have already taken: %s.", "Hari ini anda sudah ambil: %s.", "您今天已经吃了：%s。", "இன்று நீங்கள் ஏற்கனவே எடுத்தது: %s."};
    private static final String[] NOTHING_TAKEN = {
            "No dose is ticked as taken yet today.", "Belum ada dos yang ditanda sudah diambil hari ini.",
            "今天还没有记录已服的药。", "இன்று இன்னும் எந்த அளவும் எடுத்ததாகக் குறிக்கப்படவில்லை."};
    private static final String[] UNSURE = {
            "If you are not sure, do not take an extra dose. Ask your pharmacist first.",
            "Jika tidak pasti, jangan ambil dos tambahan. Tanya ahli farmasi dahulu.",
            "如果不确定，不要多吃一次，先问药剂师。",
            "உறுதியாகத் தெரியாவிட்டால் கூடுதல் அளவு எடுக்க வேண்டாம். முதலில் மருந்தாளரிடம் கேளுங்கள்."};

    @Override
    public String intent() {
        return "SHOW_REMINDERS";
    }

    @Override
    protected String triggers() {
        return "remind|medic|medicine|pill|dose|next|tablet|\\bmeds\\b|what (do i|should i) take|ubat|peringatan|药|提醒|மருந்து|நினைவூட்ட";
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
        // "I forgot if I took my pills" / "did I take my medicine?": say exactly what is already ticked off today
        if (doses.length > 0 && careease.rx.Patterns.find(lower, ASKS_TAKEN)) {
            StringBuilder taken = new StringBuilder();
            for (int i = 0; i < doses.length; i++) {
                if (doses[i].isTaken()) {
                    taken.append(taken.length() == 0 ? "" : ", ").append(doses[i].getMedication().getName())
                            .append(" (").append(doses[i].spokenTime()).append(")");
                }
            }
            String first = taken.length() == 0 ? say(NOTHING_TAKEN, lang) : say(TAKEN_TODAY, lang, taken);
            String rest = next == null ? say(DONE, lang) : say(NEXT, lang, pending, next.getMedication().getName(), next.spokenTime());
            return new AssistantReply(intent(), first + " " + rest + " " + say(UNSURE, lang), "/medibridge/reminders", null);
        }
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
