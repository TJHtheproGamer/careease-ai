package careease.brain;

import careease.util.JsonBuilder;

/**
 * One question in a brain game. "pictures" is what the person looks at (a row, a grid, or the pictures to remember);
 * "choices" are the big buttons; "answer" is the index of the right choice and is only sent after they answer.
 */
public class BrainRound {
    private final String kind;        // ODD, COUNT, NEXT or REMEMBER - which question to ask on screen
    private final String[] pictures;
    private final String target;      // the picture to count (COUNT only), otherwise ""
    private final String[] choices;
    private final int answer;
    private final int showSeconds;    // how long the pictures stay before they hide (REMEMBER only), otherwise 0

    public BrainRound(String kind, String[] pictures, String target, String[] choices, int answer, int showSeconds) {
        this.kind = kind;
        this.pictures = pictures;
        this.target = target;
        this.choices = choices;
        this.answer = answer;
        this.showSeconds = showSeconds;
    }

    public String getKind() { return kind; }
    public String[] getPictures() { return pictures; }
    public String getTarget() { return target; }
    public String[] getChoices() { return choices; }
    public int getAnswer() { return answer; }
    public int getShowSeconds() { return showSeconds; }

    /** The question without the answer. */
    public void toJson(JsonBuilder j) {
        j.beginObject().field("kind", kind).field("target", target).field("showSeconds", showSeconds).key("pictures").beginArray();
        for (String p : pictures) {
            j.value(p);
        }
        j.endArray().key("choices").beginArray();
        for (String c : choices) {
            j.value(c);
        }
        j.endArray().endObject();
    }
}
