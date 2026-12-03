package careease.care;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/** The person booked a clinic visit, so the family can help with transport. */
public class AppointmentAlert extends CaregiverAlert {
    private static final DateTimeFormatter WHEN = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final String[] TEXT = {
        "%s booked a doctor's visit at %s on %s. They may need a ride.",
        "%s telah menempah lawatan doktor di %s pada %s. Mereka mungkin perlukan pengangkutan.",
        "%s 已预约在 %s 看医生，时间 %s。可能需要有人接送。",
        "%s %s இல் %s அன்று மருத்துவரைப் பார்க்க முன்பதிவு செய்துள்ளார். போக்குவரத்து தேவைப்படலாம்.",
    };
    private final String clinic;
    private final LocalDateTime when;

    public AppointmentAlert(int id, LocalDateTime time, String recipients, boolean seen, String clinic, LocalDateTime when) {
        super(id, time, recipients, seen);
        this.clinic = clinic;
        this.when = when;
    }

    @Override
    public String type() {
        return "APPOINTMENT";
    }

    @Override
    public String severity() {
        return "INFO";
    }

    @Override
    public String message(String patientName, int lang) {
        return String.format(TEXT[lang], patientName, clinic, when.format(WHEN));
    }

    @Override
    protected String extraFields() {
        return clinic + "|" + when;
    }
}
