package careease.store;

import careease.exception.UnreadablePrescriptionException;
import careease.rx.Prescription;
import careease.rx.PrescriptionParser;

/** prescriptions.txt: scanned prescriptions. Only the original text is stored; items are re-read by the parser on load. */
public class PrescriptionArchive extends TextFileStore {
    public static final int MAX = 50;

    private final PrescriptionParser parser;
    private Prescription[] items = new Prescription[MAX];
    private int count;
    private int nextId = 1;

    public PrescriptionArchive(String folder, PrescriptionParser parser) {
        super(folder + "/prescriptions.txt");
        this.parser = parser;
    }

    public int newId() { return nextId++; }
    public int size() { return count; }

    /** Adds a prescription; when full, the oldest one is dropped. */
    public void add(Prescription p) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = p;
    }

    public Prescription latest() {
        return count == 0 ? null : items[count - 1];
    }

    /** Newest first. */
    public Prescription newest(int index) {
        return items[count - 1 - index];
    }

    public Prescription findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
    }

    @Override
    protected String header() {
        return "# id|createdAt|source|aiLanguage|original text (backslash-n = new line)|AI explanation";
    }

    @Override
    protected void clear() {
        items = new Prescription[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        Prescription p = Prescription.fromLine(f);
        nextId = Math.max(nextId, p.getId() + 1);
        try {
            p.setParsed(parser.parse(p.getOriginalText()));
        } catch (UnreadablePrescriptionException e) {
            return; // nothing usable was stored
        }
        if (count < MAX) {
            items[count++] = p;
        }
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = items[i].toLine();
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
