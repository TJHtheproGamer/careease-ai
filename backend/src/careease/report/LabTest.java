package careease.report;

import careease.rx.Patterns;

/**
 * One kind of laboratory measurement CareEase can explain in plain words: what is measured and what doctors
 * generally use it for. It deliberately says nothing about causes or treatment - that is for the doctor.
 */
public class LabTest {
    private final String key;
    private final String aliases;   // regular expression over the lower-case test name
    private final String[] names;   // 4 languages
    private final String[] meaning; // 4 languages

    public LabTest(String key, String aliases, String[] names, String[] meaning) {
        this.key = key;
        this.aliases = aliases;
        this.names = names;
        this.meaning = meaning;
    }

    public String getKey() { return key; }
    public String name(int lang) { return names[lang]; }
    public String meaning(int lang) { return meaning[lang]; }

    public boolean matches(String lowerName) {
        return Patterns.find(lowerName, aliases);
    }
}
