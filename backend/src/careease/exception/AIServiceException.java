package careease.exception;

/** Thrown when the AI service cannot answer (no key in config.txt, no internet, timeout, error reply). Callers catch it and fall back to clearly labelled demo behaviour. */
public class AIServiceException extends CareEaseException {
    public AIServiceException(String message) {
        super(message, 503);
    }
}
