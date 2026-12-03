package careease.rx;

/**
 * Something worth checking with a pharmacist about two of the person's medicines. CareEase never tells anyone
 * to stop, change or add a medicine; every warning ends by sending them to their pharmacist or doctor.
 *
 * Inheritance hierarchy: MedicineWarning <- DuplicateWarning, InteractionWarning
 */
public abstract class MedicineWarning {
    private static final String[] CHECK = {
            "Please check with your pharmacist or doctor. Do not stop any medicine on your own.",
            "Sila semak dengan ahli farmasi atau doktor anda. Jangan berhenti makan ubat sendiri.",
            "请向药剂师或医生确认。不要自己停药。",
            "உங்கள் மருந்தாளர் அல்லது மருத்துவரிடம் சரிபார்க்கவும். நீங்களாக எந்த மருந்தையும் நிறுத்த வேண்டாம்.",
    };

    protected final String first;
    protected final String second;

    protected MedicineWarning(String first, String second) {
        this.first = first;
        this.second = second;
    }

    /** "DUPLICATE" or "INTERACTION". */
    public abstract String type();

    /** Why the two are worth checking, in plain words (without the closing advice). */
    protected abstract String reason(int lang);

    public String getFirst() { return first; }
    public String getSecond() { return second; }

    /** The full sentence: the two names, why, and "check with your pharmacist". */
    public String text(int lang) {
        int l = lang >= 0 && lang < CHECK.length ? lang : 0;
        return first + " + " + second + ": " + reason(l) + " " + CHECK[l];
    }
}
