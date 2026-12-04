package careease.rehab;

/** March on the spot, lifting one knee at a time. Watches the hip (shoulder-hip-knee): smaller angle = knee higher. */
public class MarchingKneeLift extends Exercise {
    @Override
    public String key() {
        return "KNEE_LIFT";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Marching knee lift", "Angkat lutut", "原地抬膝", "முழங்கால் உயர்த்துதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Stand side-on to the camera, holding a chair or wall for balance. Lift one knee, put it down, then the other.",
            "Berdiri sisi menghadap kamera sambil berpaut pada kerusi atau dinding. Angkat satu lutut, turunkan, kemudian yang satu lagi.",
            "侧身对着镜头站立，扶着椅子或墙保持平衡。抬起一边膝盖，放下，再换另一边。",
            "சமநிலைக்கு நாற்காலி அல்லது சுவரைப் பிடித்துக்கொண்டு கேமராவுக்குப் பக்கவாட்டில் நில்லுங்கள். ஒரு முழங்காலை உயர்த்தி இறக்கி, பின் மற்றொன்றை உயர்த்துங்கள்.",
        }[lang];
    }

    /** The more bent hip is the lifted leg. */
    @Override
    public String benefit(int lang) {
        return new String[] {"Better balance and walking", "Imbangan dan berjalan lebih baik", "平衡更好，走路更稳", "சிறந்த சமநிலை மற்றும் நடை"}[lang];
    }

    @Override
    public String position() {
        return "STANDING";
    }

    @Override
    public String view() {
        return "SIDE";
    }

    @Override
    public double measure(Pose p) {
        double left = p.angle(Pose.L_SHOULDER, Pose.L_HIP, Pose.L_KNEE);
        double right = p.angle(Pose.R_SHOULDER, Pose.R_HIP, Pose.R_KNEE);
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
        return false;
    }

    @Override
    public double defaultRest() {
        return 160;
    }

    @Override
    public double defaultTarget() {
        return 125;
    }

    @Override
    public double minTarget() {
        return 100;
    }

    @Override
    public double maxTarget() {
        return 145;
    }

    @Override
    public double minRange() {
        return 15;
    }

    @Override
    public String joint() {
        return "hip";
    }

    /** Stay upright while lifting the knee (lean under 20 degrees). */
    @Override
    public int checkForm(JointAngles j) {
        return !Double.isNaN(j.trunkLean) && j.trunkLean > 20 ? FormCheck.STAND_TALL : FormCheck.GOOD;
    }

    /** At the top the lifted knee bends to about 90 degrees. */
    @Override
    public double[] referenceTarget(double target) {
        return new double[] {90, target, 15};
    }
}
