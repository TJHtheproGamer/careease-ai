package careease.ai;

import java.net.HttpURLConnection;

/**
 * Any service that speaks the OpenAI "chat completions" format, for example ILMU (YTL AI Labs),
 * the provider MediVerse used. Image questions work only if the chosen model accepts images.
 */
public class OpenAiCompatibleProvider extends AiProvider {
    private final String url;

    public OpenAiCompatibleProvider(String url, String apiKey, String model) {
        super(apiKey, model);
        this.url = url == null ? "" : url.trim();
    }

    @Override
    public String name() {
        return "OPENAI_COMPATIBLE";
    }

    @Override
    public boolean isConfigured() {
        return !url.isEmpty() && !apiKey.isEmpty() && !apiKey.startsWith("PUT_") && !model.isEmpty();
    }

    @Override
    protected String endpoint() {
        return url;
    }

    @Override
    protected void authenticate(HttpURLConnection con) {
        con.setRequestProperty("Authorization", "Bearer " + apiKey);
    }

    @Override
    protected String textRequest(String instructions, String question) {
        return "{\"model\":" + JsonText.quote(model) + ",\"temperature\":0.1,\"max_tokens\":1200,\"messages\":["
                + "{\"role\":\"system\",\"content\":" + JsonText.quote(instructions) + "},"
                + "{\"role\":\"user\",\"content\":" + JsonText.quote(question) + "}]}";
    }

    @Override
    protected String imageRequest(String instructions, String mimeType, String base64) {
        return "{\"model\":" + JsonText.quote(model) + ",\"temperature\":0,\"max_tokens\":1500,\"messages\":["
                + "{\"role\":\"user\",\"content\":[{\"type\":\"text\",\"text\":" + JsonText.quote(instructions) + "},"
                + "{\"type\":\"image_url\",\"image_url\":{\"url\":\"data:" + mimeType + ";base64," + base64 + "\"}}]}]}";
    }
}
