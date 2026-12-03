package careease.exception;

/** Thrown when a text data file cannot be read or written. */
public class DataFileException extends CareEaseException {
    public DataFileException(String message) {
        super(message, 500);
    }
}
