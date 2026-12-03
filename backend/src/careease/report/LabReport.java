package careease.report;

import careease.util.JsonBuilder;
import careease.util.TextFile;

import java.time.LocalDateTime;

/**
 * One uploaded or pasted laboratory report. Only the original text is saved; the results are read again by
 * {@link LabReportParser} when the file is loaded, so the explanation always matches the current rules.
 */
public class LabReport {
    public static final String SAMPLE = "SAMPLE", TEXT = "TEXT", PHOTO = "PHOTO";

    private static final String[][] GENERAL_QUESTIONS = {
            {"Which of these results matter most for me?", "Do I need any follow-up test, and when?",
                    "Is there anything I should do differently before my next blood test (for example, fasting)?"},
            {"Keputusan mana yang paling penting untuk saya?", "Adakah saya perlu ujian susulan, dan bila?",
                    "Adakah apa-apa yang perlu saya lakukan secara berbeza sebelum ujian darah seterusnya (contohnya berpuasa)?"},
            {"这些结果中哪些对我最重要？", "我需要复查吗？什么时候？", "下次验血前我需要注意什么吗（例如空腹）？"},
            {"இந்த முடிவுகளில் எனக்கு மிக முக்கியமானவை எவை?", "எனக்கு மீண்டும் சோதனை தேவையா, எப்போது?",
                    "அடுத்த இரத்தப் பரிசோதனைக்கு முன் நான் வேறு ஏதாவது செய்ய வேண்டுமா (உதாரணமாக, வெறும் வயிறு)?"},
    };
    /** %1$s name, %2$s value with unit, %3$s range. */
    private static final String[][] OUTSIDE_QUESTION = {
            {"My %1$s was %2$s, below the report's range (%3$s). What could this mean for me?",
                    "My %1$s was %2$s, above the report's range (%3$s). What could this mean for me?"},
            {"%1$s saya ialah %2$s, di bawah julat laporan (%3$s). Apakah maksudnya untuk saya?",
                    "%1$s saya ialah %2$s, di atas julat laporan (%3$s). Apakah maksudnya untuk saya?"},
            {"我的%1$s是 %2$s，低于报告的参考范围（%3$s）。这对我意味着什么？",
                    "我的%1$s是 %2$s，高于报告的参考范围（%3$s）。这对我意味着什么？"},
            {"என் %1$s %2$s, அறிக்கையின் வரம்புக்குக் கீழே (%3$s). இது எனக்கு என்ன பொருள்?",
                    "என் %1$s %2$s, அறிக்கையின் வரம்புக்கு மேலே (%3$s). இது எனக்கு என்ன பொருள்?"},
    };
    private static final String[] FLAGGED_RANGE = {"marked by the lab", "ditanda oleh makmal", "化验室已标注", "ஆய்வகம் குறித்தது"};
    private static final String[][] NO_RANGE_QUESTION = {
            {"What range should my %1$s be in?"}, {"Apakah julat yang sesuai untuk %1$s saya?"},
            {"我的%1$s应该在什么范围内？"}, {"என் %1$s எந்த வரம்பில் இருக்க வேண்டும்?"},
    };

    private final int id;
    private final LocalDateTime createdAt;
    private final String source;
    private final String originalText;
    private final LabReportParser.Result parsed;
    private String aiExplanation;
    private String aiLanguage;

    public LabReport(int id, LocalDateTime createdAt, String source, String originalText, LabReportParser.Result parsed) {
        this.id = id;
        this.createdAt = createdAt;
        this.source = source;
        this.originalText = originalText;
        this.parsed = parsed;
    }

    public int getId() { return id; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public int getCount() { return parsed.count; }
    public int getOutsideCount() { return parsed.outsideCount; }
    public LabResult get(int i) { return parsed.items[i]; }
    public String getOriginalText() { return originalText; }

    public void setAiExplanation(String text, String language) {
        this.aiExplanation = text;
        this.aiLanguage = language;
    }

    /** The question to ask the doctor about one result (null for a result within its range). */
    public static String questionFor(LabResult r, int lang) {
        String name = r.displayName(lang);
        String withUnit = r.getValueText() + (r.getUnit().isEmpty() ? "" : " " + r.getUnit());
        if (r.isOutside()) {
            String range = r.getRange() == null ? FLAGGED_RANGE[lang] : r.getRange().text(lang);
            boolean below = r.status().equals(ReferenceRange.BELOW);
            return String.format(OUTSIDE_QUESTION[lang][below ? 0 : 1], name, withUnit, range);
        }
        if (r.status().equals(LabResult.NO_RANGE)) {
            return String.format(NO_RANGE_QUESTION[lang][0], name);
        }
        return null;
    }

    public void toJson(JsonBuilder j, int lang, boolean aiLive) {
        j.beginObject().field("id", id).field("createdAt", createdAt.toString()).field("source", source)
                .field("originalText", originalText).field("count", parsed.count).field("outsideCount", parsed.outsideCount)
                .field("unknownCount", parsed.unknownCount).field("aiLive", aiLive)
                .field("aiExplanation", aiExplanation).field("aiExplanationLanguage", aiLanguage)
                .key("results").beginArray();
        for (int i = 0; i < parsed.count; i++) {
            parsed.items[i].toJson(j, lang, questionFor(parsed.items[i], lang));
        }
        j.endArray().key("generalQuestions").beginArray();
        for (int i = 0; i < GENERAL_QUESTIONS[lang].length; i++) {
            j.value(GENERAL_QUESTIONS[lang][i]);
        }
        j.endArray().endObject();
    }

    public void summaryJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("createdAt", createdAt.toString()).field("source", source)
                .field("count", parsed.count).field("outsideCount", parsed.outsideCount).endObject();
    }

    /** id|createdAt|source|text|aiExplanation|aiLanguage (text fields escaped). */
    public String toLine() {
        return id + "|" + createdAt + "|" + source + "|" + TextFile.encode(originalText) + "|"
                + (aiExplanation == null ? "" : TextFile.encode(aiExplanation)) + "|" + (aiLanguage == null ? "" : aiLanguage);
    }

    public static LabReport fromLine(String[] f, LabReportParser parser) {
        String text = TextFile.decode(f[3]);
        LabReport r = new LabReport(Integer.parseInt(f[0]), LocalDateTime.parse(f[1]), f[2], text, parser.parse(text));
        if (f.length > 5 && !f[4].isEmpty()) {
            r.setAiExplanation(TextFile.decode(f[4]), f[5]);
        }
        return r;
    }
}
