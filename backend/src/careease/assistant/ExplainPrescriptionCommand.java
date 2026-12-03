package careease.assistant;

import careease.core.CareEaseSystem;
import careease.rx.Prescription;
import careease.rx.PrescriptionItem;

/** "Explain my prescription" - reads the simple instructions of the latest scanned prescription. */
public class ExplainPrescriptionCommand extends VoiceCommand {
    private static final String[] NONE = {
            "You have not scanned a prescription yet. Let's open the scanner.",
            "Anda belum mengimbas preskripsi. Mari buka pengimbas.",
            "您还没有扫描处方。我们打开扫描器吧。",
            "நீங்கள் இன்னும் மருந்துச்சீட்டை ஸ்கேன் செய்யவில்லை. ஸ்கேனரைத் திறப்போம்."};
    private static final String[] UNCLEAR = {
            "%s: this part is not clear. Please ask your pharmacist.",
            "%s: bahagian ini tidak jelas. Sila tanya ahli farmasi.",
            "%s：这部分不清楚，请询问药剂师。",
            "%s: இந்தப் பகுதி தெளிவாக இல்லை. உங்கள் மருந்தாளரிடம் கேளுங்கள்."};

    @Override
    public String intent() {
        return "EXPLAIN_PRESCRIPTION";
    }

    @Override
    protected String triggers() {
        return "prescription|explain|preskripsi|terang|处方|解释|மருந்துச்சீட்டு|விளக்க";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        Prescription p = system.latestPrescription();
        if (p == null) {
            return new AssistantReply(intent(), say(NONE, lang), "/medibridge/scan", null);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < p.getItemCount(); i++) {
            PrescriptionItem item = p.getItem(i);
            String simple = item.simplified(lang);
            if (sb.length() > 0) {
                sb.append(' ');
            }
            sb.append(simple == null
                    ? say(UNCLEAR, lang, item.getName())
                    : item.getName() + ": " + simple);
        }
        return new AssistantReply(intent(), sb.toString(), "/medibridge/scan?id=" + p.getId(), null);
    }
}
