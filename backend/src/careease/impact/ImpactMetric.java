package careease.impact;

import careease.core.CareEaseSystem;
import careease.util.JsonBuilder;

/**
 * One line on the impact screen. Each metric shows two numbers that are never mixed up:
 * what this person really did (counted from their own saved files) and a projected estimate for N people,
 * worked out from a stated assumption that the screen prints next to it.
 */
public abstract class ImpactMetric {

    public abstract String key();

    public abstract String title(int lang);

    /** Words after the projected number, e.g. "hours a year". */
    public abstract String unit(int lang);

    /** The assumption behind the projection, per person per year. */
    public abstract double perPersonPerYear();

    /** How the assumption was chosen, in plain words. */
    public abstract String assumption(int lang);

    /** The real number from this person's own data. */
    public abstract long yours(CareEaseSystem s);

    /** Words after the real number, e.g. "reports you explained". */
    public abstract String yoursLabel(int lang);

    public long projected(int people) {
        return Math.round(people * perPersonPerYear());
    }

    public void toJson(JsonBuilder j, CareEaseSystem s, int people, int lang) {
        j.beginObject()
                .field("key", key())
                .field("title", title(lang))
                .field("unit", unit(lang))
                .field("perPersonPerYear", perPersonPerYear())
                .field("projected", projected(people))
                .field("assumption", assumption(lang))
                .field("yours", s == null ? 0 : yours(s))
                .field("yoursLabel", yoursLabel(lang))
                .endObject();
    }

    /** Minutes saved per report explained and per appointment booked; used by TimeSaved and its "yours" count. */
    static final int MINUTES_PER_REPORT = 20;
    static final int MINUTES_PER_BOOKING = 10;
}

/** Hours saved: time not spent searching what a report means or phoning a clinic. */
class TimeSavedMetric extends ImpactMetric {
    public String key() { return "HOURS"; }
    public String title(int lang) { return pick(lang, "Time saved", "Masa dijimatkan", "节省的时间", "சேமிக்கப்பட்ட நேரம்"); }
    public String unit(int lang) { return pick(lang, "hours a year", "jam setahun", "小时 / 年", "மணி / ஆண்டு"); }
    public double perPersonPerYear() { return (4 * MINUTES_PER_REPORT + 6 * MINUTES_PER_BOOKING) / 60.0; }
    public String assumption(int lang) {
        return pick(lang,
                "Our assumption: 4 lab reports (20 min each) and 6 clinic bookings (10 min each) per person a year.",
                "Andaian kami: 4 laporan makmal (20 minit setiap satu) dan 6 tempahan klinik (10 minit setiap satu) setahun.",
                "我们的假设：每人每年4份化验报告（每份20分钟）和6次诊所预约（每次10分钟）。",
                "எங்கள் கணிப்பு: ஒருவருக்கு ஆண்டுக்கு 4 ஆய்வக அறிக்கைகள் (தலா 20 நிமி) மற்றும் 6 மருத்துவமனை முன்பதிவுகள் (தலா 10 நிமி).");
    }
    public long yours(CareEaseSystem s) {
        return (long) s.getLabReports().size() * MINUTES_PER_REPORT + (long) s.getAppointments().size() * MINUTES_PER_BOOKING;
    }
    public String yoursLabel(int lang) { return pick(lang, "minutes you saved", "minit anda jimatkan", "您节省的分钟", "நீங்கள் சேமித்த நிமிடங்கள்"); }

    static String pick(int lang, String en, String ms, String zh, String ta) {
        return lang == 1 ? ms : lang == 2 ? zh : lang == 3 ? ta : en;
    }
}

/** Lab reports put into plain words. */
class ReportsMetric extends ImpactMetric {
    public String key() { return "REPORTS"; }
    public String title(int lang) { return TimeSavedMetric.pick(lang, "Reports explained", "Laporan diterangkan", "解释的报告", "விளக்கப்பட்ட அறிக்கைகள்"); }
    public String unit(int lang) { return TimeSavedMetric.pick(lang, "reports a year", "laporan setahun", "份报告 / 年", "அறிக்கைகள் / ஆண்டு"); }
    public double perPersonPerYear() { return 4; }
    public String assumption(int lang) {
        return TimeSavedMetric.pick(lang,
                "Our assumption: a person with a long-term condition gets a blood test about every 3 months.",
                "Andaian kami: pesakit penyakit jangka panjang membuat ujian darah kira-kira setiap 3 bulan.",
                "我们的假设：慢性病患者大约每3个月验一次血。",
                "எங்கள் கணிப்பு: நீண்டகால நோய் உள்ளவர் சுமார் 3 மாதத்திற்கு ஒருமுறை இரத்த பரிசோதனை செய்கிறார்.");
    }
    public long yours(CareEaseSystem s) { return s.getLabReports().size(); }
    public String yoursLabel(int lang) { return TimeSavedMetric.pick(lang, "reports you explained", "laporan anda terangkan", "您解释过的报告", "நீங்கள் விளக்கிய அறிக்கைகள்"); }
}

/** Medicine reminders that help a dose not be missed. */
class RemindersMetric extends ImpactMetric {
    public String key() { return "REMINDERS"; }
    public String title(int lang) { return TimeSavedMetric.pick(lang, "Dose reminders", "Peringatan dos", "服药提醒", "மருந்து நினைவூட்டல்கள்"); }
    public String unit(int lang) { return TimeSavedMetric.pick(lang, "reminders a year", "peringatan setahun", "次提醒 / 年", "நினைவூட்டல்கள் / ஆண்டு"); }
    public double perPersonPerYear() { return 2 * 365; }
    public String assumption(int lang) {
        return TimeSavedMetric.pick(lang,
                "Our assumption: 2 medicine times a day, every day.",
                "Andaian kami: 2 waktu ubat sehari, setiap hari.",
                "我们的假设：每天服药2次。",
                "எங்கள் கணிப்பு: தினமும் 2 முறை மருந்து.");
    }
    public long yours(CareEaseSystem s) {
        long n = 0;
        for (int i = 0; i < s.getMedications().size(); i++) {
            n += s.getMedications().get(i).getReminderCount();
        }
        return n;
    }
    public String yoursLabel(int lang) { return TimeSavedMetric.pick(lang, "daily reminders you set", "peringatan harian anda", "您设置的每日提醒", "நீங்கள் அமைத்த தினசரி நினைவூட்டல்கள்"); }
}
