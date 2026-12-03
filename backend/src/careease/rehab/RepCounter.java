package careease.rehab;

import careease.util.JsonBuilder;

/**
 * Counts repetitions from a stream of joint angles. A repetition is: leave the rest position, reach the
 * target, and come back to rest. Turning back before the target is a partial rep (not counted), and a rep
 * done in under 1.2 seconds gets a "slow down" tip.
 */
public class RepCounter {
    public static final String REST = "REST", MOVING = "MOVING", TARGET = "TARGET";
    public static final long MIN_REP_MILLIS = 1200;

    // feedback codes
    public static final int READY = 0, NOT_VISIBLE = 1, KEEP_GOING = 2, A_LITTLE_MORE = 3, BACK_SLOWLY = 4,
            GOOD_REP = 5, SLOW_DOWN = 6, GOAL_REACHED = 7;
    private static final String[] CODES = {"READY", "NOT_VISIBLE", "KEEP_GOING", "A_LITTLE_MORE", "BACK_SLOWLY",
            "GOOD_REP", "SLOW_DOWN", "GOAL_REACHED"};
    private static final String[][] MESSAGES = {
        {"Ready when you are. Move slowly.", "Move so your whole body is in the picture.", "Keep going…",
            "Nearly! Try to go a little further, only if it is comfortable.", "Good, now go back slowly.",
            "Well done!", "Well done. Try to go a little slower.", "You reached your goal. Great work!"},
        {"Mulakan bila bersedia. Bergerak perlahan-lahan.", "Pastikan seluruh badan anda dalam gambar.", "Teruskan…",
            "Hampir! Cuba sedikit lagi, hanya jika selesa.", "Bagus, sekarang kembali perlahan-lahan.",
            "Syabas!", "Syabas. Cuba bergerak lebih perlahan.", "Anda mencapai matlamat. Hebat!"},
        {"准备好就开始，动作要慢。", "请让整个身体都在画面里。", "继续…",
            "差一点！如果舒服的话，再多做一点。", "很好，现在慢慢回去。",
            "做得好！", "做得好，试着再慢一点。", "您达到目标了，太棒了！"},
        {"தயாரானதும் தொடங்குங்கள். மெதுவாக அசையுங்கள்.", "உங்கள் முழு உடலும் படத்தில் தெரியும்படி நில்லுங்கள்.", "தொடருங்கள்…",
            "கிட்டத்தட்ட! வசதியாக இருந்தால் மட்டும் சற்று மேலே முயலுங்கள்.", "நல்லது, இப்போது மெதுவாகத் திரும்புங்கள்.",
            "நன்று!", "நன்று. சற்று மெதுவாகச் செய்ய முயலுங்கள்.", "உங்கள் இலக்கை அடைந்தீர்கள். அருமை!"},
    };

    private final Exercise exercise;
    private final double rest;
    private final double target;
    private final int targetReps;
    private String phase = REST;
    private int reps;
    private int fastReps;
    private int partialReps;
    private double best = Double.NaN;
    private double lastAngle = Double.NaN;
    private long repStart;
    private int feedback = READY;
    private int frames;
    private int hiddenFrames;
    private JointAngles joints;
    private int form = FormCheck.NOT_VISIBLE;
    private int goodFormFrames;
    private int adjustFrames;

    public RepCounter(Exercise exercise, double rest, double target, int targetReps) {
        this.exercise = exercise;
        this.rest = rest;
        this.target = target;
        this.targetReps = targetReps;
    }

    /** Feeds one camera frame's angle (NaN = body not visible) taken at time t (milliseconds). */
    public void process(double angle, long t) {
        frames++;
        lastAngle = angle;
        if (Double.isNaN(angle)) {
            hiddenFrames++;
            feedback = NOT_VISIBLE;
            return;
        }
        if (Double.isNaN(best) || (exercise.increasesTowardTarget() ? angle > best : angle < best)) {
            best = angle;
        }
        boolean atTarget = exercise.atTarget(angle, target);
        boolean atRest = exercise.atRest(angle, rest);
        switch (phase) {
            case REST:
                if (atTarget) {
                    phase = TARGET;
                    repStart = t;
                    feedback = BACK_SLOWLY;
                } else if (!atRest) {
                    phase = MOVING;
                    repStart = t;
                    feedback = KEEP_GOING;
                } else if (feedback == NOT_VISIBLE) {
                    feedback = READY;
                }
                break;
            case MOVING:
                if (atTarget) {
                    phase = TARGET;
                    feedback = BACK_SLOWLY;
                } else if (atRest) {
                    phase = REST;
                    partialReps++;
                    feedback = A_LITTLE_MORE;
                }
                break;
            default: // TARGET: wait until back at rest
                if (atRest) {
                    phase = REST;
                    reps++;
                    if (t - repStart < MIN_REP_MILLIS) {
                        fastReps++;
                        feedback = SLOW_DOWN;
                    } else {
                        feedback = GOOD_REP;
                    }
                    if (reps == targetReps) {
                        feedback = GOAL_REACHED;
                    }
                }
                break;
        }
    }

    /** The whole-body check for the same frame (digital twin): every joint angle and the exercise's form rule. */
    public void checkBody(JointAngles j) {
        joints = j;
        form = Double.isNaN(lastAngle) ? FormCheck.NOT_VISIBLE : exercise.checkForm(j); // polymorphic checkForm()
        if (form == FormCheck.GOOD) {
            goodFormFrames++;
        } else if (form != FormCheck.NOT_VISIBLE) {
            adjustFrames++;
        }
    }

    /** Share of visible frames with good form, 0..100, or -1 before any visible frame. */
    public int goodFormPercent() {
        int seen = goodFormFrames + adjustFrames;
        return seen == 0 ? -1 : (int) Math.round(100.0 * goodFormFrames / seen);
    }

    public int getReps() { return reps; }
    public int getFastReps() { return fastReps; }
    public int getPartialReps() { return partialReps; }
    public int getTargetReps() { return targetReps; }
    public double getBest() { return best; }
    public double getRest() { return rest; }
    public double getTarget() { return target; }
    public Exercise getExercise() { return exercise; }
    public int getFrames() { return frames; }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("exercise", exercise.key()).field("phase", phase).field("reps", reps)
                .field("targetReps", targetReps).field("fastReps", fastReps).field("partialReps", partialReps)
                .field("goalReached", reps >= targetReps);
        if (Double.isNaN(lastAngle)) {
            j.key("angle").nullValue().field("progress", 0.0);
        } else {
            j.field("angle", Math.round(lastAngle)).field("progress", exercise.progress(lastAngle, rest, target));
        }
        j.key("best").raw(Double.isNaN(best) ? "null" : String.valueOf(Math.round(best)))
                .field("rest", rest).field("target", target)
                .field("feedbackCode", CODES[feedback]).field("feedback", MESSAGES[lang][feedback])
                .field("visibleShare", frames == 0 ? 0.0 : (frames - hiddenFrames) / (double) frames)
                .field("formStatus", FormCheck.status(form)).field("formCode", FormCheck.code(form))
                .field("formTip", FormCheck.tip(form, lang)).field("goodFormPercent", goodFormPercent());
        j.key("joints");
        if (joints == null) {
            j.nullValue();
        } else {
            joints.toJson(j);
        }
        j.key("reference").beginObject().field("main", exercise.joint());
        reference(j, "rest", exercise.referenceRest());
        reference(j, "target", exercise.referenceTarget(target));
        j.endObject().endObject();
    }

    private static void reference(JsonBuilder j, String key, double[] a) {
        j.key(key).beginObject().field("knee", Math.round(a[0])).field("hip", Math.round(a[1]))
                .field("shoulder", Math.round(a[2])).endObject();
    }
}
