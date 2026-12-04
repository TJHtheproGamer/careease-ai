package careease.rehab;

import careease.util.JsonBuilder;

/**
 * A gentle exercise RehabVision can count. Each subclass says which joint angle to watch and where the
 * "rest" and "target" positions are. The thresholds can be adjusted (within safe limits) to match what a
 * physiotherapist asked for.
 *
 * Each one also checks the whole body against its own movement criteria ({@link #checkForm}) and describes
 * a target posture for the digital twin ({@link #referenceRest}, {@link #referenceTarget}).
 *
 * Inheritance hierarchy: Exercise <- SitToStand, ArmRaise, MarchingKneeLift, ChairSquat, SideArmRaise,
 * SeatedKneeExtension, SeatedMarch, HamstringCurl, SideLegRaise, SideStretch
 */
public abstract class Exercise {
    public abstract String key();

    /** Name in the given language (index = Lang.EN..Lang.TA). */
    public abstract String name(int lang);

    /** One-sentence how-to in the given language. */
    public abstract String howTo(int lang);

    /** What it is good for, in a few words, in the given language. */
    public abstract String benefit(int lang);

    /** "SEATED", "STANDING" or "EITHER" - how the person does it. */
    public abstract String position();

    /** "FRONT" or "SIDE" - which way to face the camera. */
    public abstract String view();

    /** The joint angle this exercise watches, or NaN if the needed body points are not visible. */
    public abstract double measure(Pose p);

    /** True when the angle gets bigger as the person moves towards the target (e.g. standing up straightens the knee). */
    public abstract boolean increasesTowardTarget();

    public abstract double defaultRest();

    public abstract double defaultTarget();

    /** The loosest and strictest target allowed. */
    public abstract double minTarget();

    public abstract double maxTarget();

    /** How far (degrees) the target must be from the rest position. Small movements override this. */
    public double minRange() {
        return 25;
    }

    /** Which joint is measured, for the screen, e.g. "knee". */
    public abstract String joint();

    /** Index of the measured joint in the reference arrays: 0 knee, 1 hip, 2 shoulder (other joints override referenceTarget). */
    public int mainJoint() {
        String jn = joint();
        return jn.equals("knee") ? 0 : jn.equals("hip") ? 1 : 2;
    }

    /** Checks the movement criteria for one frame; returns a {@link FormCheck} code. Subclasses add their own. */
    public int checkForm(JointAngles j) {
        return FormCheck.GOOD;
    }

    /** The demonstrated starting posture as {knee, hip, shoulder} angles (side view). Default: standing, arms down. */
    public double[] referenceRest() {
        return new double[] {175, 175, 15};
    }

    /** The demonstrated posture at the chosen target angle. Default: the rest posture with the measured joint at the target. */
    public double[] referenceTarget(double target) {
        double[] r = referenceRest();
        r[mainJoint()] = target;
        return r;
    }

    /** True when the angle has reached the target position. */
    public boolean atTarget(double angle, double target) {
        return increasesTowardTarget() ? angle >= target : angle <= target;
    }

    /** True when the angle is back in the rest position. */
    public boolean atRest(double angle, double rest) {
        return increasesTowardTarget() ? angle <= rest : angle >= rest;
    }

    /** 0 at rest, 1 at the target - used for the progress bar. */
    public double progress(double angle, double rest, double target) {
        double p = (angle - rest) / (target - rest);
        return Math.max(0, Math.min(1, p));
    }

    /** Picks the side with the clearer view of the camera. */
    protected static double clearerSide(Pose p, int la, int lb, int lc, int ra, int rb, int rc) {
        double left = p.angle(la, lb, lc);
        double right = p.angle(ra, rb, rc);
        if (Double.isNaN(left)) {
            return right;
        }
        if (Double.isNaN(right)) {
            return left;
        }
        return p.visibility(la, lb, lc) >= p.visibility(ra, rb, rc) ? left : right;
    }

    public void toJson(JsonBuilder j, int lang) {
        j.beginObject().field("key", key()).field("name", name(lang)).field("howTo", howTo(lang)).field("benefit", benefit(lang))
                .field("position", position()).field("view", view()).field("joint", joint())
                .field("defaultRest", defaultRest()).field("defaultTarget", defaultTarget())
                .field("minTarget", minTarget()).field("maxTarget", maxTarget())
                .field("increases", increasesTowardTarget()).endObject();
    }
}
