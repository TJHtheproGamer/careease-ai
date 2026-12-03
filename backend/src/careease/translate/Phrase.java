package careease.translate;

import careease.util.JsonBuilder;

/** One checked sentence of the offline phrasebook, written in all four languages (index = Lang.EN..Lang.TA). */
public class Phrase {
    public static final String DOCTOR = "DOCTOR";
    public static final String PATIENT = "PATIENT";

    private final String id;
    private final String side;
    private final String[] text;

    public Phrase(String id, String side, String en, String ms, String zh, String ta) {
        this.id = id;
        this.side = side;
        this.text = new String[] {en, ms, zh, ta};
    }

    public String getId() { return id; }
    public String getSide() { return side; }

    public String text(int lang) {
        return text[lang];
    }

    public void toJson(JsonBuilder j) {
        j.beginObject().field("id", id).field("side", side)
                .field("en", text[0]).field("ms", text[1]).field("zh", text[2]).field("ta", text[3]).endObject();
    }
}
