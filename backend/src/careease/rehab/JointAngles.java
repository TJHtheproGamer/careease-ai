package careease.rehab;

import careease.util.JsonBuilder;

/**
 * Every joint angle of one camera frame, for the digital twin: both knees, both hips, both shoulders and
 * how far the upper body leans from upright. NaN means that joint could not be seen.
 */
public class JointAngles {
    public final double leftKnee, rightKnee, leftHip, rightHip, leftShoulder, rightShoulder;
    /** Upper-body lean from vertical in degrees (0 = upright), NaN when shoulders or hips are hidden. */
    public final double trunkLean;

    public JointAngles(Pose p) {
        leftKnee = p.angle(Pose.L_HIP, Pose.L_KNEE, Pose.L_ANKLE);
        rightKnee = p.angle(Pose.R_HIP, Pose.R_KNEE, Pose.R_ANKLE);
        leftHip = p.angle(Pose.L_SHOULDER, Pose.L_HIP, Pose.L_KNEE);
        rightHip = p.angle(Pose.R_SHOULDER, Pose.R_HIP, Pose.R_KNEE);
        leftShoulder = p.angle(Pose.L_HIP, Pose.L_SHOULDER, Pose.L_ELBOW);
        rightShoulder = p.angle(Pose.R_HIP, Pose.R_SHOULDER, Pose.R_ELBOW);
        trunkLean = p.trunkLean();
    }

    /** The clearer of two sides: the one that was seen, or the average when both were. */
    public static double either(double left, double right) {
        if (Double.isNaN(left)) {
            return right;
        }
        if (Double.isNaN(right)) {
            return left;
        }
        return (left + right) / 2;
    }

    /** Left/right difference, or NaN unless both sides were seen. */
    public static double difference(double left, double right) {
        return Double.isNaN(left) || Double.isNaN(right) ? Double.NaN : Math.abs(left - right);
    }

    public double knee() { return either(leftKnee, rightKnee); }
    public double hip() { return either(leftHip, rightHip); }
    public double shoulder() { return either(leftShoulder, rightShoulder); }

    public void toJson(JsonBuilder j) {
        j.beginObject();
        put(j, "knee", knee());
        put(j, "hip", hip());
        put(j, "shoulder", shoulder());
        put(j, "leftKnee", leftKnee);
        put(j, "rightKnee", rightKnee);
        put(j, "leftHip", leftHip);
        put(j, "rightHip", rightHip);
        put(j, "leftShoulder", leftShoulder);
        put(j, "rightShoulder", rightShoulder);
        put(j, "trunkLean", trunkLean);
        j.endObject();
    }

    private static void put(JsonBuilder j, String key, double v) {
        j.key(key);
        if (Double.isNaN(v)) {
            j.nullValue();
        } else {
            j.value(Math.round(v));
        }
    }
}
