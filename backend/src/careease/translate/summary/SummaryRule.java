package careease.translate.summary;

import careease.translate.Utterance;

/**
 * Decides whether a sentence from the visit belongs in one section of the consultation summary.
 * The summary only sorts what was actually said; it never adds or rewrites medical advice.
 *
 * Inheritance hierarchy: SummaryRule <- WarningRule, MedicineRule, TestRule, FollowUpRule, LifestyleRule,
 * PatientQuestionRule, PatientReportRule, DoctorNoteRule
 */
public abstract class SummaryRule {
    /** Section id, e.g. "MEDICINE". */
    public abstract String key();

    /** Section heading in the given language (index = Lang.EN..Lang.TA). */
    public abstract String title(int lang);

    /** A short reminder shown under the heading. */
    public abstract String tip(int lang);

    /** Lower-case words (any language) that put a sentence in this section. */
    protected abstract String[] keywords();

    /** Most sections are about what the doctor said. */
    protected boolean doctorOnly() {
        return true;
    }

    public boolean matches(Utterance u) {
        if (doctorOnly() && !u.isDoctor()) {
            return false;
        }
        if (u.isDoctor() && u.isQuestion()) {
            return false; // the doctor's questions are not instructions
        }
        String text = (u.getOriginal() + " " + (u.getTranslated() == null ? "" : u.getTranslated())).toLowerCase();
        String[] words = keywords();
        for (int i = 0; i < words.length; i++) {
            if (text.contains(words[i])) {
                return true;
            }
        }
        return false;
    }
}
