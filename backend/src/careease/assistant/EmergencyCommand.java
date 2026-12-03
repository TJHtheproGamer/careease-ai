package careease.assistant;

import careease.core.CareEaseSystem;
import careease.exception.CareEaseException;

/**
 * "Emergency" / "Help me" / "救命" - opens Emergency Mode straight away (call 999, family, the emergency card).
 * Tried before HelpCommand, because "help me" is a call for help, not a question about the app.
 */
public class EmergencyCommand extends VoiceCommand {
    private static final String[] TEXT = {
            "Opening Emergency Mode. If this is serious, call 999 now.",
            "Membuka Mod Kecemasan. Jika serius, hubungi 999 sekarang.",
            "正在打开紧急模式。如果情况严重，请立即拨打 999。",
            "அவசரப் பயன்முறையைத் திறக்கிறேன். தீவிரமாக இருந்தால், இப்போதே 999 அழையுங்கள்."};

    @Override
    public String intent() {
        return "EMERGENCY";
    }

    @Override
    protected String triggers() {
        return "emergency|help me|ambulance|call 999|sos\\b|kecemasan|tolong saya|ambulans|救命|急救|紧急|叫救护车"
                // a fall or chest pain said in everyday words opens the emergency screen too
                + "|\\bi (fell|have fallen)\\b|fell down|can'?t breathe|cannot breathe|chest pain|saya jatuh|sesak nafas|sakit dada"
                + "|摔倒|胸口痛|胸痛|喘不过气|அவசர|ஆம்புலன்ஸ்|விழுந்துவிட்டேன்"
                + "|அவசரம்|ஆம்புலன்ஸ்|என்னைக் காப்பாற்று"
                // stroke signs (face, arm, speech), fainting and sudden confusion
                + "|stroke|face (is )?droop|mouth (is )?droop|slurred|can'?t (speak|talk) properly|can'?t move my (arm|leg)"
                + "|(arm|leg|side) (is |feels )?(weak|numb)|numb on one side|fainted|passed out|blacked out"
                + "|(very|so|suddenly) confused|don'?t know where i am|chest (is )?(tight|pressure)"
                + "|strok|muka senget|mulut senget|pelat tiba-tiba|tangan lemah|kebas sebelah|pengsan|tiba-tiba keliru"
                + "|中风|脸歪|嘴歪|口齿不清|说话不清|手脚无力|半边麻|晕倒|昏倒|突然糊涂|胸闷"
                + "|பக்கவாதம்|முகம் கோணல்|பேச்சு குழறல்|மயக்கம்|நெஞ்சு வலி";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) throws CareEaseException {
        system.setElderlyMode(true);
        return new AssistantReply(intent(), say(TEXT, lang), "/emergency", "EMERGENCY_MODE");
    }
}
