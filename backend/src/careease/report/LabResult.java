package careease.report;

import careease.util.JsonBuilder;

/**
 * One measured value read from a report line, e.g. "Haemoglobin 10.5 g/dL (12.0 - 15.0) L".
 * Its status comes only from what the report printed: the reference range, or else the report's own H/L mark.
 */
public class LabResult {
    public static final String NO_RANGE = "NO_RANGE";

    private static final String[][] STATUS_TEXT = {
            // BELOW, WITHIN, ABOVE, report says low, report says high, no range
            {"Below the range shown on your report", "Within the range shown on your report", "Above the range shown on your report",
                    "Your report marks this result as low", "Your report marks this result as high", "Your report shows no range for this test"},
            {"Di bawah julat yang ditunjukkan dalam laporan anda", "Dalam julat yang ditunjukkan dalam laporan anda",
                    "Di atas julat yang ditunjukkan dalam laporan anda", "Laporan anda menandakan keputusan ini sebagai rendah",
                    "Laporan anda menandakan keputusan ini sebagai tinggi", "Laporan anda tidak menunjukkan julat untuk ujian ini"},
            {"低于报告上的参考范围", "在报告上的参考范围内", "高于报告上的参考范围", "报告把这项结果标为偏低", "报告把这项结果标为偏高", "报告上没有这项检查的参考范围"},
            {"உங்கள் அறிக்கையில் உள்ள வரம்புக்குக் கீழே", "உங்கள் அறிக்கையில் உள்ள வரம்புக்குள்", "உங்கள் அறிக்கையில் உள்ள வரம்புக்கு மேலே",
                    "உங்கள் அறிக்கை இதைக் குறைவு எனக் குறிக்கிறது", "உங்கள் அறிக்கை இதை அதிகம் எனக் குறிக்கிறது", "இந்தச் சோதனைக்கு உங்கள் அறிக்கையில் வரம்பு இல்லை"},
    };
    private static final String[] OUTSIDE_NOTE = {
            "A result outside the range does not by itself mean something is wrong. Many everyday things can affect it. Only your doctor can say what it means for you.",
            "Keputusan di luar julat tidak semestinya bermaksud ada masalah. Banyak perkara harian boleh mempengaruhinya. Hanya doktor anda boleh menerangkan maksudnya untuk anda.",
            "结果超出范围本身并不一定表示有问题，很多日常因素都可能影响它。只有您的医生能说明这对您意味着什么。",
            "வரம்புக்கு வெளியே உள்ள முடிவு தானாகவே ஏதோ தவறு என்று பொருள்படாது. பல அன்றாட விஷயங்கள் இதைப் பாதிக்கலாம். அது உங்களுக்கு என்ன பொருள் என்று உங்கள் மருத்துவர் மட்டுமே சொல்ல முடியும்."};
    private static final String[] UNKNOWN_MEANING = {
            "CareEase does not have a plain explanation for this test yet. Ask your doctor what it measures.",
            "CareEase belum mempunyai penerangan mudah untuk ujian ini. Tanya doktor anda apa yang diukur.",
            "CareEase 还没有这项检查的通俗解释。请问医生它测量的是什么。",
            "இந்தச் சோதனைக்கு CareEase இடம் இன்னும் எளிய விளக்கம் இல்லை. அது எதை அளவிடுகிறது என்று உங்கள் மருத்துவரிடம் கேளுங்கள்."};

    private final String line;
    private final String nameAsWritten;
    private final LabTest test;       // null when CareEase does not know the test
    private final double value;
    private final String valueText;   // exactly as printed
    private final String unit;
    private final ReferenceRange range; // null when the report shows none
    private final String reportFlag;  // "H", "L" or null

    public LabResult(String line, String nameAsWritten, LabTest test, double value, String valueText, String unit,
                     ReferenceRange range, String reportFlag) {
        this.line = line;
        this.nameAsWritten = nameAsWritten;
        this.test = test;
        this.value = value;
        this.valueText = valueText;
        this.unit = unit;
        this.range = range;
        this.reportFlag = reportFlag;
    }

    public LabTest getTest() { return test; }
    public double getValue() { return value; }
    public String getUnit() { return unit; }
    public ReferenceRange getRange() { return range; }
    public String getNameAsWritten() { return nameAsWritten; }
    public String getValueText() { return valueText; }

    /** BELOW / WITHIN / ABOVE from the printed range; else from the report's H/L mark; else NO_RANGE. */
    public String status() {
        if (range != null) {
            return range.classify(value);
        }
        if ("H".equals(reportFlag)) {
            return ReferenceRange.ABOVE;
        }
        if ("L".equals(reportFlag)) {
            return ReferenceRange.BELOW;
        }
        return NO_RANGE;
    }

    public boolean isOutside() {
        String s = status();
        return s.equals(ReferenceRange.BELOW) || s.equals(ReferenceRange.ABOVE);
    }

    public String displayName(int lang) {
        return test == null ? nameAsWritten : test.name(lang);
    }

    private String statusText(int lang) {
        String s = status();
        if (range == null && s.equals(ReferenceRange.BELOW)) {
            return STATUS_TEXT[lang][3];
        }
        if (range == null && s.equals(ReferenceRange.ABOVE)) {
            return STATUS_TEXT[lang][4];
        }
        return STATUS_TEXT[lang][s.equals(ReferenceRange.BELOW) ? 0 : s.equals(ReferenceRange.WITHIN) ? 1 : s.equals(ReferenceRange.ABOVE) ? 2 : 5];
    }

    public void toJson(JsonBuilder j, int lang, String question) {
        j.beginObject().field("line", line).field("nameAsWritten", nameAsWritten).field("testKey", test == null ? null : test.getKey())
                .field("name", displayName(lang)).field("known", test != null).field("value", value).field("valueText", valueText)
                .field("unit", unit).field("status", status()).field("statusText", statusText(lang))
                .field("reportFlag", reportFlag).field("meaning", test == null ? UNKNOWN_MEANING[lang] : test.meaning(lang))
                .field("outsideNote", isOutside() ? OUTSIDE_NOTE[lang] : null).field("question", question);
        if (range == null) {
            j.key("range").nullValue();
        } else {
            j.key("range").beginObject().field("text", range.text(lang));
            j.key("low");
            if (Double.isNaN(range.low())) {
                j.nullValue();
            } else {
                j.value(range.low());
            }
            j.key("high");
            if (Double.isNaN(range.high())) {
                j.nullValue();
            } else {
                j.value(range.high());
            }
            j.endObject();
        }
        j.endObject();
    }
}
