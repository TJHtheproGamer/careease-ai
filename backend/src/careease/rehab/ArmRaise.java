package careease.rehab;

/** Raise one or both arms forward and up, then lower them. Watches the shoulder (hip-shoulder-elbow). */
public class ArmRaise extends Exercise {
    @Override
    public String key() {
        return "ARM_RAISE";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Arm raise", "Angkat tangan", "举手练习", "கை உயர்த்துதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Sit or stand facing the camera. Raise your arms slowly as high as is comfortable, then lower them. Stop if it hurts.",
            "Duduk atau berdiri menghadap kamera. Angkat tangan perlahan-lahan setinggi yang selesa, kemudian turunkan. Berhenti jika sakit.",
            "坐着或站着面对镜头。慢慢把手臂举到舒服的高度，再放下。如果痛就停下。",
            "கேமராவை நோக்கி உட்காருங்கள் அல்லது நில்லுங்கள். வசதியான உயரம் வரை கைகளை மெதுவாக உயர்த்தி, பின் இறக்குங்கள். வலித்தால் நிறுத்துங்கள்.",
        }[lang];
    }

    /** The higher of the two arms counts, so one-arm raises work too. */
    @Override
    public String benefit(int lang) {
        return new String[] {"Easier reaching up high", "Mudah mencapai tempat tinggi", "伸手拿高处东西更轻松", "உயரத்தில் எட்டுவது எளிது"}[lang];
    }

    @Override
    public String position() {
        return "EITHER";
    }

    @Override
    public String view() {
        return "FRONT";
    }

    @Override
    public double measure(Pose p) {
        double left = p.angle(Pose.L_HIP, Pose.L_SHOULDER, Pose.L_ELBOW);
        double right = p.angle(Pose.R_HIP, Pose.R_SHOULDER, Pose.R_ELBOW);
        if (Double.isNaN(left)) {
            return right;
        }
        if (Double.isNaN(right)) {
            return left;
        }
        return Math.max(left, right);
    }

    @Override
    public boolean increasesTowardTarget() {
        return true;
    }

    @Override
    public double defaultRest() {
        return 45;
    }

    @Override
    public double defaultTarget() {
        return 140;
    }

    @Override
    public double minTarget() {
        return 90;
    }

    @Override
    public double maxTarget() {
        return 170;
    }

    @Override
    public String joint() {
        return "shoulder";
    }

    /** Arms should rise together (within 35 degrees) and the body should not bend sideways (over 20 degrees). */
    @Override
    public int checkForm(JointAngles j) {
        if (!Double.isNaN(j.trunkLean) && j.trunkLean > 20) {
            return FormCheck.STAND_TALL;
        }
        double diff = JointAngles.difference(j.leftShoulder, j.rightShoulder);
        return !Double.isNaN(diff) && diff > 35 ? FormCheck.ARMS_UNEVEN : FormCheck.GOOD;
    }

    @Override
    public double[] referenceRest() {
        return new double[] {175, 175, 45};
    }
}
