package careease.exception;

/**
 * Parent of every CareEase custom exception. Each one carries the HTTP status the web layer sends back,
 * and optionally the name of the form field that caused it (so the screen can highlight that field).
 */
public class CareEaseException extends Exception {
    private final int httpStatus;
    private final String field;

    public CareEaseException(String message, int httpStatus) {
        this(message, httpStatus, null);
    }

    public CareEaseException(String message, int httpStatus, String field) {
        super(message);
        this.httpStatus = httpStatus;
        this.field = field;
    }

    public int getHttpStatus() {
        return httpStatus;
    }

    /** The form field this problem belongs to, or null. */
    public String getField() {
        return field;
    }

    /** Short machine-readable name shown to the frontend, e.g. "InvalidInputException". */
    public String getType() {
        return getClass().getSimpleName();
    }
}
