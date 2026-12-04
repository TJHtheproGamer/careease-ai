package careease.food;

/** Every medicine-and-food note, in a plain array, and the notes for one dish and the person's medicines. */
public final class MedicineFoodNotes {
    private static final MedicineFoodNote[] ALL = {new VitaminKNote(), new PotassiumNote(), new DairyNote(), new RegularMealsNote()};

    private MedicineFoodNotes() {
    }

    /** Puts the notes for this dish into out (one per medicine and kind of note); returns how many. */
    public static int forRecipe(Recipe r, Nutrition n, String[] medicines, int medicineCount, int lang, String[] out) {
        int count = 0;
        for (int m = 0; m < medicineCount; m++) {
            for (int k = 0; k < ALL.length && count < out.length; k++) {
                String note = ALL[k].noteFor(r, n, medicines[m], lang);
                if (note != null) {
                    out[count++] = note;
                }
            }
        }
        return count;
    }
}
