package careease.store;

import careease.care.EmergencyCard;

/** emergency_card.txt: the one emergency communication card of this profile. */
public class EmergencyCardFile extends TextFileStore {
    private EmergencyCard card = new EmergencyCard();

    public EmergencyCardFile(String folder) {
        super(folder + "/emergency_card.txt");
    }

    public EmergencyCard getCard() {
        return card;
    }

    @Override
    protected String header() {
        return "# language|communication|conditions|allergies|bloodType|notes|shareMedicines|symptomFlags|symptomsAt";
    }

    @Override
    protected void clear() {
        card = new EmergencyCard();
    }

    @Override
    protected void readRecord(String[] f) {
        card = EmergencyCard.fromLine(f);
    }

    @Override
    protected int writeRecords(String[] out) {
        out[0] = card.toLine();
        return 1;
    }

    @Override
    protected int recordCapacity() {
        return 1;
    }
}
