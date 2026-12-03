package careease.ai;

import careease.exception.AIServiceException;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;

/**
 * A large-language-model service. Subclasses only differ in the JSON they send and the address/headers;
 * sending the request and reading the reply is shared here (java.net.HttpURLConnection, no libraries).
 * The reply is read with plain String methods (see {@link JsonText}).
 */
public abstract class AiProvider {
    private static final int TIMEOUT_MS = 40000;

    protected final String apiKey;
    protected final String model;

    protected AiProvider(String apiKey, String model) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model == null ? "" : model.trim();
    }

    /** Name shown in the UI, e.g. "GEMINI". */
    public abstract String name();

    /** True when every setting this provider needs is present. */
    public abstract boolean isConfigured();

    /** Builds the request body for a text question. */
    protected abstract String textRequest(String instructions, String question);

    /** Builds the request body for a question about an image (base64 without the data: prefix). */
    protected abstract String imageRequest(String instructions, String mimeType, String base64);

    /** The address to POST to. */
    protected abstract String endpoint();

    /** Adds the authentication header(s). */
    protected abstract void authenticate(HttpURLConnection con);

    public String getModel() {
        return model;
    }

    public String askText(String instructions, String question) throws AIServiceException {
        return post(textRequest(instructions, question));
    }

    public String askImage(String instructions, String mimeType, String base64) throws AIServiceException {
        return post(imageRequest(instructions, mimeType, base64));
    }

    private String post(String body) throws AIServiceException {
        if (!isConfigured()) {
            throw new AIServiceException("AI is not set up. Add a key to backend/config.txt.");
        }
        HttpURLConnection con = null;
        try {
            con = (HttpURLConnection) URI.create(endpoint()).toURL().openConnection();
            con.setRequestMethod("POST");
            con.setConnectTimeout(TIMEOUT_MS);
            con.setReadTimeout(TIMEOUT_MS);
            con.setDoOutput(true);
            con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            authenticate(con);
            try (OutputStream out = con.getOutputStream()) {
                out.write(body.getBytes(StandardCharsets.UTF_8));
            }
            int status = con.getResponseCode();
            boolean ok = status >= 200 && status < 300;
            String reply = readAll(ok ? con.getInputStream() : con.getErrorStream());
            if (!ok) {
                String msg = JsonText.stringAfter(reply, "\"message\"");
                throw new AIServiceException("The AI service answered with error " + status + ": "
                        + JsonText.shorten(msg.isEmpty() ? reply : msg));
            }
            String text = extractText(reply);
            if (text.isEmpty()) {
                throw new AIServiceException("The AI service sent an empty reply.");
            }
            return text.trim();
        } catch (IOException | IllegalArgumentException e) {
            throw new AIServiceException("Cannot reach the AI service: " + e.getMessage());
        } finally {
            if (con != null) {
                con.disconnect();
            }
        }
    }

    /** Pulls the answer text out of the reply JSON. Subclasses override when their format differs. */
    protected String extractText(String json) {
        return JsonText.stringAfter(json, "\"content\"");
    }

    private static String readAll(InputStream in) throws IOException {
        if (in == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            String line;
            while ((line = r.readLine()) != null) {
                sb.append(line).append('\n');
            }
        }
        return sb.toString();
    }
}
