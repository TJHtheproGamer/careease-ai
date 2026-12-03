package careease.translate;

import careease.ai.AiService;
import careease.exception.AIServiceException;
import careease.model.Lang;

/** Translates any sentence with the configured AI model (only when a key is in config.txt). */
public class AiTranslator extends Translator {
    private final AiService ai;

    public AiTranslator(AiService ai) {
        this.ai = ai;
    }

    @Override
    public String method() {
        return "AI";
    }

    @Override
    public boolean isAvailable() {
        return ai.isLive();
    }

    @Override
    public String translate(String text, int from, int to) throws AIServiceException {
        String rules = "You are a medical interpreter between a doctor and a patient. Translate the message from "
                + Lang.ENGLISH_NAMES[from] + " to " + Lang.ENGLISH_NAMES[to] + ". Translate faithfully and completely. "
                + "Keep every number, dose, unit, time and medicine name exactly as given. "
                + "Do not add advice, explanations, notes or quotation marks. Output only the translation.";
        String answer = ai.askText("translate", rules, text).trim();
        return answer.isEmpty() ? null : answer;
    }
}
