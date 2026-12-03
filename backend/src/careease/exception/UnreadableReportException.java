package careease.exception;

/** Thrown when a medical report contains no line that looks like a test result, so nothing can be explained safely. */
public class UnreadableReportException extends CareEaseException {
    public UnreadableReportException(String message) {
        super(message, 422, "text");
    }
}
