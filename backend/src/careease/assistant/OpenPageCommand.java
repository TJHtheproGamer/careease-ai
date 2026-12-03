package careease.assistant;

import careease.core.CareEaseSystem;
import careease.rx.Patterns;

/** "Open the scanner", "go home", "translate", "exercise", "garden" - moves to another screen. */
public class OpenPageCommand extends VoiceCommand {
    // parallel arrays: words that name a page, its address, and its name in each language
    private static final String[] WORDS = {
            "scan|camera|photo|imbas|扫描|拍照|ஸ்கேன்",
            "translat|doctor|terjemah|翻译|医生|மொழிபெயர்",
            "exercise|rehab|physio|senaman|运动|康复|உடற்பயிற்சி",
            "garden|breath|relax|taman|花园|呼吸|தோட்ட|சுவாச",
            "home|dashboard|utama|主页|首页|முகப்பு",
            "setting|accessib|tetapan|设置|无障碍|அமைப்பு"};
    private static final String[] PATHS = {"/medibridge/scan", "/translate", "/mind-motion/rehab", "/mind-motion/garden", "/dashboard", "/accessibility"};
    private static final String[][] NAMES = {
            {"the prescription scanner", "MediTranslate", "RehabVision", "MindGarden", "your home screen", "accessibility settings"},
            {"pengimbas preskripsi", "MediTranslate", "RehabVision", "MindGarden", "skrin utama", "tetapan kebolehcapaian"},
            {"处方扫描", "MediTranslate", "RehabVision", "MindGarden", "主页", "无障碍设置"},
            {"மருந்துச்சீட்டு ஸ்கேனர்", "MediTranslate", "RehabVision", "MindGarden", "முகப்புத் திரை", "அணுகல் அமைப்புகள்"}};
    private static final String[] OPENING = {"Opening %s.", "Membuka %s.", "正在打开%s。", "%s திறக்கப்படுகிறது."};

    @Override
    public String intent() {
        return "OPEN_PAGE";
    }

    @Override
    protected String triggers() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < WORDS.length; i++) {
            sb.append(i == 0 ? "" : "|").append(WORDS[i]);
        }
        return sb.toString();
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        for (int i = 0; i < WORDS.length; i++) {
            if (Patterns.find(lower, WORDS[i])) {
                return new AssistantReply(intent(), say(OPENING, lang, NAMES[lang][i]), PATHS[i], null);
            }
        }
        return new AssistantReply(intent(), say(OPENING, lang, NAMES[lang][4]), PATHS[4], null);
    }
}
