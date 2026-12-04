package careease.rehab;

/**
 * Supported mini squat, holding the back of a chair. Watches the knee: straight (~165°) standing,
 * smaller as the person bends. Checks the movement against three criteria: knees bend evenly,
 * the chest stays up (hip angle not too closed) and the squat is not deeper than 80° at the knee.
 */
public class ChairSquat extends Exercise {
    public static final double TOO_DEEP_KNEE = 80;
    public static final double MIN_HIP = 60;
    public static final double MAX_KNEE_DIFFERENCE = 25;

    @Override
    public String key() {
        return "SQUAT";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Chair-supported squat", "Cangkung bersokong kerusi", "扶椅深蹲", "நாற்காலி ஆதரவு குந்துதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Stand side-on to the camera, holding the back of a sturdy chair. Bend your knees slowly as if to sit, then stand up again.",
            "Berdiri sisi menghadap kamera sambil memegang belakang kerusi yang kukuh. Bengkokkan lutut perlahan-lahan seperti hendak duduk, kemudian berdiri semula.",
            "侧身对着镜头，扶着稳固椅子的椅背。慢慢弯曲膝盖像要坐下，然后再站起来。",
            "உறுதியான நாற்காலியின் பின்புறத்தைப் பிடித்தபடி கேமராவுக்குப் பக்கவாட்டில் நில்லுங்கள். உட்காருவது போல மெதுவாக முழங்கால்களை மடக்கி, மீண்டும் எழுந்து நில்லுங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Stronger thighs and hips", "Peha dan pinggul lebih kuat", "大腿和臀部更有力", "வலுவான தொடைகள் மற்றும் இடுப்பு"}[lang];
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
        return clearerSide(p, Pose.L_HIP, Pose.L_KNEE, Pose.L_ANKLE, Pose.R_HIP, Pose.R_KNEE, Pose.R_ANKLE);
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
    public String joint() {
        return "knee";
    }

    @Override
    public int checkForm(JointAngles j) {
        double knee = j.knee();
        if (!Double.isNaN(knee) && knee < TOO_DEEP_KNEE) {
            return FormCheck.TOO_DEEP;
        }
        double hip = j.hip();
        if (!Double.isNaN(hip) && hip < MIN_HIP) {
            return FormCheck.LEAN_FORWARD;
        }
        double diff = JointAngles.difference(j.leftKnee, j.rightKnee);
        if (!Double.isNaN(diff) && diff > MAX_KNEE_DIFFERENCE) {
            return FormCheck.KNEES_UNEVEN;
        }
        return FormCheck.GOOD;
    }

    /** Standing tall; at the target the hips bend about as much as the knees and the arms reach forward. */
    @Override
    public double[] referenceRest() {
        return new double[] {165, 170, 30};
    }

    @Override
    public double[] referenceTarget(double target) {
        return new double[] {target, target - 5, 75};
    }
}
