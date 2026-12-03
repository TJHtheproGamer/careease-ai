package careease.exception;

/** Thrown when the user typed or sent something that breaks a business rule (empty name, bad time...). */
public class InvalidInputException extends CareEaseException {
    public InvalidInputException(String message) {
        super(message, 400);
    }

    public InvalidInputException(String field, String message) {
        super(message, 400, field);
    }
}
