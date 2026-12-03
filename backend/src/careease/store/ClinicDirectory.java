package careease.store;

import careease.care.Clinic;

/**
 * clinics.txt: clinics that can be booked. The first time it is created with a small FICTIONAL directory around
 * Kuala Lumpur; a real deployment would load the clinic list from a health-ministry or hospital system.
 */
public class ClinicDirectory extends TextFileStore {
    public static final int MAX = 50;

    private Clinic[] items = new Clinic[MAX];
    private int count;

    public ClinicDirectory(String folder) {
        super(folder + "/clinics.txt");
    }

    public void seedDefaults() {
        clear();
        add(new Clinic(1, "CareEase Demo Clinic", "CLINIC", "Room 3, 1 Jalan Contoh, Brickfields, Kuala Lumpur",
                "03-0000 0001", 3.1300, 101.6860, "en,ms,ta,zh", true, 8, 17, true));
        add(new Clinic(2, "Klinik Harmoni Setapak (demo)", "CLINIC", "12 Jalan Demo 3, Setapak, Kuala Lumpur",
                "03-0000 0002", 3.2010, 101.7180, "ms,en,zh", true, 8, 17, true));
        add(new Clinic(3, "Poliklinik Sejahtera Cheras (demo)", "CLINIC", "8 Jalan Contoh 5, Cheras, Kuala Lumpur",
                "03-0000 0003", 3.1060, 101.7260, "ms,en,ta", true, 9, 21, true));
        add(new Clinic(4, "Klinik Keluarga Kepong (demo)", "CLINIC", "21 Jalan Sampel 2, Kepong, Kuala Lumpur",
                "03-0000 0004", 3.2140, 101.6360, "zh,en,ms", false, 8, 18, false));
        add(new Clinic(5, "Hospital Damai (demo)", "HOSPITAL", "1 Jalan Damai, Titiwangsa, Kuala Lumpur",
                "03-0000 0005", 3.1720, 101.7000, "en,ms,zh,ta", true, 8, 20, true));
    }

    public void add(Clinic c) {
        if (count < MAX) {
            items[count++] = c;
        }
    }

    public int size() { return count; }
    public Clinic get(int i) { return items[i]; }

    public Clinic findById(int id) {
        for (int i = 0; i < count; i++) {
            if (items[i].getId() == id) {
                return items[i];
            }
        }
        return null;
    }

    @Override
    protected String header() {
        return "# id|name|kind|address|phone|lat|lon|languages|wheelchair|openHour|closeHour|openSaturday   (demo clinics are fictional)";
    }

    @Override
    protected void clear() {
        items = new Clinic[MAX];
        count = 0;
    }

    @Override
    protected void readRecord(String[] f) {
        add(Clinic.fromLine(f));
    }

    @Override
    protected int writeRecords(String[] out) {
        for (int i = 0; i < count; i++) {
            out[i] = items[i].toLine();
        }
        return count;
    }

    @Override
    protected int recordCapacity() {
        return count;
    }
}
