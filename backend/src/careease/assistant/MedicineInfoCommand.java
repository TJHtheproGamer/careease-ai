package careease.assistant;

import careease.core.CareEaseSystem;
import careease.model.Medication;
import careease.rx.MedicineGuide;
import careease.rx.MedicineWarning;
import careease.rx.Patterns;

/**
 * "What is amlodipine for?", "Tell me about my medicines", "Check my medicines" - simple words about each
 * medicine from Java's built-in guide, and possible double doses or risky pairs to check with a pharmacist.
 * General information only: it never gives a dose and never says to start or stop anything.
 */
public class MedicineInfoCommand extends VoiceCommand {
    private static final String CHECK_WORDS = "check (all )?(my )?(medicines?|medications?|pills|meds|ubat)|interact|together|safe to take"
            + "|semak ubat|boleh makan (sekali|bersama)|一起吃|一起服用|能不能一起|சேர்த்து|ஒன்றாக";
    private static final String ABOUT_WORDS = "what (is|are) .{1,40} for|what('s| is) (it|this|that) for|about my (medicines?|pills|meds)"
            + "|ubat .{0,20}untuk apa|untuk apa|治什么|干什么用|有什么用|什么用的|எதற்கு";

    private static final String[] NONE_SAVED = {
            "You have no medicines saved yet. Add them in My medicines, and I can tell you about each one.",
            "Anda belum menyimpan sebarang ubat. Tambahkannya dalam Ubat saya, dan saya boleh terangkan setiap satu.",
            "您还没有保存任何药物。请在“我的药物”中添加，我就能逐一为您说明。",
            "நீங்கள் இன்னும் மருந்துகளைச் சேமிக்கவில்லை. என் மருந்துகளில் சேர்த்தால் ஒவ்வொன்றையும் விளக்குவேன்.",
    };
    private static final String[] ALL_CLEAR = {
            "I checked your %d medicines against my simple guide and found nothing to worry about. Your pharmacist can do a full check.",
            "Saya telah menyemak %d ubat anda dengan panduan ringkas saya dan tiada apa yang membimbangkan. Ahli farmasi boleh membuat semakan penuh.",
            "我用简单指南检查了您的%d种药，没有发现需要担心的地方。药剂师可以为您做全面检查。",
            "உங்கள் %d மருந்துகளை என் எளிய வழிகாட்டியுடன் சரிபார்த்தேன், கவலைப்பட எதுவும் இல்லை. முழுமையான சரிபார்ப்பை மருந்தாளர் செய்வார்.",
    };
    private static final String[] FOUND = {
            "I found %d thing(s) worth asking your pharmacist about. ",
            "Saya jumpa %d perkara yang elok ditanya kepada ahli farmasi. ",
            "我发现%d点值得问问药剂师。",
            "மருந்தாளரிடம் கேட்க வேண்டிய %d விஷயம் கண்டேன். ",
    };

    @Override
    public String intent() {
        return "MEDICINE_INFO";
    }

    @Override
    protected String triggers() {
        return CHECK_WORDS + "|" + ABOUT_WORDS;
    }

    @Override
    public boolean matches(String lower) {
        return super.matches(lower) || MedicineGuide.nameIn(lower) != null;
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        String named = MedicineGuide.nameIn(lower);
        if (named != null && !Patterns.find(lower, CHECK_WORDS)) {
            return reply(MedicineGuide.explain(capital(named), lang));
        }
        int count = system.getMedications().size();
        if (count == 0) {
            return reply(say(NONE_SAVED, lang));
        }
        if (Patterns.find(lower, CHECK_WORDS)) {
            MedicineWarning[] warnings = system.checkMyMedicines();
            if (warnings.length == 0) {
                return reply(say(ALL_CLEAR, lang, count));
            }
            StringBuilder sb = new StringBuilder(say(FOUND, lang, warnings.length));
            for (int i = 0; i < warnings.length && i < 3; i++) {
                sb.append(warnings[i].text(lang)).append(' ');
            }
            return reply(sb.toString().trim());
        }
        // "what are my medicines for?": a few words on each, one by one
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < count && i < 4; i++) {
            Medication m = system.getMedications().get(i);
            sb.append(MedicineGuide.explain(m.getName(), lang)).append(' ');
        }
        return reply(sb.toString().trim());
    }

    private AssistantReply reply(String text) {
        return new AssistantReply(intent(), text, "/medibridge/reminders", null);
    }

    private static String capital(String s) {
        return s.isEmpty() ? s : Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}
