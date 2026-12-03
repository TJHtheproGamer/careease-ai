package careease.store;

import careease.report.LabReport;
import careease.report.LabReportParser;

/** lab_reports.txt: explained laboratory reports, oldest first. When full the oldest is dropped. */
public class LabReportArchive extends TextFileStore {
    public static final int MAX = 30;

    private final LabReportParser parser;
    private LabReport[] items = new LabReport[MAX];
    private int count;
    private int nextId = 1;

    public LabReportArchive(String folder, LabReportParser parser) {
        super(folder + "/lab_reports.txt");
        this.parser = parser;
    }

    public int newId() { return nextId++; }
    public int size() { return count; }

    public void add(LabReport r) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = r;
    }

    /** Newest first. */
    public LabReport newest(int index) {
        return items[count - 1 - index];
    }

    public LabReport findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
    }

    public boolean remove(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                for (int k = i + 1; k < count; k++) {
                    items[k - 1] = items[k];
                }
                items[--count] = null;
                return true;
            }
        }
        return false;
    }

    @Override
    protected String header() {
        return "# id|createdAt|source|reportText|aiExplanation|aiLanguage";
    }

    @Override
    protected void clear() {
        items = new LabReport[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        LabReport r = LabReport.fromLine(f, parser);
        nextId = Math.max(nextId, r.getId() + 1);
        add(r);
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
