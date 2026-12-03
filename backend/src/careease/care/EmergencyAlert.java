package careease.care;

import careease.util.TextFile;

import java.time.LocalDateTime;

/** The person pressed "I need help" or reported a danger sign while booking. */
public class EmergencyAlert extends CaregiverAlert {
    private static final String[] TEXT = {
        "%s asked for help and may need you now. Please call them.%s",
        "%s meminta bantuan dan mungkin memerlukan anda sekarang. Sila hubungi mereka.%s",
        "%s 请求帮助，可能现在需要您。请打电话给他们。%s",
        "%s உதவி கேட்டுள்ளார், இப்போது உங்கள் உதவி தேவைப்படலாம். தயவுசெய்து அழையுங்கள்.%s",
    };
    private final String note;

    public EmergencyAlert(int id, LocalDateTime time, String recipients, boolean seen, String note) {
        super(id, time, recipients, seen);
        this.note = note == null ? "" : note;
    }

    @Override
    public String type() {
        return "EMERGENCY";
    }

    @Override
    public String severity() {
        return "HIGH";
    }

    @Override
    public String message(String patientName, int lang) {
        return String.format(TEXT[lang], patientName, note.isEmpty() ? "" : " (" + note + ")");
    }

    @Override
    protected String extraFields() {
        return TextFile.encode(note);
    }
}
