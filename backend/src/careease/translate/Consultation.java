package careease.translate;

import careease.model.Lang;
import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/** One translated doctor visit. Its sentences are kept in a plain array with a counter. */
public class Consultation {
    public static final int MAX_UTTERANCES = 100;

    private final int id;
    private final LocalDateTime startedAt;
    private final int doctorLang;
    private final int patientLang;
    private final Utterance[] utterances = new Utterance[MAX_UTTERANCES];
    private int count;
    private String aiSummary;

    public Consultation(int id, LocalDateTime startedAt, int doctorLang, int patientLang) {
        this.id = id;
        this.startedAt = startedAt;
        this.doctorLang = doctorLang;
        this.patientLang = patientLang;
    }

    public int getId() { return id; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public int getDoctorLang() { return doctorLang; }
    public int getPatientLang() { return patientLang; }
    public int size() { return count; }
    public Utterance get(int i) { return utterances[i]; }
    public boolean isFull() { return count == MAX_UTTERANCES; }
    public String getAiSummary() { return aiSummary; }
    public void setAiSummary(String s) { aiSummary = s; }

    public void add(Utterance u) {
        if (count < MAX_UTTERANCES) {
            utterances[count++] = u;
        }
    }

    /** Removes the last sentence (used by "Undo"). Returns false when there is nothing to remove. */
    public boolean removeLast() {
        if (count == 0) {
            return false;
        }
        utterances[--count] = null;
        return true;
    }

    public String title() {
        return Lang.ENGLISH_NAMES[doctorLang] + " ↔ " + Lang.ENGLISH_NAMES[patientLang];
    }

    /** File line: C|id|startedAt|doctorLang|patientLang|aiSummary */
    public String toLine() {
        return "C|" + id + "|" + startedAt + "|" + Lang.CODES[doctorLang] + "|" + Lang.CODES[patientLang] + "|"
                + TextFile.encode(aiSummary);
    }

    public static Consultation fromLine(String[] f) {
        Consultation c = new Consultation(Integer.parseInt(f[1]), LocalDateTime.parse(f[2]), Lang.index(f[3]), Lang.index(f[4]));
        String summary = f.length > 5 ? TextFile.decode(f[5]) : "";
        c.aiSummary = summary.isEmpty() ? null : summary;
        return c;
    }

    public void toJson(JsonBuilder j, boolean withUtterances) {
        j.beginObject().field("id", id).field("startedAt", startedAt.toString()).field("title", title())
                .field("doctorLang", Lang.CODES[doctorLang]).field("patientLang", Lang.CODES[patientLang])
                .field("utteranceCount", count);
        if (withUtterances) {
            j.key("utterances").beginArray();
            for (int i = 0; i < count; i++) {
                utterances[i].toJson(j);
            }
            j.endArray();
        } else {
            j.field("preview", count == 0 ? null : utterances[0].getOriginal());
        }
        j.endObject();
    }
}
