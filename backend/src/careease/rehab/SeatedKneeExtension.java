package careease.rehab;

/** Sitting, straighten one leg out in front, then lower it. Watches the knee: the straighter knee counts. */
public class SeatedKneeExtension extends Exercise {
    @Override
    public String key() {
        return "SEATED_KNEE";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Seated leg straighten", "Luruskan kaki sambil duduk", "坐姿伸膝", "உட்கார்ந்து கால் நீட்டுதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Sit on a chair, side-on to the camera. Slowly straighten one leg out in front of you, hold for a moment, then lower it.",
            "Duduk di kerusi, sisi menghadap kamera. Luruskan sebelah kaki ke hadapan perlahan-lahan, tahan sekejap, kemudian turunkan.",
            "坐在椅子上，侧身对着镜头。慢慢把一条腿向前伸直，停一下，再放下。",
            "நாற்காலியில் கேமராவுக்குப் பக்கவாட்டில் உட்காருங்கள். ஒரு காலை மெதுவாக முன்னே நேராக நீட்டி, சற்று நிறுத்தி, பின் இறக்குங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Stronger knees, safe while sitting", "Lutut kuat, selamat sambil duduk", "膝盖更有力，坐着做很安全", "உட்கார்ந்தபடி பாதுகாப்பாக வலுவான முழங்கால்கள்"}[lang];
    }

    @Override
    public String position() {
        return "SEATED";
    }

    @Override
    public String view() {
        return "SIDE";
    }

    /** The leg being straightened is the straighter knee. */
    @Override
    public double measure(Pose p) {
        double left = p.angle(Pose.L_HIP, Pose.L_KNEE, Pose.L_ANKLE);
        double right = p.angle(Pose.R_HIP, Pose.R_KNEE, Pose.R_ANKLE);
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
        return 110;
    }

    @Override
    public double defaultTarget() {
        return 155;
    }

    @Override
    public double minTarget() {
        return 135;
    }

    @Override
    public double maxTarget() {
        return 175;
    }

    @Override
    public String joint() {
        return "knee";
    }

    /** The hips stay bent like sitting (under 140 degrees); straight hips mean the person stood up. */
    @Override
    public int checkForm(JointAngles j) {
        double hip = j.hip();
        return !Double.isNaN(hip) && hip > 140 ? FormCheck.STAY_SEATED : FormCheck.GOOD;
    }

    @Override
    public double[] referenceRest() {
        return new double[] {95, 95, 20};
    }

    @Override
    public double[] referenceTarget(double target) {
        return new double[] {target, 95, 20};
    }
}
