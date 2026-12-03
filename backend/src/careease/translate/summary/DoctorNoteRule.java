package careease.translate.summary;

import careease.translate.Utterance;

/** Everything else the doctor told the patient (not questions). Checked last. */
public class DoctorNoteRule extends SummaryRule {
    @Override
    public String key() {
        return "NOTES";
    }

    @Override
    public String title(int lang) {
        return new String[] {"What the doctor told you", "Apa yang doktor beritahu", "医生告诉您的事", "மருத்துவர் சொன்னவை"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Ask your doctor if anything here is unclear.", "Tanya doktor jika ada yang kurang jelas.",
                "如有不清楚的地方，请问医生。", "ஏதேனும் புரியவில்லை என்றால் மருத்துவரிடம் கேளுங்கள்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[0];
    }

    @Override
    public boolean matches(Utterance u) {
        return u.isDoctor() && !u.isQuestion();
    }
}
