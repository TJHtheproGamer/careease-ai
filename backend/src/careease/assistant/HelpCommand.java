package careease.assistant;

import careease.core.CareEaseSystem;

/** "Help" / "What can you do?" - lists example sentences. */
public class HelpCommand extends VoiceCommand {
    public static final String[] TEXT = {
            "You can say: what is a painkiller, I am not feeling well, I took my medicine, show my reminders, open my lab report, take me to my family, or make the text bigger.",
            "Anda boleh sebut: apa itu demam, saya tak sihat, saya sudah makan ubat, tunjuk peringatan ubat, buka laporan makmal, buka keluarga, atau besarkan teks.",
            "您可以说：什么是止痛药、我不舒服、我吃了药、显示服药提醒、打开化验报告、打开家人页面，或者放大字体。",
            "நீங்கள் சொல்லலாம்: காய்ச்சல் என்றால் என்ன, எனக்கு உடம்பு சரியில்லை, நான் மருந்து எடுத்தேன், நினைவூட்டல்களைக் காட்டு, அறிக்கையைத் திற, குடும்பத்தைத் திற, அல்லது பெரிய எழுத்து."};

    @Override
    public String intent() {
        return "HELP";
    }

    @Override
    protected String triggers() {
        return "help|what can you|tolong|bantu|帮助|怎么用|உதவி";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        return new AssistantReply(intent(), TEXT[lang], null, null);
    }
}
