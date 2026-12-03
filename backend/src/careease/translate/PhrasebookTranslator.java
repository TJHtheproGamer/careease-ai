package careease.translate;

/** Translates only sentences that are in the {@link Phrasebook}. Works offline and never guesses. */
public class PhrasebookTranslator extends Translator {
    @Override
    public String method() {
        return "PHRASEBOOK";
    }

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public String translate(String text, int from, int to) {
        Phrase p = Phrasebook.match(text, from);
        return p == null ? null : p.text(to);
    }
}
