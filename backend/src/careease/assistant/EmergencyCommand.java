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
                + "|அவசரம்|ஆம்புலன்ஸ்|என்னைக் காப்பாற்று";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) throws CareEaseException {
        system.setElderlyMode(true);
        return new AssistantReply(intent(), say(TEXT, lang), "/emergency", "EMERGENCY_MODE");
    }
}
