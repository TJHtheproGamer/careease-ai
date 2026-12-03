package careease.translate.summary;

/** When to come back. Counts what either person said, since the patient often asks. */
public class FollowUpRule extends SummaryRule {
    @Override
    public String key() {
        return "FOLLOW_UP";
    }

    @Override
    public String title(int lang) {
        return new String[] {"Next visit", "Lawatan seterusnya", "下次就诊", "அடுத்த வருகை"}[lang];
    }

    @Override
    public String tip(int lang) {
        return new String[] {"Add the date to your calendar or ask the counter to book it.",
                "Catat tarikh dalam kalendar atau minta kaunter membuat temujanji.", "请把日期记在日历上，或请柜台帮您预约。",
                "தேதியை உங்கள் நாட்காட்டியில் குறித்துக்கொள்ளுங்கள் அல்லது முன்பதிவு செய்யச் சொல்லுங்கள்."}[lang];
    }

    @Override
    protected boolean doctorOnly() {
        return false;
    }

    @Override
    protected String[] keywords() {
        return new String[] {"follow-up", "follow up", "come back", "appointment", "next visit", "datang semula",
                "susulan", "temujanji", "复诊", "回来", "预约", "மறுபரிசோதனை", "மீண்டும் வ"};
    }
}
