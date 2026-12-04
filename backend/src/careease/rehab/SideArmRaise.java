package careease.rehab;

/** Lift both arms out to the sides up to shoulder height. Watches the shoulder (hip-shoulder-elbow), facing the camera. */
public class SideArmRaise extends Exercise {
    @Override
    public String key() {
        return "SIDE_ARM_RAISE";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Side arm raise", "Angkat tangan ke sisi", "侧平举", "பக்கவாட்டில் கை உயர்த்துதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Face the camera, sitting or standing. Lift both arms out to the sides up to shoulder height, then lower them slowly.",
            "Menghadap kamera, duduk atau berdiri. Angkat kedua-dua tangan ke sisi hingga paras bahu, kemudian turunkan perlahan-lahan.",
            "面对镜头，坐着或站着。双臂向两侧抬起到肩膀高度，再慢慢放下。",
            "கேமராவை நோக்கி உட்கார்ந்தோ நின்றோ இருங்கள். இரு கைகளையும் பக்கவாட்டில் தோள் உயரம் வரை உயர்த்தி, மெதுவாக இறக்குங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Stronger shoulders for dressing", "Bahu kuat untuk berpakaian", "肩膀有力，穿衣更方便", "உடை அணிய வலுவான தோள்கள்"}[lang];
    }

    @Override
    public String position() {
        return "EITHER";
    }

    @Override
    public String view() {
        return "FRONT";
    }

    /** Both arms should rise, so the lower arm counts (when both are seen). */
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
        return Math.min(left, right);
    }

    @Override
    public boolean increasesTowardTarget() {
        return true;
    }

    @Override
    public double defaultRest() {
        return 30;
    }

    @Override
    public double defaultTarget() {
        return 85;
    }

    @Override
    public double minTarget() {
        return 60;
    }

    @Override
    public double maxTarget() {
        return 100;
    }

    @Override
    public String joint() {
        return "shoulder";
    }

    /** Arms level with each other (within 25 degrees) and the body upright. */
    @Override
    public int checkForm(JointAngles j) {
        if (!Double.isNaN(j.trunkLean) && j.trunkLean > 15) {
            return FormCheck.STAND_TALL;
        }
        double diff = JointAngles.difference(j.leftShoulder, j.rightShoulder);
        return !Double.isNaN(diff) && diff > 25 ? FormCheck.ARMS_UNEVEN : FormCheck.GOOD;
    }

    @Override
    public double[] referenceRest() {
        return new double[] {175, 175, 30};
    }
}
