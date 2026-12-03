package careease.assistant;

import careease.core.CareEaseSystem;
import careease.core.DoseEntry;
import careease.model.Appointment;


/** "Open my appointment information" - says when and where the next appointment is. */
public class AppointmentCommand extends VoiceCommand {
    private static final String[] NEXT = {
            "Your next appointment: %s, on %s, at %s.",
            "Temujanji seterusnya: %s, pada %s, di %s.",
            "您的下一次预约：%s，时间 %s，地点 %s。",
            "உங்கள் அடுத்த சந்திப்பு: %s, %s, இடம் %s."};
    private static final String[] NONE = {
            "You have no upcoming appointments.", "Anda tiada temujanji akan datang.", "您没有即将到来的预约。", "உங்களுக்கு வரவிருக்கும் சந்திப்புகள் இல்லை."};
    private static final String[][] DAYS = {
            {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"},
            {"Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"},
            {"星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"},
            {"திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி", "ஞாயிறு"}};
    private static final String[][] MONTHS = {
            {"January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"},
            {"Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"},
            {"1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"},
            {"ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"}};

    @Override
    public String intent() {
        return "APPOINTMENT";
    }

    @Override
    protected String triggers() {
        return "appointment|clinic visit|check-?up|temujanji|janji temu|预约|复诊|看诊|சந்திப்பு";
    }

    @Override
    public AssistantReply run(CareEaseSystem system, int lang, String lower) {
        Appointment a = system.nextAppointment();
        if (a == null) {
            return new AssistantReply(intent(), say(NONE, lang), "/medibridge/appointments", null);
        }
        String day = DAYS[lang][a.getWhen().getDayOfWeek().getValue() - 1];
        String month = MONTHS[lang][a.getWhen().getMonthValue() - 1];
        String time = DoseEntry.spoken(a.getWhen().toLocalTime());
        String when = lang == 2 ? month + a.getWhen().getDayOfMonth() + "日 " + day + " " + time
                : day + " " + a.getWhen().getDayOfMonth() + " " + month + ", " + time;
        return new AssistantReply(intent(), say(NEXT, lang, a.getTitle(), when, a.getPlace()), "/medibridge/appointments", null);
    }
}
