package careease.exception;

/** Thrown by the voice assistant when a spoken sentence matches none of its commands. */
public class UnknownCommandException extends CareEaseException {
    public UnknownCommandException(String message) {
        super(message, 422);
    }
}
