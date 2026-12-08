package careease.ai;

import java.net.HttpURLConnection;

/** Google Gemini (generateContent API). Supports text and images. */
public class GeminiProvider extends AiProvider {

    public GeminiProvider(String apiKey, String model) {
        super(apiKey, model == null || model.isBlank() ? "gemini-2.5-flash" : model);
    }

    @Override
    public String name() {
        return "GEMINI";
    }

    @Override
    public boolean isConfigured() {
        return !apiKey.isEmpty() && !apiKey.startsWith("PUT_");
    }

    @Override
    protected String endpoint() {
        return "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
    }

    @Override
    protected void authenticate(HttpURLConnection con) {
        con.setRequestProperty("x-goog-api-key", apiKey);
    }

    @Override
    protected String textRequest(String instructions, String question) {
        return "{\"systemInstruction\":{\"parts\":[{\"text\":" + JsonText.quote(instructions) + "}]},"
                + "\"contents\":[{\"role\":\"user\",\"parts\":[{\"text\":" + JsonText.quote(question) + "}]}],"
                + "\"generationConfig\":{\"temperature\":0.1" + noThinking() + "}}";
    }

    @Override
    protected String imageRequest(String instructions, String mimeType, String base64) {
        return "{\"contents\":[{\"role\":\"user\",\"parts\":["
                + "{\"text\":" + JsonText.quote(instructions) + "},"
                + "{\"inline_data\":{\"mime_type\":" + JsonText.quote(mimeType) + ",\"data\":\"" + base64 + "\"}}]}],"
                + "\"generationConfig\":{\"temperature\":0" + noThinking() + "}}";
    }

    /**
     * Flash models "think" before answering unless told not to, which adds seconds to every reply.
     * The answers here are short and rule-led, so thinking is switched off (only 2.5 Flash models accept this setting).
     */
    private String noThinking() {
        return model.contains("2.5-flash") ? ",\"thinkingConfig\":{\"thinkingBudget\":0}" : "";
    }

    @Override
    protected String extractText(String json) {
        // candidates[0].content.parts[0].text is the first "text" string in the reply
        return JsonText.stringAfter(json, "\"text\"");
    }
}
