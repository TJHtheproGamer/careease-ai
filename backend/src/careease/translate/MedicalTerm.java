package careease.translate;

import careease.util.JsonBuilder;

/** A medical word with the other ways people write it, and a plain explanation in each language. */
public class MedicalTerm {
    private final String term;
    private final String[] aliases;   // lower case, any language
    private final String[] plain;     // index = Lang.EN..Lang.TA

    public MedicalTerm(String term, String[] aliases, String en, String ms, String zh, String ta) {
        this.term = term;
        this.aliases = aliases;
        this.plain = new String[] {en, ms, zh, ta};
    }

    public String getTerm() { return term; }

    public String plain(int lang) {
        return plain[lang];
    }

    /** True when the term (or one of its aliases) appears in the text as a whole word. */
    public boolean foundIn(String lowerText) {
        if (contains(lowerText, term.toLowerCase())) {
            return true;
        }
        for (int i = 0; i < aliases.length; i++) {
            if (contains(lowerText, aliases[i])) {
                return true;
            }
        }
        return false;
    }

    /** Latin words must stand alone ("dose" is not found inside "overdose"); Chinese and Tamil are matched anywhere. */
    private static boolean contains(String text, String word) {
        int from = 0;
        while (true) {
            int at = text.indexOf(word, from);
            if (at < 0) {
                return false;
            }
            boolean latin = word.charAt(0) < 128;
            int end = at + word.length();
            boolean startOk = !latin || at == 0 || !Character.isLetter(text.charAt(at - 1));
            boolean endOk = !latin || end == text.length() || !Character.isLetter(text.charAt(end));
            if (startOk && endOk) {
                return true;
            }
            from = at + 1;
        }
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("term", term).field("plain", plain[lang]).endObject();
    }
}
