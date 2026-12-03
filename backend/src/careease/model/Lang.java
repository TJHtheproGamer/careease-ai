package careease.model;

import careease.exception.InvalidInputException;

/** The four languages CareEase supports. Language-specific text is kept in arrays indexed by these numbers. */
public final class Lang {
    public static final int EN = 0;
    public static final int MS = 1;
    public static final int ZH = 2;
    public static final int TA = 3;

    public static final String[] CODES = {"en", "ms", "zh", "ta"};
    public static final String[] ENGLISH_NAMES = {"English", "Malay", "Mandarin Chinese", "Tamil"};

    private Lang() {
    }

    /** Index of a language code; unknown codes fall back to English. */
    public static int index(String code) {
        for (int i = 0; i < CODES.length; i++) {
            if (CODES[i].equals(code)) {
                return i;
            }
        }
        return EN;
    }

    /**
     * Guesses which of the four languages a sentence is in, so the assistant can answer in the language the person
     * actually spoke: Chinese characters -> Mandarin, Tamil script -> Tamil, common Malay words -> Malay.
     * Latin text without Malay words is English unless the chosen language is already English or Malay.
     */
    public static int detect(String text, int fallback) {
        if (text == null) {
            return fallback;
        }
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c >= '\u4e00' && c <= '\u9fff') {
                return ZH;
            }
            if (c >= '\u0b80' && c <= '\u0bff') {
                return TA;
            }
        }
        String lower = text.toLowerCase();
        if (java.util.regex.Pattern.compile("\\b(saya|tidak|tak|sihat|doktor|nak|mahu|ubat|temujanji|jumpa|klinik|sakit|tolong|boleh|apa|apakah|itu|maksud|buka|tunjuk|keluarga|laporan|terangkan)\\b")
                .matcher(lower).find()) {
            return MS;
        }
        boolean hasLetter = java.util.regex.Pattern.compile("[a-z]").matcher(lower).find();
        if (hasLetter && (fallback == ZH || fallback == TA)) {
            return EN;
        }
        return fallback;
    }

    /** Like {@link #index(String)} but rejects unsupported codes. */
    public static int require(String code) throws InvalidInputException {
        for (int i = 0; i < CODES.length; i++) {
            if (CODES[i].equals(code)) {
                return i;
            }
        }
        throw new InvalidInputException("language", "Unsupported language: " + code);
    }
}
