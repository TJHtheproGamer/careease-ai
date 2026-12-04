package careease.food;

/** Protein: Keeps muscles and bones strong. */
public class Protein extends FoodTag {
    @Override
    public String key() {
        return "PROTEIN";
    }

    @Override
    public String label(int lang) {
        return new String[] {"Protein", "Protein", "蛋白质", "புரதம்"}[lang];
    }

    @Override
    public String why(int lang) {
        return new String[] {"Keeps muscles and bones strong.", "Mengekalkan otot dan tulang kuat.", "保持肌肉和骨骼强壮。", "தசைகளையும் எலும்புகளையும் வலுவாக வைக்கும்."}[lang];
    }

    @Override
    protected String conditionWords() {
        return "muscle|weak|osteopor|fracture|fall|otot|lemah|tulang|patah|jatuh|肌肉|无力|骨质|骨折|跌倒|தசை|பலவீன|எலும்பு|விழு";
    }
}
