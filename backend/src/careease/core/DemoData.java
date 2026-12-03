package careease.core;

import careease.exception.CareEaseException;
import careease.exception.DataFileException;
import careease.garden.BreathingSession;
import careease.garden.CheckIn;
import careease.garden.ThoughtSession;
import careease.model.Activity;
import careease.model.Lang;
import careease.rehab.RehabSession;
import careease.rx.Prescription;
import careease.translate.Consultation;
import careease.translate.Phrase;
import careease.translate.Phrasebook;
import careease.translate.Utterance;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;

/** Fictional demo data written on the very first start, so the app tells a story straight away. */
public final class DemoData {

    /** A fictional prescription used by the "Try a sample" button. One line is deliberately unreadable. */
    /** A fictional laboratory report for the Report Explainer demo. Values and ranges are made up for the demo. */
    public static final String SAMPLE_LAB_REPORT = String.join("\n",
            "CareEase Demo Laboratory (fictional sample report)",
            "Patient: Mdm. Lim        Date: 28/11/2026",
            "FULL BLOOD COUNT",
            "Haemoglobin           10.5   g/dL       (12.0 - 15.0)   L",
            "White blood cells     7.2    x10^9/L    (4.0 - 11.0)",
            "Platelets             250    x10^9/L    (150 - 400)",
            "BLOOD SUGAR AND LIPIDS",
            "Fasting glucose       7.8    mmol/L     (3.9 - 6.0)     H",
            "HbA1c                 7.4    %          (< 5.7)         H",
            "Total cholesterol     5.6    mmol/L     (< 5.2)",
            "LDL cholesterol       3.1    mmol/L     (< 3.4)",
            "HDL cholesterol       1.3    mmol/L     (> 1.0)",
            "KIDNEY FUNCTION",
            "Creatinine            85     umol/L     (45 - 90)",
            "eGFR                  68     mL/min/1.73m2   (> 60)",
            "Potassium             4.2    mmol/L     (3.5 - 5.1)",
            "Comments: Please discuss these results with your doctor.");

    public static final String SAMPLE_PRESCRIPTION = String.join("\n",
            "CareEase Demo Clinic (fictional)",
            "Date: 02/12/2026",
            "1. Metformin 500mg tab",
            "   Take 1 tablet twice daily after meals",
            "2. Amlodipine 5mg tab - 1 tab OD in the morning",
            "3. Paracetamol 500mg tab",
            "   2 tabs every 6 hours when needed for pain",
            "4. Omeprazole 20mg cap - 1 cap before breakfast x 14/7",
            "5. Atorvastatin 20mg tab - 1 tab at [unclear]");

    private DemoData() {
    }

    static void seed(CareEaseSystem s) throws DataFileException {
        try {
            s.getProfile().setDisplayName("Mdm. Lim");
            s.getProfile().setConsentedOn(java.time.LocalDate.now().toString());
            s.addMedication("Amlodipine", "5 mg tablet", "Take 1 tablet once daily in the morning.",
                    new String[]{"08:00"}, new String[]{"Morning"}, 1, "MANUAL");
            s.addMedication("Metformin", "500 mg tablet", "Take 1 tablet twice daily after meals.",
                    new String[]{"08:30", "19:30"}, new String[]{"After breakfast", "After dinner"}, 2, "MANUAL");
            s.addMedication("Vitamin D3", "1000 IU capsule", "Take 1 capsule daily with lunch.",
                    new String[]{"13:00"}, new String[]{"With lunch"}, 1, "MANUAL");
        } catch (CareEaseException e) {
            throw new DataFileException("Could not create demo data: " + e.getMessage());
        }
        LocalDateTime now = LocalDateTime.now().withNano(0);
        // a short, realistic recent history: every feed line has a matching record in its own file
        RehabSession r1 = new RehabSession(s.getRehabLog().newId(), "SIT_TO_STAND", now.minusDays(3), 140, 8, 10, 1, 1, 163, "CAMERA");
        RehabSession r2 = new RehabSession(s.getRehabLog().newId(), "SIT_TO_STAND", now.minusHours(26), 150, 10, 10, 0, 0, 166, "CAMERA");
        s.getRehabLog().add(r1);
        s.getRehabLog().add(r2);
        s.getActivities().add(Activity.REHAB, "Sit to stand: 8 reps", r1.getStartedAt());
        s.getActivities().add(Activity.REHAB, "Sit to stand: 10 reps", r2.getStartedAt());

        // MindGarden: a calm check-in three days ago and a breathing session plus a Rainy Thought yesterday
        CheckIn mood = new CheckIn(s.getJournal().newId(), now.minusDays(3).plusHours(1), true, "CALM", "Morning walk with my neighbour.");
        LocalDateTime yesterday = now.toLocalDate().minusDays(1).atTime(20, 30);
        BreathingSession breath = new BreathingSession(s.getJournal().newId(), yesterday, true, 4, 4, 6);
        ThoughtSession thought = new ThoughtSession(s.getJournal().newId(), yesterday.plusMinutes(10), true, ThoughtSession.DRIFT, true, "WORRY");
        s.getJournal().add(mood);
        s.getJournal().add(breath);
        s.getJournal().add(thought);
        s.getActivities().add(Activity.WELLBEING, mood.activityTitle(), mood.getTime());
        s.getActivities().add(Activity.WELLBEING, breath.activityTitle(), breath.getTime());
        s.getActivities().add(Activity.WELLBEING, thought.activityTitle(), thought.getTime());

        // a translated clinic visit (English doctor, Chinese patient) using checked phrasebook sentences
        Consultation visit = new Consultation(s.getConsultations().newId(), now.minusDays(2), Lang.EN, Lang.ZH);
        String[] script = {"d-hello", "p-knee", "d-howlong", "d-bphigh", "d-continue", "p-sideeffects", "d-followup", "p-thanks"};
        for (int i = 0; i < script.length; i++) {
            Phrase ph = Phrasebook.byId(script[i]);
            boolean doctor = Phrase.DOCTOR.equals(ph.getSide());
            int from = doctor ? Lang.EN : Lang.ZH;
            int to = doctor ? Lang.ZH : Lang.EN;
            visit.add(new Utterance(s.getConsultations().newUtteranceId(), visit.getId(), ph.getSide(), from, to,
                    ph.text(from), ph.text(to), "PHRASEBOOK", visit.getStartedAt().plusMinutes(i)));
        }
        s.getConsultations().add(visit);
        s.getActivities().add(Activity.TRANSLATION, "Started a doctor visit translation (" + visit.title() + ")", visit.getStartedAt());

        LocalDate nextTuesday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.TUESDAY));
        s.getAppointments().add("Follow-up with Dr. Aminah (blood pressure review)", "CareEase Demo Clinic, Room 3",
                nextTuesday.atTime(9, 30), "Bring your medicine list.");
        s.saveAll();
        System.out.println("Created the fictional demo profile 'Mdm. Lim'. Sample prescription source: " + Prescription.SAMPLE);
    }
}
