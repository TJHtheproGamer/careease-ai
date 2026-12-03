package careease.exception;

/** Thrown when someone is not signed in, or the username and password do not match. */
public class AuthException extends CareEaseException {
    public AuthException(String message) {
        super(message, 401);
    }

    public AuthException(String message, String field) {
        super(message, 401, field);
    }
}
