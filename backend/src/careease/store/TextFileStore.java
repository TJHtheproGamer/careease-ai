package careease.store;

import careease.exception.DataFileException;
import careease.util.TextFile;

import java.io.File;

/**
 * Base class for everything CareEase keeps in a text file. Subclasses say how one line becomes an object
 * and back; loading, saving and skipping broken lines are shared here.
 *
 * Inheritance hierarchy: TextFileStore <- MedicationBook (+ its ReminderFile), ActivityLog, AppointmentBook, PrescriptionArchive
 */
public abstract class TextFileStore {
    protected final String path;

    protected TextFileStore(String path) {
        this.path = path;
    }

    /** First line of the file, explaining the format. */
    protected abstract String header();

    /** Forgets everything held in memory before loading. */
    protected abstract void clear();

    /** Turns one record into an object and stores it in this store's array. */
    protected abstract void readRecord(String[] fields);

    /** Writes every object as one line into out; returns how many lines were written. */
    protected abstract int writeRecords(String[] out);

    /** Upper bound of lines writeRecords may produce. */
    protected abstract int recordCapacity();

    public boolean exists() {
        return new File(path).exists();
    }

    public void load() throws DataFileException {
        clear();
        String[] lines = TextFile.readLines(path);
        for (int i = 0; i < lines.length; i++) {
            try {
                readRecord(TextFile.fields(lines[i]));
            } catch (RuntimeException e) {
                System.out.println("Skipping broken line " + (i + 1) + " in " + path + ": " + e.getMessage());
            }
        }
    }

    public void save() throws DataFileException {
        String[] out = new String[Math.max(1, recordCapacity())];
        int n = writeRecords(out);
        TextFile.writeLines(path, header(), out, n);
    }
}
