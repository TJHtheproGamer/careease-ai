package careease.exception;

/** Thrown after several wrong passwords in a row: the account waits a few minutes before trying again. */
public class TooManyAttemptsException extends CareEaseException {
    public TooManyAttemptsException(String message) {
        super(message, 429, "password");
    }
}
