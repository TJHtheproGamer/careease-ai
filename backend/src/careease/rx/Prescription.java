package careease.rx;

import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/**
 * A scanned or typed prescription. The original text is always kept word for word;
 * the items are re-created from it by {@link PrescriptionParser}, so the file only stores what was written.
 */
public class Prescription {
    public static final String PHOTO = "PHOTO";
    public static final String TEXT = "TEXT";
    public static final String SAMPLE = "SAMPLE";

    private final int id;
    private final LocalDateTime createdAt;
    private final String source;
    private final String originalText;
    private String aiExplanation; // null when AI was not used
    private String aiExplanationLang;
    private PrescriptionParser.Result parsed;

    public Prescription(int id, LocalDateTime createdAt, String source, String originalText) {
        this.id = id;
        this.createdAt = createdAt;
        this.source = source;
        this.originalText = originalText;
    }

    public void setParsed(PrescriptionParser.Result parsed) {
        this.parsed = parsed;
    }

    public void setAiExplanation(String text, String langCode) {
        aiExplanation = text;
        aiExplanationLang = langCode;
    }

    public int getId() { return id; }
    public String getSource() { return source; }
    public String getOriginalText() { return originalText; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public int getItemCount() { return parsed.itemCount; }
    public PrescriptionItem getItem(int i) { return parsed.items[i]; }
    public String getAiExplanation() { return aiExplanation; }
    public String getAiExplanationLang() { return aiExplanationLang; }

    public int unclearCount() {
        int n = 0;
        for (int i = 0; i < parsed.itemCount; i++) {
            if (!parsed.items[i].isClear()) {
                n++;
            }
        }
        return n;
    }

    /** File format: id|createdAt|source|aiLang|encoded original text|encoded AI explanation */
    public String toLine() {
        return id + "|" + createdAt + "|" + source + "|" + (aiExplanationLang == null ? "" : aiExplanationLang) + "|"
                + TextFile.encode(originalText) + "|" + TextFile.encode(aiExplanation == null ? "" : aiExplanation);
    }

    public static Prescription fromLine(String[] f) {
        Prescription p = new Prescription(Integer.parseInt(f[0]), LocalDateTime.parse(f[1]), f[2], TextFile.decode(f[4]));
        String ai = f.length > 5 ? TextFile.decode(f[5]) : "";
        if (!ai.isEmpty()) {
            p.setAiExplanation(ai, f[3]);
        }
        return p;
    }

    public void toJson(JsonBuilder j, int lang, boolean aiLive) {
        j.beginObject().field("id", id).field("createdAt", createdAt.toString()).field("source", source)
                .field("originalText", originalText).field("otherText", parsed.otherText)
                .field("unclearCount", unclearCount())
                .field("aiExplanation", aiExplanation).field("aiExplanationLanguage", aiExplanationLang)
                .field("aiLive", aiLive)
                .field("confirmNote", PhraseBook.confirm(lang));
        j.key("items").beginArray();
        for (int i = 0; i < parsed.itemCount; i++) {
            parsed.items[i].toJson(j, lang);
        }
        j.endArray().endObject();
    }
}
