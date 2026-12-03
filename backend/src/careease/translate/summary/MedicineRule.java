package careease.translate.summary;

import careease.translate.Utterance;

import java.util.regex.Pattern;

/** Anything the doctor said about medicines. Kept word for word - CareEase never changes a dose. */
public class MedicineRule extends SummaryRule {
    private static final Pattern STRENGTH = Pattern.compile("\\d+(\\.\\d+)?\\s*(mg|mcg|ml|g|units?)\\b");

    @Override
    public String key() {
        return "MEDICINE";
    }

    @Override
    public String title(int lang) {
        return new String[] {"About your medicines", "Tentang ubat anda", "关于您的药物", "உங்கள் மருந்துகள் பற்றி"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"These are the doctor's exact words. Check with your pharmacist before changing anything.",
                "Ini kata-kata tepat doktor. Tanya ahli farmasi sebelum mengubah apa-apa.",
                "这是医生的原话。改变任何用药前请先咨询药剂师。",
                "இவை மருத்துவரின் சரியான வார்த்தைகள். எதையும் மாற்றும் முன் மருந்தாளரிடம் கேளுங்கள்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[] {"medicine", "medication", "tablet", "capsule", "pill", "dose", "ubat", "biji", "dos",
                "药", "片", "剂量", "மருந்", "மாத்திரை"};
    }

    @Override
    public boolean matches(Utterance u) {
        return super.matches(u) || (u.isDoctor() && !u.isQuestion() && STRENGTH.matcher(u.getOriginal().toLowerCase()).find());
    }
}
