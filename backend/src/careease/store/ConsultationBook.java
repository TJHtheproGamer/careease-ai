package careease.store;

import careease.translate.Consultation;
import careease.translate.Utterance;

/**
 * consultations.txt: translated doctor visits. One "C|..." line per visit, followed by one "U|..." line per
 * sentence said in it. Visits are kept in a plain array; when it is full the oldest visit is dropped.
 */
public class ConsultationBook extends TextFileStore {
    public static final int MAX = 30;

    private Consultation[] items = new Consultation[MAX];
    private int count;
    private int nextId = 1;
    private int nextUtteranceId = 1;

    public ConsultationBook(String folder) {
        super(folder + "/consultations.txt");
    }

    public int newId() { return nextId++; }
    public int newUtteranceId() { return nextUtteranceId++; }
    public int size() { return count; }

    public void add(Consultation c) {
        if (count == MAX) {
            for (int i = 1; i < count; i++) {
                items[i - 1] = items[i];
            }
            count--;
        }
        items[count++] = c;
    }

    /** Newest first. */
    public Consultation newest(int index) {
        return items[count - 1 - index];
    }

    public Consultation findById(int id) {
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
        return "# C|id|startedAt|doctorLang|patientLang|aiSummary   then   U|visitId|id|speaker|from|to|method|time|original|translated";
    }

    @Override
    protected void clear() {
        items = new Consultation[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        if (f[0].equals("C")) {
            Consultation c = Consultation.fromLine(f);
            nextId = Math.max(nextId, c.getId() + 1);
            add(c);
        } else if (f[0].equals("U")) {
            Utterance u = Utterance.fromLine(f);
            nextUtteranceId = Math.max(nextUtteranceId, u.getId() + 1);
            Consultation c = findById(u.getConsultationId());
            if (c != null) {
                c.add(u);
            }
        }
    }

    @Override
    protected int writeRecords(String[] out) {
        int n = 0;
        for (int i = 0; i < count; i++) {
            out[n++] = items[i].toLine();
            for (int k = 0; k < items[i].size(); k++) {
                out[n++] = items[i].get(k).toLine();
            }
        }
        return n;
    }

    @Override
    protected int recordCapacity() {
        int total = count;
        for (int i = 0; i < count; i++) {
            total += items[i].size();
        }
        return total;
    }
}
