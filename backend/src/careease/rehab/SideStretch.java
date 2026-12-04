package careease.rehab;

/** Sitting or standing, lean the upper body gently to one side, then come back up. Watches how far the body leans from upright. */
public class SideStretch extends Exercise {
    @Override
    public String key() {
        return "SIDE_STRETCH";
    }

    @Override
    public String name(int lang) {
        return new String[] {"Side stretch", "Regangan sisi", "侧身伸展", "பக்கவாட்டு நீட்சி"}[lang];
    }

    @Override
    public String howTo(int lang) {
        return new String[] {
            "Face the camera, sitting or standing. Lean your upper body gently to one side, come back to the middle, then lean to the other side.",
            "Menghadap kamera, duduk atau berdiri. Condongkan badan atas perlahan-lahan ke satu sisi, kembali ke tengah, kemudian ke sisi lain.",
            "面对镜头，坐着或站着。上身轻轻向一侧弯，回到中间，再向另一侧弯。",
            "கேமராவை நோக்கி உட்கார்ந்தோ நின்றோ இருங்கள். மேல் உடலை மெதுவாக ஒரு பக்கம் சாய்த்து, நடுவுக்கு வந்து, பின் மறுபக்கம் சாயுங்கள்.",
        }[lang];
    }

    @Override
    public String benefit(int lang) {
        return new String[] {"Looser back and waist", "Belakang dan pinggang lebih lembut", "腰背更灵活", "தளர்வான முதுகு மற்றும் இடுப்பு"}[lang];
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
        return p.trunkLean();
    }

    @Override
    public boolean increasesTowardTarget() {
        return true;
    }

    @Override
    public double defaultRest() {
        return 6;
    }

    @Override
    public double defaultTarget() {
        return 18;
    }

    @Override
    public double minTarget() {
        return 10;
    }

    @Override
    public double maxTarget() {
        return 30;
    }

    @Override
    public double minRange() {
        return 4;
    }

    @Override
    public String joint() {
        return "body";
    }

    /** The twin shows upright posture; the lean itself is shown by the progress bar. */
    @Override
    public double[] referenceTarget(double target) {
        return referenceRest();
    }
}
