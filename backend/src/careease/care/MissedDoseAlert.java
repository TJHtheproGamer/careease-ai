package careease.care;

import java.time.LocalDateTime;

/** A reminder was not acknowledged within the grace time. At most one per reminder per day. */
public class MissedDoseAlert extends CaregiverAlert {
    public static final int GRACE_MINUTES = 60;
    private static final String[] TEXT = {
        "%s has not confirmed taking %s (due at %s).",
        "%s belum mengesahkan pengambilan %s (sepatutnya pada %s).",
        "%s 还没有确认服用 %s（应在 %s 服用）。",
        "%s இன்னும் %s எடுத்ததை உறுதிப்படுத்தவில்லை (%s மணிக்கு எடுக்க வேண்டியது).",
    };
    private final int reminderId;
    private final String medication;
    private final String dueTime;

    public MissedDoseAlert(int id, LocalDateTime time, String recipients, boolean seen, int reminderId, String medication,
                           String dueTime) {
        super(id, time, recipients, seen);
        this.reminderId = reminderId;
        this.medication = medication;
        this.dueTime = dueTime;
    }

    public int getReminderId() { return reminderId; }

    @Override
    public String type() {
        return "MISSED_DOSE";
    }

    @Override
    public String severity() {
        return "MEDIUM";
    }

    @Override
    public String message(String patientName, int lang) {
        return String.format(TEXT[lang], patientName, medication, dueTime);
    }

    @Override
    protected String extraFields() {
        return reminderId + "|" + medication + "|" + dueTime;
    }
}
