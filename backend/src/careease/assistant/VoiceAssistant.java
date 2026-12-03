package careease.assistant;

import careease.core.CareEaseSystem;
import careease.exception.CareEaseException;
import careease.exception.InvalidInputException;
import careease.exception.UnknownCommandException;
import careease.rx.Patterns;

/**
 * Understands short spoken requests. The browser turns speech into text; this class (Java) decides what it means.
 * Commands are tried in order, so "I took my medicine" is handled as MarkTaken before ShowReminders.
 * Made for older voices: common misspellings and speech-to-text slips are fixed first, a sentence it still does
 * not understand gets one gentle question back instead of an error, and a worrying symptom word (dizzy, ...) adds
 * a calm safety line to whatever the answer is.
 */
public class VoiceAssistant {
    private final VoiceCommand[] commands = {
            new EmergencyCommand(),   // before HelpCommand: "help me" is a call for help
            new TermCommand(),        // "what is a painkiller?" before BookVisit ("ubat tahan sakit" is not "I am sick")
            new HelpCommand(),
            new MarkTakenCommand(),
            new AccessibilityCommand(),
            new BookVisitCommand(),   // before AppointmentCommand: "book an appointment" starts a booking
            new AppointmentCommand(),
            new MedicineInfoCommand(), // "what is amlodipine for?", "check my medicines"
            new ExplainPrescriptionCommand(),
            new ShowRemindersCommand(),
            new OpenPageCommand(),
    };

    /** Frequent misspellings and speech-to-text slips (regex) and what was meant, as parallel arrays. */
    private static final String[] SLIPS = {
            "\\bmed[ie]?c[ie]n[e]?s?\\b|\\bmedecine|\\bmedicene|\\bmedisin", "\\bremin?d[eo]r|\\bremider|\\breminer",
            "\\bap+oi?nt?ment|\\bappoin?ment", "\\bdoc?t[eo]r\\b|\\bdocter|\\bdoctr", "\\bemerg[ae]n[cs]y|\\bemergancy",
            "\\bpers?cri?ption|\\bprescripton|\\bprescibtion", "\\bp+il+s\\b", "\\btablit|\\btablet+s?\\b",
            "\\bpre?ssure\\b|\\bpresure", "\\bi tok\\b|\\bi tuk\\b", "\\bi've took\\b",
            "\\bfel+ing\\b|\\bfeelin\\b", "\\bpain ?kil+[ea]r", "\\bi m\\b",
    };
    private static final String[] MEANT = {
            "medicine", "reminder", "appointment", "doctor", "emergency", "prescription", "pills", "tablet", "pressure",
            "i took", "i took", "feeling", "painkiller", "i'm",
    };

    /** What to say back when a sentence is still unclear: one simple question with three choices. */
    static final String[] CLARIFY = {
            "Sorry, I did not quite catch that. Would you like to hear your medicines, see a doctor, or get emergency help? You can say it in your own words.",
            "Maaf, saya kurang faham. Anda mahu dengar tentang ubat, jumpa doktor, atau dapatkan bantuan kecemasan? Sebut sahaja dengan perkataan anda sendiri.",
            "对不起，我没听清楚。您想听听您的药物、看医生，还是需要紧急帮助？用您自己的话说就可以。",
            "மன்னிக்கவும், சரியாகப் புரியவில்லை. உங்கள் மருந்துகள், மருத்துவரைப் பார்ப்பது, அல்லது அவசர உதவி - எது வேண்டும்? உங்கள் சொந்த வார்த்தைகளில் சொல்லுங்கள்.",
    };

    /** Symptoms that are not an emergency by themselves but deserve a calm safety line. */
    private static final String SYMPTOMS = "dizz|giddy|light-?headed|spinning|unwell|not feeling well|weak\\b|faint\\b"
            + "|pening|loya|tak sihat|tidak sihat|头晕|头昏|不舒服|தலைசுற்ற|உடல்நலம் சரியில்லை";
    private static final String[] SAFETY = {
            "If this feeling is sudden or strong, or you also have chest pain, weakness on one side or trouble speaking, press the red Help button or call 999 now. Otherwise sit down, sip some water, and tell your doctor or family.",
            "Jika rasa ini datang tiba-tiba atau kuat, atau ada sakit dada, lemah sebelah badan atau susah bercakap, tekan butang merah Bantuan atau hubungi 999 sekarang. Jika tidak, duduk, minum sedikit air, dan beritahu doktor atau keluarga.",
            "如果这种感觉来得突然或很强烈，或同时胸痛、半边无力或说话困难，请马上按红色求助按钮或拨打999。否则请先坐下，喝点水，并告诉医生或家人。",
            "இந்த உணர்வு திடீரென்று அல்லது கடுமையாக இருந்தால், அல்லது நெஞ்சு வலி, ஒரு பக்க பலவீனம், பேச்சுச் சிரமம் இருந்தால், சிவப்பு உதவி பொத்தானை அழுத்துங்கள் அல்லது 999 அழையுங்கள். இல்லையெனில் உட்கார்ந்து, சிறிது தண்ணீர் குடித்து, மருத்துவர் அல்லது குடும்பத்தினரிடம் சொல்லுங்கள்.",
    };

    public AssistantReply handle(CareEaseSystem system, String heard, int lang) throws CareEaseException {
        if (heard == null || heard.trim().isEmpty()) {
            throw new InvalidInputException("text", "I did not hear anything. Please try again.");
        }
        String lower = tidy(heard);
        int spoken = careease.model.Lang.detect(heard, lang); // answer in the language the person used
        for (int i = 0; i < commands.length; i++) {
            if (commands[i].matches(lower)) {
                AssistantReply r = commands[i].run(system, spoken, lower).inLanguage(spoken);
                if (!"EMERGENCY".equals(r.getIntent()) && Patterns.find(lower, SYMPTOMS)) {
                    r = r.withExtra(SAFETY[spoken]);
                }
                return r;
            }
        }
        if (Patterns.find(lower, SYMPTOMS)) {
            return new AssistantReply("SAFETY", SAFETY[spoken], null, null).inLanguage(spoken);
        }
        throw new UnknownCommandException(CLARIFY[spoken]);
    }

    /** Lower case, extra spaces and filler words removed, and common slips corrected. */
    static String tidy(String heard) {
        String s = heard.trim().toLowerCase().replaceAll("\\s+", " ");
        s = s.replaceAll("^(um+|uh+|er+|erm|hmm+|okay|ok|hello|hi|ya|yes|eh|aiyo|alamak)[ ,.!]+", "");
        for (int i = 0; i < SLIPS.length; i++) {
            s = s.replaceAll(SLIPS[i], MEANT[i]);
        }
        return s.trim();
    }
}
