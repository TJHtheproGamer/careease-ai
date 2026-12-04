package careease.assistant;

import careease.core.CareEaseSystem;
import careease.rx.Patterns;

/** "Open the scanner", "show my lab report", "take me to my family", "go home" - moves to any screen of the website. */
public class OpenPageCommand extends VoiceCommand {
    // parallel arrays: words that name a page, its address, and its name in each language (most specific first)
    private static final String[] WORDS = {
            "medibridge",
            "mind (and |& )?motion|minda",
            "scan|camera|photo|imbas|扫描|拍照|ஸ்கேன்",
            "report|laporan|报告|化验|அறிக்கை",
            "\\bterms?\\b|\\bwords?\\b|dictionary|simplif|translat|istilah|perkataan|terjemah|术语|词语|翻译|சொல்",
            "family|caregiver|carer|guardian|\\bsons?\\b|daughter|keluarga|penjaga|\\banak\\b|家人|家属|监护|子女|குடும்ப|பாதுகாவல",
            "profile|my name|allerg|blood type|profil|alahan|个人资料|过敏|血型|சுயவிவர|ஒவ்வாமை",
            "exercise|rehab|physio|senaman|运动|康复|உடற்பயிற்சி",
            "garden|breath|relax|calm|taman|tenang|花园|呼吸|放松|தோட்ட|சுவாச",
            "setting|accessib|dark mode|tetapan|设置|无障碍|அமைப்பு",
            "kitchen|cook|recipe|meal plan|shopping list|grocer|dapur|masak|resipi|senarai belian|厨房|做饭|煮饭|食谱|菜单|买菜|购物清单|சமையல்|சமைக்க",
            "home|dashboard|to-?do|utama|主页|首页|முகப்பு"};
    private static final String[] PATHS = {"/medibridge", "/mind-motion", "/medibridge/scan", "/medibridge/report", "/terms",
            "/medibridge/family", "/profile", "/mind-motion/rehab", "/mind-motion/garden", "/accessibility", "/mind-motion/kitchen", "/dashboard"};
    private static final int HOME = 11;
    private static final String[][] NAMES = {
            {"MediBridge", "Mind & Motion", "the prescription scanner", "the report explainer", "the term simplifier",
                    "your family and caregivers", "your health profile", "RehabVision exercises", "MindGarden", "accessibility settings", "the Healthy Kitchen", "your home screen"},
            {"MediBridge", "Mind & Motion", "pengimbas preskripsi", "penerang laporan", "penerang istilah",
                    "keluarga dan penjaga anda", "profil kesihatan anda", "senaman RehabVision", "MindGarden", "tetapan kebolehcapaian", "Dapur Sihat", "skrin utama"},
            {"MediBridge", "Mind & Motion", "处方扫描", "报告解释", "术语解释",
                    "您的家人和照顾者", "您的健康资料", "RehabVision 运动", "MindGarden", "无障碍设置", "健康厨房", "主页"},
            {"MediBridge", "Mind & Motion", "மருந்துச்சீட்டு ஸ்கேனர்", "அறிக்கை விளக்கி", "சொல் விளக்கி",
                    "உங்கள் குடும்பம் மற்றும் பராமரிப்பாளர்கள்", "உங்கள் சுகாதார சுயவிவரம்", "RehabVision பயிற்சிகள்", "MindGarden", "அணுகல் அமைப்புகள்", "ஆரோக்கிய சமையலறை", "முகப்புத் திரை"}};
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
        return new AssistantReply(intent(), say(OPENING, lang, NAMES[lang][HOME]), PATHS[HOME], null);
    }
}
