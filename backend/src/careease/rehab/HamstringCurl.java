package careease.rehab;

/** Standing and holding a chair, bend one knee to bring the heel up behind. Watches the knee: the more bent knee counts. */
public class HamstringCurl extends Exercise {
    @Override
    public String key() {
        return "HAMSTRING_CURL";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Standing knee bend", "Bengkok lutut sambil berdiri", "站姿屈膝", "நின்று முழங்கால் மடக்குதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Stand side-on to the camera, holding the back of a chair. Bend one knee to lift your heel behind you, then lower it slowly.",
            "Berdiri sisi menghadap kamera sambil memegang belakang kerusi. Bengkokkan sebelah lutut untuk angkat tumit ke belakang, kemudian turunkan perlahan-lahan.",
            "侧身对着镜头，扶着椅背站好。弯曲一边膝盖，把脚跟往后抬，再慢慢放下。",
            "நாற்காலியின் பின்புறத்தைப் பிடித்தபடி கேமராவுக்குப் பக்கவாட்டில் நில்லுங்கள். ஒரு முழங்காலை மடக்கி குதிகாலைப் பின்னால் உயர்த்தி, மெதுவாக இறக்குங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Stronger back of the legs for steps", "Belakang kaki kuat untuk naik tangga", "腿后侧有力，上楼梯更稳", "படியேற வலுவான பின் தொடை"}[lang];
    }

    @Override
    public String position() {
        return "STANDING";
    }

    @Override
    public String view() {
        return "SIDE";
    }

    /** The lifted leg is the more bent knee. */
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
        return Math.min(left, right);
    }

    @Override
    public boolean increasesTowardTarget() {
        return false;
    }

    @Override
    public double defaultRest() {
        return 155;
    }

    @Override
    public double defaultTarget() {
        return 110;
    }

    @Override
    public double minTarget() {
        return 90;
    }

    @Override
    public double maxTarget() {
        return 135;
    }

    @Override
    public double minRange() {
        return 20;
    }

    @Override
    public String joint() {
        return "knee";
    }

    /** Stand tall, and keep the thigh pointing down (both hips over 145 degrees) so only the knee bends. */
    @Override
    public int checkForm(JointAngles j) {
        if (!Double.isNaN(j.trunkLean) && j.trunkLean > 20) {
            return FormCheck.STAND_TALL;
        }
        double hip = Double.isNaN(j.leftHip) ? j.rightHip : Double.isNaN(j.rightHip) ? j.leftHip : Math.min(j.leftHip, j.rightHip);
        return !Double.isNaN(hip) && hip < 145 ? FormCheck.KNEE_DOWN : FormCheck.GOOD;
    }
}
