package careease.translate;

import careease.exception.AIServiceException;

/**
 * A way of translating one sentence. {@link TranslationService} tries its translators in order until one
 * gives an answer.
 *
 * Inheritance hierarchy: Translator <- PhrasebookTranslator (offline, checked sentences), AiTranslator (AI model)
 */
public abstract class Translator {
    /** Shown next to every translation so the user knows where it came from: "PHRASEBOOK" or "AI". */
    public abstract String method();

    /** False when this translator cannot be used right now (e.g. no AI key). */
    public abstract boolean isAvailable();

    /** The translation, or null when this translator does not know the sentence. */
    public abstract String translate(String text, int from, int to) throws AIServiceException;
}
