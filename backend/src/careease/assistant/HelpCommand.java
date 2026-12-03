package careease.assistant;

import careease.core.CareEaseSystem;

/** "Help" / "What can you do?" - lists example sentences. */
public class HelpCommand extends VoiceCommand {
    public static final String[] TEXT = {
            "You can say: show my medication reminders, I took my medicine, explain my prescription, open my appointment, or make the text bigger.",
            "Anda boleh sebut: tunjuk peringatan ubat saya, saya sudah makan ubat, terangkan preskripsi saya, temujanji saya, atau besarkan teks.",
            "您可以说：显示我的服药提醒、我吃了药、解释我的处方、我的预约，或者放大字体。",
            "நீங்கள் சொல்லலாம்: என் மருந்து நினைவூட்டல்களைக் காட்டு, நான் மருந்து எடுத்தேன், என் மருந்துச்சீட்டை விளக்கு, என் சந்திப்பு, அல்லது பெரிய எழுத்து."};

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
