package careease.translate.summary;

import careease.translate.Utterance;

/** What the patient told the doctor (symptoms, worries), so nothing is forgotten at the next visit. */
public class PatientReportRule extends SummaryRule {
    @Override
    public String key() {
        return "YOU_SAID";
    }

    @Override
    public String title(int lang) {
        return new String[] {"What you told the doctor", "Apa yang anda beritahu doktor", "您告诉医生的事",
                "நீங்கள் மருத்துவரிடம் சொன்னவை"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Tell the doctor at your next visit if anything has changed.",
                "Beritahu doktor pada lawatan seterusnya jika ada perubahan.", "如果情况有变化，下次就诊时请告诉医生。",
                "ஏதேனும் மாறினால் அடுத்த வருகையில் மருத்துவரிடம் சொல்லுங்கள்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[0];
    }

    @Override
    public boolean matches(Utterance u) {
        return !u.isDoctor() && !u.isQuestion();
    }
}
