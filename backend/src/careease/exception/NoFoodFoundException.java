package careease.exception;

/** Thrown when a meal photo shows no food the meal check knows, so the person is asked to pick the foods instead. */
public class NoFoodFoundException extends CareEaseException {
    public NoFoodFoundException(String message) {
        super(message, 422, "image");
    }
}
