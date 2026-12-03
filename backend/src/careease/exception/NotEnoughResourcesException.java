package careease.exception;

/** Thrown when the garden has no seed, water drop or flower token left for what the person tried to do. */
public class NotEnoughResourcesException extends CareEaseException {
    public NotEnoughResourcesException(String message) {
        super(message, 409);
    }
}
