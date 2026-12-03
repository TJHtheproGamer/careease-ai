package careease.model;

import careease.util.JsonBuilder;

/** The single (demo) user and their accessibility + language preferences. No medical identifiers are stored. */
public class Profile {
    private String displayName = "Friend";
    private boolean elderlyMode;
    private boolean highContrast;
    private boolean voiceMode;
    private boolean reduceMotion;
    private String language = "en";
    private boolean darkMode;
    /** Privacy: when false, nothing is ever sent to an AI service, even if a key is set. */
    private boolean aiAllowed = true;
    /** The day the person agreed to the plain-language privacy note (empty until then). */
    private String consentedOn = "";

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String v) { displayName = v; }
    public boolean isElderlyMode() { return elderlyMode; }
    public boolean isVoiceMode() { return voiceMode; }
    public boolean isHighContrast() { return highContrast; }
    public boolean isReduceMotion() { return reduceMotion; }
    public String getLanguage() { return language; }
    public boolean isDarkMode() { return darkMode; }
    public boolean isAiAllowed() { return aiAllowed; }
    public String getConsentedOn() { return consentedOn; }
    public void setDarkMode(boolean v) { darkMode = v; }
    public void setAiAllowed(boolean v) { aiAllowed = v; }
    public void setConsentedOn(String v) { consentedOn = v; }

    public void setPreferences(boolean elderly, boolean contrast, boolean voice, boolean motion, String lang) {
        elderlyMode = elderly;
        highContrast = contrast;
        voiceMode = voice;
        reduceMotion = motion;
        language = lang;
    }

    /** File format: one key=value per line. */
    public String[] toLines() {
        return new String[]{
                "name=" + displayName, "elderly=" + elderlyMode, "contrast=" + highContrast,
                "voice=" + voiceMode, "motion=" + reduceMotion, "language=" + language,
                "dark=" + darkMode, "ai=" + aiAllowed, "consent=" + consentedOn};
    }

    public void readLine(String line) {
        int eq = line.indexOf('=');
        if (eq <= 0) {
            return;
        }
        String k = line.substring(0, eq).trim();
        String v = line.substring(eq + 1).trim();
        switch (k) {
            case "name": displayName = v; break;
            case "elderly": elderlyMode = Boolean.parseBoolean(v); break;
            case "contrast": highContrast = Boolean.parseBoolean(v); break;
            case "voice": voiceMode = Boolean.parseBoolean(v); break;
            case "motion": reduceMotion = Boolean.parseBoolean(v); break;
            case "language": language = normaliseLanguage(v); break;
            case "dark": darkMode = Boolean.parseBoolean(v); break;
            case "ai": aiAllowed = Boolean.parseBoolean(v); break;
            case "consent": consentedOn = v; break;
            default: break;
        }
    }

    private static String normaliseLanguage(String v) {
        return Lang.CODES[Lang.index(v)];
    }

    public void preferencesJson(JsonBuilder j) {
        j.beginObject().field("elderlyMode", elderlyMode).field("highContrast", highContrast)
                .field("voiceMode", voiceMode).field("reduceMotion", reduceMotion).field("language", language)
                .field("darkMode", darkMode).field("aiAllowed", aiAllowed).endObject();
    }
}
