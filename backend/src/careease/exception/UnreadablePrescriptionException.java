package careease.exception;

/** Thrown when a prescription contains no text that looks like a medication, so nothing can be explained safely. */
public class UnreadablePrescriptionException extends CareEaseException {
    public UnreadablePrescriptionException(String message) {
        super(message, 422);
    }
}
