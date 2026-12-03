package careease.assistant;

import careease.core.CareEaseSystem;
import careease.exception.CareEaseException;
import careease.exception.InvalidInputException;
import careease.exception.UnknownCommandException;

/**
 * Understands short spoken requests. The browser turns speech into text; this class (Java) decides what it means.
 * Commands are tried in order, so "I took my medicine" is handled as MarkTaken before ShowReminders.
 */
public class VoiceAssistant {
    private final VoiceCommand[] commands = {
            new EmergencyCommand(),   // before HelpCommand: "help me" is a call for help
            new HelpCommand(),
            new MarkTakenCommand(),
            new AccessibilityCommand(),
            new BookVisitCommand(),   // before AppointmentCommand: "book an appointment" starts a booking
            new AppointmentCommand(),
            new ExplainPrescriptionCommand(),
            new ShowRemindersCommand(),
            new OpenPageCommand(),
    };

    public AssistantReply handle(CareEaseSystem system, String heard, int lang) throws CareEaseException {
        if (heard == null || heard.trim().isEmpty()) {
            throw new InvalidInputException("text", "I did not hear anything. Please try again.");
        }
        String lower = heard.trim().toLowerCase();
        int spoken = careease.model.Lang.detect(heard, lang); // answer in the language the person used
        for (int i = 0; i < commands.length; i++) {
            if (commands[i].matches(lower)) {
                return commands[i].run(system, spoken, lower).inLanguage(spoken);
            }
        }
        throw new UnknownCommandException(HelpCommand.TEXT[spoken]);
    }
}
