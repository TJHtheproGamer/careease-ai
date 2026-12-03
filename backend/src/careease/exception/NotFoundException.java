package careease.exception;

/** Thrown when a medication, reminder, prescription or page that was asked for does not exist. */
public class NotFoundException extends CareEaseException {
    public NotFoundException(String message) {
        super(message, 404);
    }
}
