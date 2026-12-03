package careease.calendar;

import careease.model.Lang;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/** A medicine time: comes back every day, and the phone pops up an alert at that exact time. */
public class MedicineTime extends CalendarItem {
    private static final String[] TAKE = {"Take %s", "Ambil %s", "服用 %s", "%s எடுக்கவும்"};
    private static final String[] FOR = {"%s: %s", "%s: %s", "%s：%s", "%s: %s"};
    private static final String[] TICK = {
            "Tick it in CareEase when you have taken it.",
            "Tanda dalam CareEase selepas mengambilnya.",
            "服药后请在 CareEase 里打勾。",
            "எடுத்த பிறகு CareEase இல் குறிக்கவும்."};
    private static final String[] FAMILY_TICK = {
            "You can check in CareEase Family whether it was taken.",
            "Anda boleh semak dalam CareEase Keluarga sama ada ia sudah diambil.",
            "可以在 CareEase 家人版查看是否已服药。",
            "எடுத்தாரா என்று CareEase குடும்பத்தில் பார்க்கலாம்."};

    private final String uid;
    private final String medicine;
    private final String instructions;
    private final LocalTime time;
    private final LocalDate from;
    private final String forPerson; // null = the older person's own phone
    private final int lang;

    public MedicineTime(String uid, String medicine, String instructions, LocalTime time, LocalDate from, String forPerson, int lang) {
        this.uid = uid;
        this.medicine = medicine;
        this.instructions = instructions == null ? "" : instructions;
        this.time = time;
        this.from = from;
        this.forPerson = forPerson;
        this.lang = lang;
    }

    @Override public String uid() { return uid; }

    @Override
    public String title() {
        return forPerson == null ? String.format(TAKE[lang], medicine) : String.format(FOR[lang], forPerson, medicine);
    }

    @Override
    public String details() {
        String tip = forPerson == null ? TICK[lang] : FAMILY_TICK[lang];
        return instructions.isEmpty() ? tip : instructions + "\n" + tip;
    }

    @Override public LocalDateTime start() { return from.atTime(time); }
    @Override public int durationMinutes() { return 15; }
    @Override public boolean daily() { return true; }
    @Override public int[] alertsBefore() { return new int[]{0}; }

    static int safeLang(int lang) {
        return lang < Lang.EN || lang > Lang.TA ? Lang.EN : lang;
    }
}
