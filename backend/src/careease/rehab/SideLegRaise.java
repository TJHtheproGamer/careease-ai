package careease.rehab;

/** Standing and holding a chair, lift one leg out to the side. Watches the angle between the hip line and the thigh, facing the camera. */
public class SideLegRaise extends Exercise {
    @Override
    public String key() {
        return "SIDE_LEG_RAISE";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Side leg raise", "Angkat kaki ke sisi", "侧抬腿", "பக்கவாட்டில் கால் உயர்த்துதல்"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Face the camera, holding a chair for balance. Keep your back straight and lift one leg a little out to the side, then bring it back.",
            "Menghadap kamera sambil berpaut pada kerusi. Pastikan belakang lurus, angkat sebelah kaki sedikit ke sisi, kemudian bawa balik.",
            "面对镜头，扶着椅子保持平衡。背部挺直，把一条腿往旁边抬起一点，再收回来。",
            "சமநிலைக்கு நாற்காலியைப் பிடித்தபடி கேமராவை நோக்கி நில்லுங்கள். முதுகை நேராக வைத்து, ஒரு காலைப் பக்கவாட்டில் சற்று உயர்த்தி, திரும்பக் கொண்டு வாருங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Steadier hips, fewer falls", "Pinggul stabil, kurang jatuh", "髋部更稳，减少跌倒", "நிலையான இடுப்பு, குறைவான விழுதல்"}[lang];
    }

    @Override
    public String position() {
        return "STANDING";
    }

    @Override
    public String view() {
        return "FRONT";
    }

    /**
     * At each hip: the angle between the line to the other hip and the thigh. Standing it is about 90 degrees;
     * it opens up as that leg moves out to the side. The leg that is further out counts.
     */
    @Override
    public double measure(Pose p) {
        double left = p.angle(Pose.R_HIP, Pose.L_HIP, Pose.L_KNEE);
        double right = p.angle(Pose.L_HIP, Pose.R_HIP, Pose.R_KNEE);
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
        return 98;
    }

    @Override
    public double defaultTarget() {
        return 112;
    }

    @Override
    public double minTarget() {
        return 105;
    }

    @Override
    public double maxTarget() {
        return 130;
    }

    @Override
    public double minRange() {
        return 7;
    }

    @Override
    public String joint() {
        return "leg";
    }

    /** Keep the body upright instead of tipping to the side (under 15 degrees). */
    @Override
    public int checkForm(JointAngles j) {
        return !Double.isNaN(j.trunkLean) && j.trunkLean > 15 ? FormCheck.STAND_TALL : FormCheck.GOOD;
    }

    /** The side-view twin cannot show a sideways leg, so it shows standing tall. */
    @Override
    public double[] referenceTarget(double target) {
        return referenceRest();
    }
}
