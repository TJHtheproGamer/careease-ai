package careease.ai;

import careease.exception.AIServiceException;
import careease.exception.DataFileException;
import careease.util.TextFile;

import java.time.LocalDateTime;

/**
 * The one place CareEase talks to an AI model.
 * Settings are read from config.txt (key=value lines; the file is in .gitignore so keys never reach GitHub):
 *   gemini_api_key, gemini_model           -> Google Gemini (preferred)
 *   api_url, api_key, model                -> any OpenAI-compatible service, e.g. ILMU
 * With neither, {@link #isLive()} is false and every caller shows its clearly labelled demo fallback.
 * Every AI answer that is shown to the user is appended to ai_log.txt.
 */
public class AiService {
    private final String configPath;
    private final String logPath;
    private AiProvider provider;

    public AiService(String configPath, String logPath) {
        this.configPath = configPath;
        this.logPath = logPath;
        reload();
    }

    /** Reads config.txt again, so a key added while the server runs is picked up. */
    public final void reload() {
        String geminiKey = "", geminiModel = "", url = "", key = "", model = "";
        try {
            String[] lines = TextFile.readLines(configPath);
            for (int i = 0; i < lines.length; i++) {
                int eq = lines[i].indexOf('=');
                if (eq <= 0) {
                    continue;
                }
                String name = lines[i].substring(0, eq).trim();
                String value = lines[i].substring(eq + 1).trim();
                switch (name) {
                    case "gemini_api_key": geminiKey = value; break;
                    case "gemini_model": geminiModel = value; break;
                    case "api_url": url = value; break;
                    case "api_key": key = value; break;
                    case "model": model = value; break;
                    default: break;
                }
            }
        } catch (DataFileException e) {
            // unreadable config = demo mode
        }
        // on a hosting service the keys come from its secret settings instead of a file
        geminiKey = geminiKey.isEmpty() ? env("GEMINI_API_KEY") : geminiKey;
        geminiModel = geminiModel.isEmpty() ? env("GEMINI_MODEL") : geminiModel;
        url = url.isEmpty() ? env("AI_API_URL") : url;
        key = key.isEmpty() ? env("AI_API_KEY") : key;
        model = model.isEmpty() ? env("AI_MODEL") : model;
        AiProvider gemini = new GeminiProvider(geminiKey, geminiModel);
        AiProvider openAi = new OpenAiCompatibleProvider(url, key, model);
        provider = gemini.isConfigured() ? gemini : openAi.isConfigured() ? openAi : null;
    }

    private static String env(String name) {
        String v = System.getenv(name);
        return v == null ? "" : v.trim();
    }

    /** Privacy switch from the profile: when off, CareEase behaves exactly as without a key. */
    private boolean allowed = true;

    public void setAllowed(boolean allowed) {
        this.allowed = allowed;
    }

    public boolean isAllowed() {
        return allowed;
    }

    public boolean isLive() {
        return provider != null && allowed;
    }

    /** "GEMINI", "OPENAI_COMPATIBLE" or "DEMO". */
    public String providerName() {
        return provider == null ? "DEMO" : provider.name();
    }

    public String modelName() {
        return provider == null ? null : provider.getModel();
    }

    public String askText(String feature, String instructions, String question) throws AIServiceException {
        if (provider == null) {
            throw new AIServiceException("Demo mode: no AI key in config.txt.");
        }
        if (!allowed) {
            throw new AIServiceException("AI is turned off in your privacy settings.");
        }
        // every text feature except translation speaks in the same calm, plain, senior-friendly way
        String rules = SeniorStyle.usesSystemPrompt(feature) ? SeniorStyle.withSystemPrompt(instructions) : instructions;
        String answer = provider.askText(rules, question);
        log(feature, question, answer);
        return answer;
    }

    public String askImage(String feature, String instructions, String mimeType, String base64) throws AIServiceException {
        if (provider == null) {
            throw new AIServiceException("Demo mode: no AI key in config.txt, so images cannot be read.");
        }
        String answer = provider.askImage(instructions, mimeType, base64);
        log(feature, "[image " + mimeType + ", " + base64.length() / 1024 + " KB]", answer);
        return answer;
    }

    /** time | provider | feature | prompt summary | reply */
    private void log(String feature, String prompt, String reply) {
        String line = LocalDateTime.now().withNano(0) + "|" + providerName() + "|" + feature + "|"
                + TextFile.clean(JsonText.shorten(prompt)) + "|" + TextFile.clean(JsonText.shorten(reply));
        try {
            TextFile.appendLine(logPath, line);
        } catch (DataFileException e) {
            System.out.println("Could not write ai_log.txt: " + e.getMessage());
        }
    }
}
