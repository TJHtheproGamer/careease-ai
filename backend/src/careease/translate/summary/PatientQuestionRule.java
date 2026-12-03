package careease.translate.summary;

import careease.translate.Utterance;

/** Questions the patient asked, so they can check each one was answered. */
public class PatientQuestionRule extends SummaryRule {
    @Override
    public String key() {
        return "QUESTIONS";
    }

    @Override
    public String title(int lang) {
        return new String[] {"Questions you asked", "Soalan yang anda tanya", "您问过的问题", "நீங்கள் கேட்ட கேள்விகள்"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"If any question was not answered, ask again or call the clinic.",
                "Jika ada soalan yang belum dijawab, tanya semula atau telefon klinik.", "如果有问题没有得到回答，请再问一次或致电诊所。",
                "ஏதேனும் கேள்விக்குப் பதில் கிடைக்கவில்லை என்றால், மீண்டும் கேளுங்கள் அல்லது மருத்துவமனையை அழையுங்கள்."}[lang];
    }

    @Override
    protected String[] keywords() {
        return new String[0];
    }

    @Override
    public boolean matches(Utterance u) {
        return !u.isDoctor() && u.isQuestion();
    }
}
