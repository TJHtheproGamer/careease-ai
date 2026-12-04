package careease.rehab;

/** Sitting, lift one knee up towards the chest, then the other. Watches the hip: smaller angle = knee higher. */
public class SeatedMarch extends Exercise {
    @Override
    public String key() {
        return "SEATED_MARCH";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Seated march", "Kawad sambil duduk", "坐姿踏步", "உட்கார்ந்து அணிவகுப்பு"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Sit tall on a chair, side-on to the camera. Lift one knee up a little, put the foot down, then lift the other.",
            "Duduk tegak di kerusi, sisi menghadap kamera. Angkat sebelah lutut sedikit, letak kaki, kemudian angkat yang sebelah lagi.",
            "坐直在椅子上，侧身对着镜头。抬起一边膝盖一点，放下，再抬另一边。",
            "நாற்காலியில் நிமிர்ந்து, கேமராவுக்குப் பக்கவாட்டில் உட்காருங்கள். ஒரு முழங்காலைச் சற்று உயர்த்தி, காலை வைத்து, பின் மற்றதை உயர்த்துங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Warms up the hips, no standing needed", "Memanaskan pinggul, tanpa berdiri", "活动髋部，不用站起来", "நிற்காமலே இடுப்பைச் சூடாக்கும்"}[lang];
    }

    @Override
    public String position() {
        return "SEATED";
    }

    @Override
    public String view() {
        return "SIDE";
    }

    /** The more bent hip is the lifted leg. */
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
        return 88;
    }

    @Override
    public double defaultTarget() {
        return 72;
    }

    @Override
    public double minTarget() {
        return 60;
    }

    @Override
    public double maxTarget() {
        return 82;
    }

    @Override
    public double minRange() {
        return 6;
    }

    @Override
    public String joint() {
        return "hip";
    }

    /** Leaning the body forward also closes the hip, so the back must stay upright (under 20 degrees). */
    @Override
    public int checkForm(JointAngles j) {
        return !Double.isNaN(j.trunkLean) && j.trunkLean > 20 ? FormCheck.SIT_TALL : FormCheck.GOOD;
    }

    @Override
    public double[] referenceRest() {
        return new double[] {95, 92, 20};
    }

    @Override
    public double[] referenceTarget(double target) {
        return new double[] {95, target, 20};
    }
}
