package careease.care;

import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/**
 * A message for the caregivers. In this prototype messages go to an outbox (caregiver_alerts.txt) and appear on
 * the Caregiver screen; sending real SMS/WhatsApp would need a messaging service connected to {@link #CHANNEL}.
 * File line: TYPE|id|time|seen|recipients|...fields of the subclass
 *
 * Inheritance hierarchy: CaregiverAlert <- EmergencyAlert, MissedDoseAlert, AppointmentAlert
 */
public abstract class CaregiverAlert {
    public static final String CHANNEL = "DEMO_OUTBOX";

    private final int id;
    private final LocalDateTime time;
    private final String recipients;
    private boolean seen;

    protected CaregiverAlert(int id, LocalDateTime time, String recipients, boolean seen) {
        this.id = id;
        this.time = time;
        this.recipients = recipients;
        this.seen = seen;
    }

    public int getId() { return id; }
    public LocalDateTime getTime() { return time; }
    public boolean isSeen() { return seen; }
    public void markSeen() { seen = true; }

    /** EMERGENCY, MISSED_DOSE or APPOINTMENT. */
    public abstract String type();

    /** HIGH, MEDIUM or INFO - decides the colour and order on the caregiver screen. */
    public abstract String severity();

    /** The message the caregiver reads, in the given language. */
    public abstract String message(String patientName, int lang);

    protected abstract String extraFields();

    public String toLine() {
        return type() + "|" + id + "|" + time + "|" + seen + "|" + recipients + "|" + extraFields();
    }

    public void toJson(JsonBuilder j, String patientName, int lang) {
        j.beginObject().field("id", id).field("type", type()).field("severity", severity()).field("time", time.toString())
                .field("message", message(patientName, lang)).field("recipients", recipients).field("channel", CHANNEL)
                .field("seen", seen).endObject();
    }

    /** Rebuilds the right subclass from a file line (factory). */
    public static CaregiverAlert fromLine(String[] f) {
        int id = Integer.parseInt(f[1]);
        LocalDateTime time = LocalDateTime.parse(f[2]);
        boolean seen = Boolean.parseBoolean(f[3]);
        String to = f[4];
        switch (f[0]) {
            case "EMERGENCY": return new EmergencyAlert(id, time, to, seen, TextFile.decode(f[5]));
            case "MISSED_DOSE": return new MissedDoseAlert(id, time, to, seen, Integer.parseInt(f[5]), f[6], f[7]);
            case "APPOINTMENT": return new AppointmentAlert(id, time, to, seen, f[5], LocalDateTime.parse(f[6]));
            default: throw new IllegalArgumentException("Unknown alert type " + f[0]);
        }
    }
}
