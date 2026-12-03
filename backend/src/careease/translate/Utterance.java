package careease.translate;

import careease.model.Lang;
import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/** One thing said during a consultation: who said it, the exact words, and the translation (if any). */
public class Utterance {
    private final int id;
    private final int consultationId;
    private final String speaker;     // Phrase.DOCTOR or Phrase.PATIENT
    private final int fromLang;
    private final int toLang;
    private final String original;
    private final String translated;  // null when it could not be translated
    private final String method;      // PHRASEBOOK, AI, SAME or NONE
    private final LocalDateTime time;

    public Utterance(int id, int consultationId, String speaker, int fromLang, int toLang, String original,
                     String translated, String method, LocalDateTime time) {
        this.id = id;
        this.consultationId = consultationId;
        this.speaker = speaker;
        this.fromLang = fromLang;
        this.toLang = toLang;
        this.original = original;
        this.translated = translated;
        this.method = method;
        this.time = time;
    }

    public int getId() { return id; }
    public int getConsultationId() { return consultationId; }
    public String getSpeaker() { return speaker; }
    public boolean isDoctor() { return Phrase.DOCTOR.equals(speaker); }
    public int getFromLang() { return fromLang; }
    public int getToLang() { return toLang; }
    public String getOriginal() { return original; }
    public String getTranslated() { return translated; }
    public String getMethod() { return method; }

    /** The words in the given language if we have them (original or translation), otherwise the original. */
    public String textIn(int lang) {
        if (lang == toLang && translated != null) {
            return translated;
        }
        return original;
    }

    public boolean isQuestion() {
        String t = original.trim();
        return t.endsWith("?") || t.endsWith("？");
    }

    /** File line: U|consultationId|id|speaker|from|to|method|time|original|translated */
    public String toLine() {
        return "U|" + consultationId + "|" + id + "|" + speaker + "|" + Lang.CODES[fromLang] + "|" + Lang.CODES[toLang]
                + "|" + method + "|" + time + "|" + TextFile.encode(original) + "|" + TextFile.encode(translated);
    }

    public static Utterance fromLine(String[] f) {
        String translated = TextFile.decode(f[9]);
        return new Utterance(Integer.parseInt(f[2]), Integer.parseInt(f[1]), f[3], Lang.index(f[4]), Lang.index(f[5]),
                TextFile.decode(f[8]), translated.isEmpty() ? null : translated, f[6], LocalDateTime.parse(f[7]));
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("speaker", speaker)
                .field("fromLang", Lang.CODES[fromLang]).field("toLang", Lang.CODES[toLang])
                .field("original", original).field("translated", translated).field("method", method)
                .field("time", time.toString()).endObject();
    }
}
