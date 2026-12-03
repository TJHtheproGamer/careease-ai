package careease.care;

import careease.rx.Patterns;

/**
 * Reads a short spoken answer during a guided task: "yes" / "no" or a choice number ("the second one", "第二个",
 * "dua", "இரண்டு"). This lets an elderly person go through the booking steps by voice only.
 * "No" is checked before "yes" because the Chinese "没有" (no) contains "有" (have).
 */
public final class VoiceAnswer {
    public static final String YES = "YES";
    public static final String NO = "NO";
    public static final String NUMBER = "NUMBER";
    public static final String NONE = "NONE";

    private static final String NO_WORDS = "\\b(no|nope|not|none|nothing|tidak|tak|bukan|takde|tiada)\\b|没有|没|不是|不要|不|இல்லை|வேண்டாம்";
    private static final String YES_WORDS = "\\b(yes|yeah|yep|ok|okay|sure|correct|confirm|book it|ya|ye|betul|boleh|setuju)\\b"
            + "|是|对|好|可以|有|确认|ஆம்|சரி|ஆமாம்";

    /** Word lists for 1 to 9, in English, Malay, Chinese and Tamil. */
    private static final String[][] NUMBER_WORDS = {
            {"one", "first", "satu", "pertama", "一", "ஒன்று", "முதல்"},
            {"two", "second", "dua", "kedua", "二", "两", "இரண்டு"},
            {"three", "third", "tiga", "ketiga", "三", "மூன்று"},
            {"four", "fourth", "empat", "keempat", "四", "நான்கு"},
            {"five", "fifth", "lima", "kelima", "五", "ஐந்து"},
            {"six", "sixth", "enam", "keenam", "六", "ஆறு"},
            {"seven", "seventh", "tujuh", "ketujuh", "七", "ஏழு"},
            {"eight", "eighth", "lapan", "kelapan", "八", "எட்டு"},
            {"nine", "ninth", "sembilan", "kesembilan", "九", "ஒன்பது"},
    };

    private final String kind;
    private final int number;

    private VoiceAnswer(String kind, int number) {
        this.kind = kind;
        this.number = number;
    }

    public String getKind() { return kind; }
    public int getNumber() { return number; }

    /** Understands a yes/no answer (when expectNumber is false) or a choice number (when true). */
    public static VoiceAnswer parse(String heard, boolean expectNumber) {
        String lower = heard == null ? "" : heard.trim().toLowerCase();
        if (expectNumber) {
            int n = number(lower);
            return n > 0 ? new VoiceAnswer(NUMBER, n) : new VoiceAnswer(NONE, 0);
        }
        if (Patterns.find(lower, NO_WORDS)) {
            return new VoiceAnswer(NO, 0);
        }
        if (Patterns.find(lower, YES_WORDS)) {
            return new VoiceAnswer(YES, 0);
        }
        return new VoiceAnswer(NONE, 0);
    }

    private static int number(String lower) {
        for (int i = 0; i < lower.length(); i++) {
            char c = lower.charAt(i);
            if (c >= '1' && c <= '9' && (i + 1 == lower.length() || !Character.isDigit(lower.charAt(i + 1)))) {
                return c - '0';
            }
        }
        for (int n = 0; n < NUMBER_WORDS.length; n++) {
            for (int k = 0; k < NUMBER_WORDS[n].length; k++) {
                String w = NUMBER_WORDS[n][k];
                boolean latin = w.charAt(0) < 128;
                if (latin ? Patterns.find(lower, "\\b" + w + "\\b") : lower.contains(w)) {
                    return n + 1;
                }
            }
        }
        return 0;
    }
}
