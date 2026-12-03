package careease.garden;

import java.util.regex.Pattern;

/**
 * A kind of heavy thought Rainy Thoughts can gently respond to without AI. Each theme recognises its own words
 * (in all four languages) and has a warm acknowledgement, two gentle questions and a balanced way to look at it.
 * The wording never argues with the feeling, never forces positivity and never diagnoses.
 *
 * Inheritance hierarchy: ThoughtTheme <- SelfCriticismTheme, WorryTheme, LonelinessTheme, TirednessTheme, GeneralTheme
 */
public abstract class ThoughtTheme {
    /** WORRY, SELF_CRITICISM, LONELY, TIRED or GENERAL. */
    public abstract String key();

    /** Words that point to this theme; null matches everything (the general theme). */
    protected abstract Pattern words();

    /** Per language: {acknowledgement, question 1, question 2, balanced view}. */
    protected abstract String[][] text();

    public boolean matches(String thought) {
        return words() == null || words().matcher(thought).find();
    }

    public String acknowledge(int lang) { return text()[lang][0]; }

    public String[] questions(int lang) {
        return new String[] {text()[lang][1], text()[lang][2]};
    }

    public String balancedView(int lang) { return text()[lang][3]; }

    protected static Pattern words(String regex) {
        return Pattern.compile(regex, Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    }
}
