package careease.rehab;

/** Stand up from a chair and sit down again. Watches the knee: bent (~90°) when sitting, straight (~170°) when standing. */
public class SitToStand extends Exercise {
    @Override
    public String key() {
        return "SIT_TO_STAND";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Sit to stand", "Duduk ke berdiri", "坐站练习", "உட்கார்ந்து எழுதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Sit on a sturdy chair, side-on to the camera. Stand up slowly, then sit back down. Use your hands if you need to.",
            "Duduk di kerusi yang kukuh, sisi menghadap kamera. Berdiri perlahan-lahan, kemudian duduk semula. Guna tangan jika perlu.",
            "坐在稳固的椅子上，侧身对着镜头。慢慢站起来，再坐下。需要时可以用手扶。",
            "உறுதியான நாற்காலியில் கேமராவுக்குப் பக்கவாட்டில் உட்காருங்கள். மெதுவாக எழுந்து, மீண்டும் உட்காருங்கள். தேவைப்பட்டால் கைகளைப் பயன்படுத்தவும்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Stronger legs for getting up", "Kaki lebih kuat untuk bangun", "腿更有力，起身更容易", "எழுந்திருக்க வலுவான கால்கள்"}[lang];
    }

    @Override
    public String position() {
        return "SEATED";
    }

    @Override
    public String view() {
        return "SIDE";
    }

    @Override
    public double measure(Pose p) {
        return clearerSide(p, Pose.L_HIP, Pose.L_KNEE, Pose.L_ANKLE, Pose.R_HIP, Pose.R_KNEE, Pose.R_ANKLE);
    }

    @Override
    public boolean increasesTowardTarget() {
        return true;
    }

    @Override
    public double defaultRest() {
        return 115;
    }

    @Override
    public double defaultTarget() {
        return 160;
    }

    @Override
    public double minTarget() {
        return 140;
    }

    @Override
    public double maxTarget() {
        return 175;
    }

    @Override
    public String joint() {
        return "knee";
    }

    /** Both knees should straighten together (checked only when both legs are seen). */
    @Override
    public int checkForm(JointAngles j) {
        double diff = JointAngles.difference(j.leftKnee, j.rightKnee);
        return !Double.isNaN(diff) && diff > 30 ? FormCheck.KNEES_UNEVEN : FormCheck.GOOD;
    }

    /** Sitting: knees and hips at about 95 degrees. */
    @Override
    public double[] referenceRest() {
        return new double[] {95, 95, 25};
    }

    @Override
    public double[] referenceTarget(double target) {
        return new double[] {target, target, 20};
    }
}
