package careease.translate;

import careease.ai.AiService;
import careease.exception.AIServiceException;

/**
 * Picks how to translate a sentence: the checked phrasebook first, then the AI model if one is configured.
 * If neither can translate it, the result says so ("NONE") instead of inventing a translation.
 */
public class TranslationService {
    public static final String SAME = "SAME";
    public static final String NONE = "NONE";

    private final Translator[] chain;

    public TranslationService(AiService ai) {
        chain = new Translator[] {new PhrasebookTranslator(), new AiTranslator(ai)};
    }

    /** Returns {translatedText or null, method}. */
    public String[] translate(String text, int from, int to) {
        if (from == to) {
            return new String[] {text, SAME};
        }
        for (int i = 0; i < chain.length; i++) {
            Translator t = chain[i];
            if (!t.isAvailable()) {
                continue;
            }
            try {
                String answer = t.translate(text, from, to); // polymorphic call
                if (answer != null) {
                    return new String[] {answer, t.method()};
                }
            } catch (AIServiceException e) {
                // try the next translator; if none works the result is NONE
            }
        }
        return new String[] {null, NONE};
    }
}
