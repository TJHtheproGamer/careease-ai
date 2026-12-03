package careease.assistant;

import careease.util.JsonBuilder;

/** What the assistant answers: the sentence to show and speak, an optional page to open and an optional setting change. */
public class AssistantReply {
    private final String intent;
    private final String text;
    private final String navigate;
    private final String action;
    private int language = -1;

    public AssistantReply(String intent, String text, String navigate, String action) {
        this.intent = intent;
        this.text = text;
        this.navigate = navigate;
        this.action = action;
    }

    public String getIntent() { return intent; }
    public int getLanguage() { return language; }
    public String getNavigate() { return navigate; }

    /** The language the reply is written in (the one the person spoke). */
    public AssistantReply inLanguage(int lang) {
        this.language = lang;
        return this;
    }
    public String getText() { return text; }

    /** The same reply with one more sentence at the end (for example a calm safety line). */
    public AssistantReply withExtra(String sentence) {
        return new AssistantReply(intent, text + " " + sentence, navigate, action).inLanguage(language);
    }

    public String toJson(String heard) {
        return new JsonBuilder().beginObject().field("heard", heard).field("intent", intent).field("reply", text)
                .field("navigate", navigate).field("action", action)
                .field("language", language < 0 ? null : careease.model.Lang.CODES[language]).endObject().toString();
    }
}
