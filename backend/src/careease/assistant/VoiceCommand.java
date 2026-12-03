package careease.assistant;

import careease.core.CareEaseSystem;
import careease.exception.CareEaseException;
import careease.rx.Patterns;

/**
 * One thing the voice assistant can do. Each subclass lists the words that trigger it
 * (English, Malay, Chinese, Tamil) and carries out the request using the Java system.
 *
 * Inheritance hierarchy: VoiceCommand <- MarkTakenCommand, ExplainPrescriptionCommand, AppointmentCommand,
 *                        BookVisitCommand, EmergencyCommand, ShowRemindersCommand, AccessibilityCommand, OpenPageCommand, HelpCommand,
 *                        MedicineInfoCommand, TermCommand
 */
public abstract class VoiceCommand {

    /** Short name returned to the frontend, e.g. "SHOW_REMINDERS". */
    public abstract String intent();

    /** Regular expression over the lower-case sentence. */
    protected abstract String triggers();

    /** Carries out the command and returns what to say and where to go. */
    public abstract AssistantReply run(CareEaseSystem system, int lang, String lower) throws CareEaseException;

    public boolean matches(String lower) {
        return Patterns.find(lower, triggers());
    }

    /** Picks the sentence for the language and fills in the values. */
    protected static String say(String[] templates, int lang, Object... values) {
        return String.format(templates[lang], values);
    }
}
