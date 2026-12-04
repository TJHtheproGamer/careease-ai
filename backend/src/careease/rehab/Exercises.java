package careease.rehab;

/** The exercises RehabVision knows, in a plain array. */
public final class Exercises {
    private static final Exercise[] ALL = {new SitToStand(), new SeatedKneeExtension(), new SeatedMarch(), new ArmRaise(),
            new SideArmRaise(), new SideStretch(), new MarchingKneeLift(), new HamstringCurl(), new SideLegRaise(), new ChairSquat()};

    private Exercises() {
    }

    public static int size() {
        return ALL.length;
    }

    public static Exercise get(int i) {
        return ALL[i];
    }

    public static Exercise byKey(String key) {
        for (int i = 0; i < ALL.length; i++) {
            if (ALL[i].key().equals(key)) {
                return ALL[i];
            }
        }
        return null;
    }
}
