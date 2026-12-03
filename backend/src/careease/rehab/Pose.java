package careease.rehab;

import careease.exception.InvalidInputException;

/**
 * The 10 body points RehabVision needs, sent by the browser from the camera (MediaPipe Pose) about ten times
 * a second. All angle maths and rep counting happen here in Java.
 * Wire format: "x,y,v;x,y,v;..." in the order of the constants below; x and y are 0..1 of the picture,
 * v is how sure the camera model is that the point is visible (0..1).
 */
public class Pose {
    public static final int L_SHOULDER = 0, R_SHOULDER = 1, L_ELBOW = 2, R_ELBOW = 3, L_HIP = 4, R_HIP = 5,
            L_KNEE = 6, R_KNEE = 7, L_ANKLE = 8, R_ANKLE = 9;
    public static final int POINTS = 10;
    private static final double MIN_VISIBLE = 0.5;

    private final double[] x = new double[POINTS];
    private final double[] y = new double[POINTS];
    private final double[] v = new double[POINTS];

    /** aspect = picture width / height, so angles are measured on the real picture, not a squashed square. */
    public static Pose parse(String text, double aspect) throws InvalidInputException {
        if (text == null || text.isBlank()) {
            throw new InvalidInputException("pose", "No body points were sent.");
        }
        String[] points = text.split(";");
        if (points.length != POINTS) {
            throw new InvalidInputException("pose", "Expected " + POINTS + " body points but got " + points.length + ".");
        }
        Pose p = new Pose();
        for (int i = 0; i < POINTS; i++) {
            String[] n = points[i].split(",");
            if (n.length != 3) {
                throw new InvalidInputException("pose", "Body point " + i + " must be x,y,visibility.");
            }
            try {
                p.x[i] = Double.parseDouble(n[0]) * aspect;
                p.y[i] = Double.parseDouble(n[1]);
                p.v[i] = Double.parseDouble(n[2]);
            } catch (NumberFormatException e) {
                throw new InvalidInputException("pose", "Body point " + i + " is not a number.");
            }
            if (!Double.isFinite(p.x[i]) || !Double.isFinite(p.y[i]) || !Double.isFinite(p.v[i])) {
                throw new InvalidInputException("pose", "Body point " + i + " is not a number.");
            }
        }
        return p;
    }

    public boolean visible(int a, int b, int c) {
        return v[a] >= MIN_VISIBLE && v[b] >= MIN_VISIBLE && v[c] >= MIN_VISIBLE;
    }

    public double visibility(int a, int b, int c) {
        return v[a] + v[b] + v[c];
    }

    /**
     * How far the upper body leans away from upright, in degrees (0 = straight up), measured from the middle of
     * the hips to the middle of the shoulders. Uses whichever side is visible. NaN when neither side is seen.
     */
    public double trunkLean() {
        double sx = 0, sy = 0, hx = 0, hy = 0;
        int sn = 0, hn = 0;
        for (int s = L_SHOULDER; s <= R_SHOULDER; s++) {
            if (v[s] >= MIN_VISIBLE) {
                sx += x[s];
                sy += y[s];
                sn++;
            }
        }
        for (int h = L_HIP; h <= R_HIP; h++) {
            if (v[h] >= MIN_VISIBLE) {
                hx += x[h];
                hy += y[h];
                hn++;
            }
        }
        if (sn == 0 || hn == 0) {
            return Double.NaN;
        }
        double dx = sx / sn - hx / hn;
        double dy = sy / sn - hy / hn;   // negative when the shoulders are above the hips
        if (dx == 0 && dy == 0) {
            return Double.NaN;
        }
        return Math.toDegrees(Math.atan2(Math.abs(dx), -dy));
    }

    /** The angle at point b (in degrees, 0..180) made by a-b-c, or NaN when a point is not visible. */
    public double angle(int a, int b, int c) {
        if (!visible(a, b, c)) {
            return Double.NaN;
        }
        double ax = x[a] - x[b], ay = y[a] - y[b];
        double cx = x[c] - x[b], cy = y[c] - y[b];
        double la = Math.hypot(ax, ay), lc = Math.hypot(cx, cy);
        if (la == 0 || lc == 0) {
            return Double.NaN;
        }
        double cos = Math.max(-1, Math.min(1, (ax * cx + ay * cy) / (la * lc)));
        return Math.toDegrees(Math.acos(cos));
    }
}
