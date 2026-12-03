package careease.assistant;

import careease.core.CareEaseSystem;
import careease.exception.CareEaseException;
import careease.rx.Patterns;

/** "Make the text bigger" / "Turn off elderly mode" - switches Elderly Mode by voice. */
public class AccessibilityCommand extends VoiceCommand {
    private static final String[] ON = {"Elderly Mode is on. Text and buttons are bigger now.",
            "Mod Warga Emas dihidupkan. Teks dan butang lebih besar sekarang.", "已开启长者模式，文字和按钮都变大了。",
            "முதியோர் பயன்முறை இயக்கப்பட்டது. எழுத்துகளும் பொத்தான்களும் பெரிதாகிவிட்டன."};
    private static final String[] OFF = {"Elderly Mode is off.", "Mod Warga Emas dimatikan.", "已关闭长者模式。", "முதியோர் பயன்முறை நிறுத்தப்பட்டது."};

    @Override
    public String intent() {
        return "ELDERLY_MODE";
    }

    @Override
    protected String triggers() {
        return "elderly mode|senior mode|(bigger|larger|big|large|smaller) (text|font|words|letters|buttons)|(text|font|words|letters|buttons|it|everything) (bigger|larger|smaller)"
                + "|mod warga emas|besarkan (teks|tulisan|huruf)|长者模式|大字|放大字|முதியோர் பயன்முறை|பெரிய எழுத்து";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) throws CareEaseException {
        boolean off = Patterns.find(lower, "\\b(off|disable|stop|normal|smaller)\\b|matikan|关闭|关掉|நிறுத்து");
        system.setElderlyMode(!off);
        return new AssistantReply(intent(), say(off ? OFF : ON, lang), null, off ? "elderlyOff" : "elderlyOn");
    }
}
