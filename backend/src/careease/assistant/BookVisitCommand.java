package careease.assistant;

import careease.core.CareEaseSystem;
import careease.exception.CareEaseException;

/**
 * "I don't feel well, I want to see a doctor" / "我不舒服，我想看医生" - starts the guided booking task.
 * It does not book anything by itself: it opens the step-by-step booking screen in Elderly Mode, in the language
 * the person spoke, and every step still needs their confirmation. It never guesses what the illness is.
 */
public class BookVisitCommand extends VoiceCommand {
    private static final String[] START = {
            "I am sorry you are not feeling well. I will help you book a doctor. First, a quick safety question.",
            "Maaf anda kurang sihat. Saya akan bantu anda buat temujanji doktor. Pertama, satu soalan keselamatan.",
            "很抱歉您身体不舒服。我来帮您预约医生。首先，请回答一个安全问题。",
            "உங்களுக்கு உடல்நலம் சரியில்லை என்பதற்கு வருந்துகிறேன். மருத்துவரைப் பார்க்க முன்பதிவு செய்ய உதவுகிறேன். முதலில் ஒரு பாதுகாப்புக் கேள்வி."};
    private static final String[] BOOK = {
            "I will help you book a doctor visit, step by step.",
            "Saya akan bantu anda buat temujanji doktor, langkah demi langkah.",
            "我来一步一步帮您预约看医生。",
            "மருத்துவர் சந்திப்பை படிப்படியாக முன்பதிவு செய்ய உதவுகிறேன்."};

    private static final String UNWELL = "unwell|not feeling well|not feel well|not well|feel(ing)? (bad|terrible|awful|ill)|don'?t feel well|feel sick|i'?m sick|i am sick"
            + "|tak sihat|tidak sihat|kurang sihat|sakit|不舒服|难受|生病|உடம்பு சரியில்லை|உடல்நலம் சரியில்லை";

    @Override
    public String intent() {
        return "BOOK_VISIT";
    }

    @Override
    protected String triggers() {
        return "book (an? |my )?(doctor|clinic|hospital|appointment)|make (an? )?appointment|see (a |the )?doctor"
                + "|visit (a |the )?(doctor|clinic)|" + UNWELL
                + "|jumpa doktor|berjumpa doktor|buat temujanji|tempah temujanji|ke klinik"
                + "|看医生|看病|挂号|预约医生|预约看|去医院|去诊所"
                + "|மருத்துவரைப் பார்க்க|மருத்துவரை பார்க்க|முன்பதிவு";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) throws CareEaseException {
        boolean unwell = careease.rx.Patterns.find(lower, UNWELL);
        system.setElderlyMode(true);
        return new AssistantReply(intent(), say(unwell ? START : BOOK, lang),
                "/medibridge/book?reason=" + (unwell ? "UNWELL" : "OTHER"), "ACCESSIBLE_BOOKING");
    }
}
