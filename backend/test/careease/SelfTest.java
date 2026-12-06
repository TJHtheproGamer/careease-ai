package careease;

import careease.assistant.AssistantReply;
import java.nio.charset.StandardCharsets;
import careease.care.Clinic;
import careease.model.Appointment;
import careease.core.CareEaseSystem;
import careease.core.DemoData;
import careease.core.DoseEntry;
import careease.exception.CareEaseException;
import careease.exception.InvalidInputException;
import careease.exception.NotFoundException;
import careease.garden.*;
import careease.brain.*;
import careease.store.GardenPlot;
import careease.exception.NotEnoughResourcesException;
import careease.rehab.MarchingKneeLift;
import careease.rehab.ChairSquat;
import careease.report.LabReport;
import careease.report.LabReportParser;
import careease.report.LabResult;
import careease.exception.UnreadableReportException;
import careease.rehab.FormCheck;
import careease.rehab.JointAngles;
import careease.rehab.Pose;
import careease.rehab.RehabSession;
import careease.rehab.RepCounter;
import careease.rehab.SitToStand;
import careease.translate.Consultation;
import careease.translate.TermLookup;
import careease.translate.Utterance;
import careease.exception.UnknownCommandException;
import careease.exception.UnreadablePrescriptionException;
import careease.model.Lang;
import careease.rx.PrescriptionItem;
import careease.rx.PrescriptionParser;
import careease.util.TextFile;

import java.io.File;

/** Plain-Java checks of the main business rules. Run: .\run.ps1 -Test */
public class SelfTest {
    private static int passed;
    private static int failed;

    public static void main(String[] args) throws Exception {
        parserTests();
        systemTests();
        translateTests();
        rehabAndGardenTests();
        kitchenTests();
        pushTests();
        careTests();
        emergencyAndTwinTests();
        reportTests();
        realUserTests();
        triageTests();
        impactTests();
        accountTests();
        elderTests();
        brainTests();
        mealTests();
        System.out.println();
        System.out.println(passed + " passed, " + failed + " failed");
        if (failed > 0) {
            System.exit(1);
        }
    }

    private static void parserTests() throws Exception {
        PrescriptionParser.Result r = new PrescriptionParser().parse(DemoData.SAMPLE_PRESCRIPTION);
        check("sample has 5 medicines", r.itemCount == 5);
        check("clinic line kept as other text", r.otherText.contains("CareEase Demo Clinic"));

        PrescriptionItem metformin = r.items[0];
        check("Metformin name", metformin.getName().equals("Metformin"));
        check("Metformin twice daily", "BD".equals(metformin.getRule().code()));
        check("Metformin simple English", "Take 1 tablet after breakfast and 1 tablet after dinner.".equals(metformin.simplified(Lang.EN)));
        check("Metformin simple Chinese", "早餐后服用1片，晚餐后服用1片。".equals(metformin.simplified(Lang.ZH)));
        check("Metformin simple Malay", metformin.simplified(Lang.MS).startsWith("Ambil 1 biji tablet selepas sarapan"));
        check("Metformin is clear", metformin.isClear());

        PrescriptionItem amlodipine = r.items[1];
        check("Amlodipine once in the morning", "Take 1 tablet in the morning.".equals(amlodipine.simplified(Lang.EN)));

        PrescriptionItem paracetamol = r.items[2];
        check("Paracetamol as needed", "PRN".equals(paracetamol.getRule().code()));
        check("Paracetamol 2 tablets", paracetamol.simplified(Lang.EN).equals("Take 2 tablets only when you need it."));
        check("Paracetamol flags missing maximum", !paracetamol.isClear());

        PrescriptionItem omeprazole = r.items[3];
        check("Omeprazole before breakfast for 14 days",
                "Take 1 capsule before breakfast. Keep doing this for 14 days.".equals(omeprazole.simplified(Lang.EN)));

        PrescriptionItem atorvastatin = r.items[4];
        check("Unreadable line is not guessed", atorvastatin.simplified(Lang.EN) == null);
        check("Unreadable line is flagged", atorvastatin.getFlagCount() >= 2);

        check("strength is not read as the dose",
                new PrescriptionParser().parse("Panadol 500mg twice daily").items[0].getFlagCount() == 1);

        try {
            new PrescriptionParser().parse("Hello doctor, thank you");
            check("text without medicine is rejected", false);
        } catch (UnreadablePrescriptionException e) {
            check("text without medicine is rejected", true);
        }

        String tricky = "line one | with pipe\nline two \\ backslash";
        check("text file encoding round trip", TextFile.decode(TextFile.encode(tricky)).equals(tricky));
    }

    /** Real-user mode: nothing fictional, a set-up step for the name, and everything still saved and reloaded. */
    private static void realUserTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-real-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        s.load();
        check("real mode is not demo", !s.isDemo());
        check("real user must set up a name first", s.needsSetup());
        check("real user starts with no medicines", s.getMedications().size() == 0);
        check("real user starts with no appointments", s.getAppointments().size() == 0);
        check("real user has no fictional caregiver", s.getCaregivers().size() == 0);
        check("real user has an empty activity feed", s.getActivities().size() == 0);
        check("real garden starts empty at level 1",
                s.getPlot().plantCount() == 0 && s.getPlot().getGrowth() == 0 && Garden.level(s.getPlot()) == 1);
        check("real user has no sample memory", s.getKeepsakes().size() == 0 && s.getJournal().size() == 0);
        check("profile, garden and caregiver files are created", new File(dir, "profile.txt").exists()
                && new File(dir, "garden.txt").exists() && new File(dir, "caregivers.txt").exists());
        expectInvalid("set-up name cannot be blank", () -> s.rename("   "));
        s.rename("Aisyah");
        check("set-up still needs the privacy consent", s.needsSetup());
        s.giveConsent();
        check("name + consent finish set-up", !s.needsSetup());
        s.updateLookAndPrivacy(true, false);
        check("AI privacy switch turns AI off", !s.getAi().isAllowed() && !s.getAi().isLive());
        s.gardenCheckIn("CALM", "", Lang.EN);

        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        again.load();
        check("real user's name reloaded, set-up done", again.getProfile().getDisplayName().equals("Aisyah") && !again.needsSetup());
        check("real user's first check-in reloaded", again.getJournal().size() == 1 && again.getPlot().getSeeds() == 1);
        check("real user still has no demo medicines after restart", again.getMedications().size() == 0);
        check("dark mode and AI switch reloaded", again.getProfile().isDarkMode() && !again.getAi().isAllowed());
        check("consent date reloaded", !again.getProfile().getConsentedOn().isEmpty());
    }

    /** Triage: fixed safety rules, most urgent level wins, always with reasons, never a diagnosis. */
    private static void triageTests() throws Exception {
        careease.care.Triage.Result r = careease.care.Triage.assess(new String[]{"COUGH", "CHEST_PAIN"}, 0, false, Lang.EN);
        check("triage: chest pain means get help now", r.getLevel().key().equals("EMERGENCY") && r.getLevel().colour().equals("RED"));
        check("triage: emergency explains why", r.getReasonCount() >= 1 && r.getReason(0).contains("Chest pain"));
        r = careease.care.Triage.assess(new String[]{"COUGH"}, 1, false, Lang.EN);
        check("triage: a new cough is keep an eye on it", r.getLevel().key().equals("WATCH") && r.getLevel().colour().equals("GREEN"));
        r = careease.care.Triage.assess(new String[]{"COUGH"}, 4, false, Lang.EN);
        check("triage: lasting 3+ days means see a doctor", r.getLevel().key().equals("SEE_DOCTOR") && r.getReason(0).contains("4 days"));
        r = careease.care.Triage.assess(new String[]{"HEADACHE"}, 0, true, Lang.EN);
        check("triage: getting worse means see a doctor", r.getLevel().key().equals("SEE_DOCTOR"));
        r = careease.care.Triage.assess(new String[]{"FEVER", "VOMITING"}, 0, false, Lang.EN);
        check("triage: fever with vomiting means see a doctor", r.getLevel().key().equals("SEE_DOCTOR"));
        r = careease.care.Triage.assess(new String[]{"FALL"}, 0, false, Lang.ZH);
        check("triage: answer in Chinese", r.getLevel().title(Lang.ZH).equals("请尽快看医生"));
        expectInvalid("triage: needs a symptom", () -> careease.care.Triage.assess(new String[0], 0, false, Lang.EN));
        expectInvalid("triage: unknown symptom rejected", () -> careease.care.Triage.assess(new String[]{"MAGIC"}, 0, false, Lang.EN));
        expectInvalid("triage: days limited to 30", () -> careease.care.Triage.assess(new String[]{"COUGH"}, 99, false, Lang.EN));
        check("triage: polymorphic levels", careease.care.TriageLevel.byKey("EMERGENCY").rank() > careease.care.TriageLevel.byKey("WATCH").rank());
    }

    private static void impactTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-impact-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();
        int before = s.getLabReports().size();
        careease.report.LabReport r = s.previewReport(careease.core.DemoData.SAMPLE_LAB_REPORT, Lang.EN);
        check("preview: sample report is read", r.getCount() > 0 && r.getId() == 0);
        check("preview: nothing is saved", s.getLabReports().size() == before);
        expectInvalid("preview: empty text rejected", () -> s.previewReport("  ", Lang.EN));
        String json = careease.impact.Impact.json(s, 10000, Lang.EN);
        check("impact: reports projection uses the stated assumption", json.contains("\"projected\":40000"));
        check("impact: time saved for 10000 people", json.contains("\"projected\":23333"));
        check("impact: labelled as an estimate", json.contains("Projected estimate"));
        check("impact: yours is the real reminder count", careease.impact.Impact.metric(2).yours(s) > 0
                && careease.impact.Impact.metric(1).yours(s) == before);
        check("impact: polymorphic metrics", careease.impact.Impact.metricCount() == 3
                && !careease.impact.Impact.metric(0).unit(Lang.MS).equals(careease.impact.Impact.metric(0).unit(Lang.EN)));
        expectInvalid("impact: too few people rejected", () -> careease.impact.Impact.json(s, 5, Lang.EN));
    }

    /** Things that make CareEase easier for older people without changing any screen. */
    private static void elderTests() throws Exception {
        java.time.LocalTime t830 = java.time.LocalTime.of(8, 30);
        check("time: 8:30, 8.30, 830 and 0830 all mean 08:30", t830.equals(careease.util.TimeText.parse("8:30"))
                && t830.equals(careease.util.TimeText.parse("8.30")) && t830.equals(careease.util.TimeText.parse("830"))
                && t830.equals(careease.util.TimeText.parse("0830")) && t830.equals(careease.util.TimeText.parse(" 08:30 ")));
        check("time: 8am, 8 pm, 8.30 p.m. and 12am", java.time.LocalTime.of(8, 0).equals(careease.util.TimeText.parse("8am"))
                && java.time.LocalTime.of(20, 0).equals(careease.util.TimeText.parse("8 pm"))
                && java.time.LocalTime.of(20, 30).equals(careease.util.TimeText.parse("8.30 p.m."))
                && java.time.LocalTime.of(0, 0).equals(careease.util.TimeText.parse("12am")));
        check("time: nonsense is still refused", careease.util.TimeText.parse("25:99") == null
                && careease.util.TimeText.parse("13pm") == null && careease.util.TimeText.parse("soon") == null);

        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-elder-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        s.load();

        java.time.LocalDateTime base = java.time.LocalDateTime.of(2030, 5, 10, 9, 0);
        s.getAppointments().add("Later visit", "Clinic B", base.plusDays(5), "");
        s.getAppointments().add("Past visit", "Clinic A", base.minusDays(1), "");
        s.getAppointments().add("Sooner visit", "Clinic C", base.plusHours(2), "");
        Appointment[] up = new Appointment[careease.store.AppointmentBook.MAX];
        int upN = s.upcomingAppointments(base, up);
        check("appointments: my list shows only upcoming ones, soonest first", upN == 2
                && up[0].getTitle().equals("Sooner visit") && up[1].getTitle().equals("Later visit"));
        careease.model.Medication aml = s.addMedication("Amlodipine", "5 mg", "", new String[]{"8am", "8.30 pm"}, null, 2, "MANUAL");
        check("medicine: everyday times are saved as clock times", aml.getReminderCount() == 2
                && aml.getReminder(0).getTime().equals(java.time.LocalTime.of(8, 0))
                && aml.getReminder(1).getTime().equals(java.time.LocalTime.of(20, 30)));
        expectInvalid("medicine: a double tap does not add it twice",
                () -> s.addMedication("amlodipine", "5 MG", "", new String[]{"09:00"}, null, 1, "MANUAL"));
        check("medicine: same name with another dose is still allowed",
                s.addMedication("Amlodipine", "10 mg", "", new String[]{"09:00"}, null, 1, "MANUAL") != null);

        careease.calendar.CalendarFile cal = careease.calendar.CalendarFile.build(s, "u1", null, Lang.EN, base);
        String ics = cal.text(base);
        check("phone reminders: every medicine time and coming visit is in the calendar file", cal.size() == 5
                && ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
        check("phone reminders: a medicine repeats daily and alerts at its time",
                ics.contains("SUMMARY:Take Amlodipine 5 mg") && ics.contains("DTSTART:20300510T080000")
                        && ics.contains("RRULE:FREQ=DAILY") && ics.contains("TRIGGER:-PT0M"));
        check("phone reminders: a visit alerts a day and an hour before, without repeating",
                ics.contains("SUMMARY:Sooner visit") && ics.contains("TRIGGER:-PT1440M") && ics.contains("TRIGGER:-PT60M")
                        && !ics.contains("Past visit"));
        String familyIcs = careease.calendar.CalendarFile.build(s, "u1-f2", "Mak Siti", Lang.MS, base).text(base);
        check("phone reminders: a carer's copy names the person, in the carer's language",
                familyIcs.contains("SUMMARY:Mak Siti: Amlodipine 5 mg") && familyIcs.contains("u1-f2-dose-"));
        boolean shortLines = true;
        String[] icsLines = ics.split("\r\n");
        for (int i = 0; i < icsLines.length; i++) {
            if (icsLines[i].getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 75) {
                shortLines = false;
            }
        }
        check("phone reminders: long lines are folded and commas are escaped", shortLines
                && !ics.contains("\n\n")                && careease.calendar.CalendarFile.build(s, "x", "A, B", Lang.EN, base).text(base).contains("A\\, B"));
        check("voice: 'I ate my pills' marks a dose taken", s.ask("I ate my pills", Lang.EN).getIntent().equals("MARK_TAKEN"));
        check("voice: 'dah makan ubat' marks a dose taken", s.ask("dah makan ubat", Lang.MS).getIntent().equals("MARK_TAKEN"));
        check("voice: 'I fell' opens emergency help", s.ask("I fell in the bathroom", Lang.EN).getIntent().equals("EMERGENCY"));
        check("voice: 'what should I take' shows reminders", s.ask("what should I take now", Lang.EN).getIntent().equals("SHOW_REMINDERS"));
        check("voice: 'have I taken my medicine?' only asks, never ticks a dose",
                s.ask("have I taken my medicine?", Lang.EN).getIntent().equals("SHOW_REMINDERS")
                && s.ask("sudahkah saya makan ubat", Lang.MS).getIntent().equals("SHOW_REMINDERS")
                && s.ask("我吃药了吗", Lang.ZH).getIntent().equals("SHOW_REMINDERS"));

        // senior-friendly AI, medicine guide and voice scenarios
        check("ai: every text feature gets the senior system prompt, translation does not",
                careease.ai.SeniorStyle.withSystemPrompt("RULES").startsWith(careease.ai.SeniorStyle.SYSTEM_PROMPT)
                && careease.ai.SeniorStyle.usesSystemPrompt("report-explain") && !careease.ai.SeniorStyle.usesSystemPrompt("translate"));
        String noted = careease.ai.SeniorStyle.withNote("Your HbA1c is high.", Lang.MS);
        check("ai: calm 'not a diagnosis' note added once, in the person's language",
                noted.endsWith(careease.ai.SeniorStyle.note(Lang.MS)) && careease.ai.SeniorStyle.withNote(noted, Lang.MS).equals(noted));
        check("guide: brand and generic names are recognised", careease.rx.MedicineGuide.kindOf("Panadol 500mg")
                == careease.rx.MedicineGuide.kindOf("paracetamol") && careease.rx.MedicineGuide.kindOf("Lipitor 20 mg") >= 0
                && careease.rx.MedicineGuide.kindOf("Unknownium") == -1);
        check("guide: amlodipine explained in plain words", careease.rx.MedicineGuide.explain("Amlodipine", Lang.EN).contains("blood pressure"));
        careease.rx.MedicineWarning[] warn = new careease.rx.MedicineWarning[10];
        int nw = careease.rx.MedicineGuide.check(new String[]{"Panadol", "Paracetamol 500mg", "Aspirin", "Ibuprofen", "Amlodipine"}, 5, warn);
        check("guide: paracetamol twice and aspirin with ibuprofen are flagged", nw == 2
                && warn[0].type().equals("DUPLICATE") && warn[0].text(Lang.EN).contains("liver")
                && warn[1].type().equals("INTERACTION") && warn[1].text(Lang.EN).contains("bleeding")
                && warn[1].text(Lang.EN).contains("pharmacist"));
        check("guide: two water pills of different kinds are not called a double dose",
                careease.rx.MedicineGuide.check(new String[]{"Furosemide", "Spironolactone"}, 2, warn) == 0);

        s.addMedication("Aspirin", "100 mg", "", new String[]{"08:00"}, null, 1, "MANUAL");
        s.addMedication("Ibuprofen", "200 mg", "", new String[]{"13:00"}, null, 1, "MANUAL");
        check("voice: 'what is amlodipine for' gets the plain guide", s.ask("what is amlodipine for", Lang.EN).getText().contains("blood pressure"));
        AssistantReply checked = s.ask("can you check my medicines", Lang.EN);
        check("voice: 'check my medicines' flags aspirin with ibuprofen", checked.getIntent().equals("MEDICINE_INFO")
                && checked.getText().contains("bleeding") && checked.getText().contains("Amlodipine 5"));
        int takenBefore = 0;
        for (int i = 0; i < s.todaySchedule().length; i++) {
            takenBefore += s.todaySchedule()[i].isTaken() ? 1 : 0;
        }
        AssistantReply dizzy = s.ask("I feel dizzy and I forgot if I took my pills", Lang.EN);
        int takenAfter = 0;
        for (int i = 0; i < s.todaySchedule().length; i++) {
            takenAfter += s.todaySchedule()[i].isTaken() ? 1 : 0;
        }
        check("voice: 'dizzy, forgot if I took my pills' never ticks a dose, warns gently", dizzy.getIntent().equals("SHOW_REMINDERS")
                && dizzy.getText().contains("extra dose") && dizzy.getText().contains("999") && takenAfter == takenBefore);
        check("voice: stroke signs open emergency help", s.ask("my face is drooping and my speech is slurred", Lang.EN).getIntent().equals("EMERGENCY")
                && s.ask("ayah saya pengsan", Lang.MS).getIntent().equals("EMERGENCY") && s.ask("我妈妈口齿不清", Lang.ZH).getIntent().equals("EMERGENCY"));
        check("voice: 'confused about my medicine' is not an emergency", !s.ask("I am confused about my medicine", Lang.EN).getIntent().equals("EMERGENCY"));
        check("voice: misspelled 'medecine remider' is understood", s.ask("show my medecine remider", Lang.EN).getIntent().equals("SHOW_REMINDERS"));
        String clarify = null;
        try {
            s.ask("the cat sat on the mat", Lang.EN);
        } catch (careease.exception.UnknownCommandException e) {
            clarify = e.getMessage();
        }
        check("voice: an unclear sentence gets one gentle question", clarify != null && clarify.contains("Would you like"));

        File adir = new File(dir, "accounts");
        adir.mkdirs();
        careease.account.AccountService svc = new careease.account.AccountService(adir.getPath(), dir.getPath() + "/no-config.txt", false);
        svc.load();
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        careease.account.Account mei = svc.signUp("meiling", "Kopi-O-88 ");
        check("sign in: a space added by the keyboard is forgiven", svc.signIn("meiling", "Kopi-O-88", now) == mei
                && svc.signIn("meiling", "Kopi-O-88 ", now) == mei);
        check("sign in: Caps Lock left on is forgiven", svc.signIn("meiling", "kOPI-o-88", now) == mei);
        check("sign in: phone's capital first letter is forgiven", svc.signIn("Meiling", "kopi-O-88", now) == mei);
        check("sign in: 'Mei Ling' with a space finds meiling", svc.signIn("Mei Ling", "Kopi-O-88", now) == mei);
        check("sign in: a really wrong password is still refused", expectAuth(() -> svc.signIn("meiling", "kopi-o-99", now)));

        String token = svc.startSession(mei, now);
        careease.account.AccountService restarted = new careease.account.AccountService(adir.getPath(), dir.getPath() + "/no-config.txt", false);
        restarted.load();
        check("session: still signed in after the server restarts", restarted.accountFor(token, now) != null
                && restarted.accountFor(token, now).getId() == mei.getId());
        String file = new String(java.nio.file.Files.readAllBytes(new File(adir, "sessions.txt").toPath()), "UTF-8");
        check("session: the file never holds the token itself", !file.contains(token));
        check("session: using the app keeps you signed in", !restarted.renewSession(token, now)
                && restarted.renewSession(token, now.plusDays(20)) && restarted.accountFor(token, now.plusDays(45)) != null);
        // caregiver site: private family link + code, chosen by the older person
        CareEaseSystem meiData = restarted.systemFor(mei);
        careease.care.Caregiver son = meiData.addCaregiver("Daniel", "Son", "+60 12-345 6789");
        careease.care.Caregiver withLink = restarted.createFamilyLink(mei, son.getId());
        String link = withLink.getLink();
        String code = withLink.getCode();
        check("family: a link and a readable 8-letter code are made", link.length() == 48
                && code.matches("[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}"));
        careease.account.FamilyAccess fa = restarted.openFamily(link);
        check("family: the link opens this person's data for this caregiver", fa.getAccount().getId() == mei.getId()
                && fa.getCaregiver().getName().equals("Daniel"));
        check("family: the code works typed loosely", restarted.linkForCode(" " + code.toLowerCase().replace("-", " ") + " ", "phone-1", now).equals(link));
        String famFile = new String(java.nio.file.Files.readAllBytes(new File(adir, "family_links.txt").toPath()), "UTF-8");
        check("family: the shared file never holds the link or code", !famFile.contains(link) && !famFile.contains(code.replace("-", "")));
        careease.account.AccountService again2 = new careease.account.AccountService(adir.getPath(), dir.getPath() + "/no-config.txt", false);
        again2.load();
        check("family: the link still works after a restart", again2.openFamily(link).getAccount().getId() == mei.getId());
        for (int i = 0; i < 5; i++) {
            expectInvalid("family: wrong code refused", () -> restarted.linkForCode("ABCD-EFGH", "phone-2", now));
        }
        boolean codeLocked = false;
        try {
            restarted.linkForCode(code, "phone-2", now);
        } catch (careease.exception.TooManyAttemptsException e) {
            codeLocked = true;
        }
        check("family: 5 wrong codes lock that device for a while", codeLocked
                && restarted.linkForCode(code, "phone-3", now).equals(link));
        String oldLink = link;
        String newLink = restarted.createFamilyLink(mei, son.getId()).getLink();
        check("family: a new link replaces the old one", !newLink.equals(oldLink)
                && expectAuth(() -> restarted.openFamily(oldLink)) && restarted.openFamily(newLink) != null);
        restarted.removeFamilyLink(mei, son.getId());
        check("family: turning the link off works at once", expectAuth(() -> restarted.openFamily(newLink))
                && !meiData.getCaregivers().findById(son.getId()).hasLink());
        check("family: nonsense links are refused", expectAuth(() -> restarted.openFamily("not-a-link")));
        int[] week = meiData.weekSummary(java.time.LocalDateTime.now());
        check("family: weekly summary counts planned doses", week.length == 6 && week[1] == 0 && week[0] == 0);
        CareEaseSystem famSys = restarted.openFamily(restarted.createFamilyLink(mei, son.getId()).getLink()).getSystem();
        careease.model.Medication famMed = famSys.addMedication("Amlodipine", "5 mg", "", new String[] {"08:00"}, new String[] {""}, 1, "MANUAL");
        famSys.recordFamilyChange("Daniel", "added the medicine Amlodipine");
        check("family: a carer's new medicine is in the person's own list, and they can see who added it",
                meiData.getMedications().findById(famMed.getId()) != null
                && meiData.getActivities().newest(0).getTitle().equals("Daniel (family) added the medicine Amlodipine"));
        boolean unknownRefused = false;
        try {
            famSys.findMedication(9999);
        } catch (NotFoundException e) {
            unknownRefused = true;
        }
        check("family: removing an unknown medicine is refused", unknownRefused);
        famSys.deleteMedication(famMed.getId());

        restarted.signOut(token);
        careease.account.AccountService third = new careease.account.AccountService(adir.getPath(), dir.getPath() + "/no-config.txt", false);
        third.load();
        check("session: signing out is remembered after a restart", third.accountFor(token, now) == null);
    }

    private static void accountTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-accounts-" + System.nanoTime());
        dir.mkdirs();
        String cfg = dir.getPath() + "/no-config.txt";
        careease.account.AccountService svc = new careease.account.AccountService(dir.getPath(), cfg, false);
        svc.load();
        java.time.LocalDateTime now = java.time.LocalDateTime.now();

        careease.account.Account mei = svc.signUp("  Mei.Ling ", "kopi-o-kosong-88");
        check("account: username saved in lower case", mei.getUsername().equals("mei.ling"));
        String file = new String(java.nio.file.Files.readAllBytes(new File(dir, "accounts.txt").toPath()), "UTF-8");
        check("account: password is never stored, only a salted hash", !file.contains("kopi-o-kosong-88")
                && mei.getHash().length() == 64 && mei.getSalt().length() == 32);
        expectInvalid("account: username taken (any case)", () -> svc.signUp("MEI.LING", "another-pass-1"));
        expectInvalid("account: short password rejected", () -> svc.signUp("ahmad", "short1"));
        expectInvalid("account: common password rejected", () -> svc.signUp("ahmad", "password1"));
        expectInvalid("account: odd username rejected", () -> svc.signUp("a b", "good-pass-123"));

        check("account: sign in with the right password", svc.signIn("mei.ling", "kopi-o-kosong-88", now).getId() == mei.getId());
        check("account: wrong password refused", expectAuth(() -> svc.signIn("mei.ling", "wrong-pass-00", now)));
        check("account: unknown user refused the same way", expectAuth(() -> svc.signIn("nobody", "whatever-123", now)));

        String token = svc.startSession(mei, now);
        check("session: token finds the account", svc.accountFor(token, now) == mei && token.length() == 64);
        check("session: unknown token finds nobody", svc.accountFor("f".repeat(64), now) == null);
        check("session: lasts 30 days, then ends", svc.accountFor(token, now.plusDays(29)) == mei
                && svc.accountFor(token, now.plusDays(31)) == null);
        String token2 = svc.startSession(mei, now);
        svc.signOut(token2);
        check("session: signing out ends it", svc.accountFor(token2, now) == null);

        careease.account.Account ahmad = svc.signUp("ahmad", "teh-tarik-2024");
        CareEaseSystem meiSys = svc.systemFor(mei);
        meiSys.addMedication("Aspirin", "100 mg", "", new String[]{"08:00"}, null, 1, "MANUAL");
        check("account: each person has their own data", meiSys.getMedications().size() == 1
                && svc.systemFor(ahmad).getMedications().size() == 0 && svc.systemFor(ahmad) != meiSys);
        check("account: a new real account starts with the welcome set-up", svc.systemFor(ahmad).needsSetup());

        for (int i = 0; i < 4; i++) {
            expectAuth(() -> svc.signIn("ahmad", "wrong-pass-00", now));
        }
        boolean locked = false;
        try {
            svc.signIn("ahmad", "wrong-pass-00", now);
        } catch (careease.exception.AuthException e) {
            locked = false;
        } catch (careease.exception.CareEaseException e) {
            locked = false;
        }
        try {
            svc.signIn("ahmad", "teh-tarik-2024", now);
        } catch (careease.exception.TooManyAttemptsException e) {
            locked = true;
        }
        check("account: 5 wrong passwords lock the account for a while", locked);
        check("account: the lock ends after 5 minutes", svc.signIn("ahmad", "teh-tarik-2024", now.plusMinutes(6)) == ahmad);

        careease.account.AccountService again = new careease.account.AccountService(dir.getPath(), cfg, false);
        again.load();
        check("account: accounts reload from accounts.txt", again.signIn("mei.ling", "kopi-o-kosong-88", now).getId() == mei.getId()
                && again.systemFor(again.getAccounts().findByUsername("mei.ling")).getMedications().size() == 1);
    }

    /** true when the action was refused because of a wrong or missing sign-in */
    private static boolean expectAuth(Action action) {
        try {
            action.run();
            return false;
        } catch (careease.exception.AuthException e) {
            return true;
        } catch (CareEaseException e) {
            return false;
        }
    }

    private static void systemTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-selftest-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();
        check("first start creates demo profile", s.getProfile().getDisplayName().equals("Mdm. Lim"));
        check("demo has 3 medicines", s.getMedications().size() == 3);
        check("AI is in demo mode without a key", !s.getAi().isLive());

        expectInvalid("empty name rejected", () -> s.addMedication(" ", "", "", new String[]{"08:00"}, null, 1, "MANUAL"));
        expectInvalid("bad time rejected", () -> s.addMedication("Aspirin", "", "", new String[]{"25:99"}, null, 1, "MANUAL"));
        expectInvalid("duplicate time rejected",
                () -> s.addMedication("Aspirin", "", "", new String[]{"08:00", "08:00"}, null, 2, "MANUAL"));
        expectInvalid("no time rejected", () -> s.addMedication("Aspirin", "", "", new String[0], null, 0, "MANUAL"));

        s.addMedication("Aspirin", "100 mg", "After breakfast", new String[]{"21:00", "07:00"}, new String[]{"Night", "Morning"}, 2, "MANUAL");
        DoseEntry[] schedule = s.todaySchedule();
        check("schedule has 6 doses", schedule.length == 6);
        boolean sorted = true;
        for (int i = 1; i < schedule.length; i++) {
            sorted &= !schedule[i - 1].getReminder().getTime().isAfter(schedule[i].getReminder().getTime());
        }
        check("schedule sorted by time", sorted);

        int firstId = schedule[0].getReminder().getId();
        check("mark taken", s.markTaken(firstId, true).isTaken());

        s.scanText(DemoData.SAMPLE_PRESCRIPTION, "SAMPLE", Lang.EN);

        // reload everything from the text files
        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again.load();
        check("medicines reloaded from file", again.getMedications().size() == 4);
        check("taken status reloaded from file", again.todaySchedule()[0].isTaken());
        check("prescription reloaded from file", again.latestPrescription() != null && again.latestPrescription().getItemCount() == 5);
        check("next appointment reloaded", again.nextAppointment() != null);

        AssistantReply a = again.ask("I took my medicine", Lang.EN);
        check("voice: took medicine", a.getIntent().equals("MARK_TAKEN"));
        check("voice: reminders", again.ask("show my medication reminders", Lang.EN).getIntent().equals("SHOW_REMINDERS"));
        check("voice: Chinese appointment", again.ask("我的预约", Lang.ZH).getIntent().equals("APPOINTMENT"));
        check("voice: Malay prescription", again.ask("terangkan preskripsi saya", Lang.MS).getIntent().equals("EXPLAIN_PRESCRIPTION"));
        try {
            again.ask("purple elephants", Lang.EN);
            check("voice: unknown sentence", false);
        } catch (UnknownCommandException e) {
            check("voice: unknown sentence", true);
        }
    }

    private static void translateTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-translate-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();
        Consultation c = s.startConsultation("en", "zh");
        Utterance hello = s.say(c.getId(), "DOCTOR", "hello, how can I help you today");
        check("translate: phrasebook ignores case and punctuation", "PHRASEBOOK".equals(hello.getMethod()));
        check("translate: doctor English -> patient Chinese", "您好，今天有什么可以帮您？".equals(hello.getTranslated()));
        Utterance reply = s.say(c.getId(), "PATIENT", "我觉得头晕。");
        check("translate: patient Chinese -> doctor English", "I feel dizzy.".equals(reply.getTranslated()));
        Utterance unknown = s.say(c.getId(), "DOCTOR", "Take Amlodipine 5mg every morning.");
        check("translate: unknown sentence is not guessed in demo mode",
                "NONE".equals(unknown.getMethod()) && unknown.getTranslated() == null);
        s.say(c.getId(), "DOCTOR", "If you feel chest pain or have trouble breathing, go to the emergency department immediately.");
        s.say(c.getId(), "PATIENT", "When should I come back?");
        s.say(c.getId(), "DOCTOR", "Do you have any allergies to medicine?");
        int[] sections = s.getSummarizer().sort(c);
        check("summary: greeting is a doctor note", "NOTES".equals(s.getSummarizer().sectionKey(sections[0])));
        check("summary: patient symptom is kept", "YOU_SAID".equals(s.getSummarizer().sectionKey(sections[1])));
        check("summary: 5mg line goes to medicines", "MEDICINE".equals(s.getSummarizer().sectionKey(sections[2])));
        check("summary: emergency line is a warning", "WARNING".equals(s.getSummarizer().sectionKey(sections[3])));
        check("summary: come back goes to next visit", "FOLLOW_UP".equals(s.getSummarizer().sectionKey(sections[4])));
        check("summary: doctor's question is left out", sections[5] == -1);
        expectInvalid("translate: empty sentence rejected", () -> s.say(c.getId(), "PATIENT", "  "));
        expectInvalid("translate: unknown speaker rejected", () -> s.say(c.getId(), "NURSE", "Hello"));
        expectInvalid("translate: unknown language rejected", () -> s.startConsultation("en", "fr"));
        try {
            s.say(999, "DOCTOR", "Hello");
            check("translate: missing visit throws NotFoundException", false);
        } catch (NotFoundException e) {
            check("translate: missing visit throws NotFoundException", true);
        }
        TermLookup terms = s.explainTerms("Your HbA1c and 血压 are fine, no overdose", Lang.MS);
        check("terms: finds HbA1c and Chinese alias, not 'dose' inside 'overdose'", terms.getCount() == 2);
        check("terms: the glossary has 52 words", careease.translate.Glossary.size() == 52);
        TermLookup added = s.explainTerms("Doktor kata ada denggi, dan 低血糖 sekali", Lang.MS);
        check("terms: finds the newer words too (dengue in Malay, low blood sugar in Chinese), not 'uti' inside 'routine'",
                added.getCount() >= 2 && s.explainTerms("my daily routine", Lang.EN).getCount() == 0);
        TermLookup newer = s.explainTerms("Ayah kena angin ahmar dan 骨折", Lang.EN);
        check("terms: finds new words in Malay and Chinese (stroke, fracture)", newer.getCount() == 2);
        s.undoLast(c.getId());

        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again.load();
        Consultation reloaded = again.findConsultation(c.getId());
        check("translate: visit reloaded from consultations.txt with 5 sentences after undo", reloaded.size() == 5);
        check("translate: unicode text survives the file", "我觉得头晕。".equals(reloaded.get(1).getOriginal()));
        check("translate: untranslated stays untranslated after reload", reloaded.get(2).getTranslated() == null);
    }

    /** A side-on body with the knee bent to the given angle (hip above knee, everything visible). */
    private static String kneePose(double kneeDegrees, double visibility) {
        double r = Math.toRadians(kneeDegrees);
        String hip = "0.5,0.5," + visibility;
        String knee = "0.5,0.7," + visibility;
        String ankle = (0.5 + 0.2 * Math.sin(r)) + "," + (0.7 - 0.2 * Math.cos(r)) + "," + visibility;
        String shoulder = "0.5,0.2," + visibility;
        String elbow = "0.5,0.35," + visibility;
        // order: shoulders, elbows, hips, knees, ankles (left then right)
        return shoulder + ";" + shoulder + ";" + elbow + ";" + elbow + ";" + hip + ";" + hip + ";" + knee + ";" + knee
                + ";" + ankle + ";" + ankle;
    }

    /** A body facing the camera: the left leg moved out to the side by legOut degrees, the body leaning sideways by lean degrees. */
    private static String frontPose(double legOut, double lean) {
        double l = Math.toRadians(lean), o = Math.toRadians(legOut);
        double sx = 0.5 + 0.3 * Math.sin(l), sy = 0.5 - 0.3 * Math.cos(l);
        String ls = (sx - 0.08) + "," + sy + ",0.9", rs = (sx + 0.08) + "," + sy + ",0.9";
        String le = (sx - 0.09) + "," + (sy + 0.15) + ",0.9", re = (sx + 0.09) + "," + (sy + 0.15) + ",0.9";
        String lh = "0.45,0.5,0.9", rh = "0.55,0.5,0.9";
        double kx = 0.45 - 0.2 * Math.sin(o), ky = 0.5 + 0.2 * Math.cos(o);
        String lk = kx + "," + ky + ",0.9", rk = "0.55,0.7,0.9";
        String la = (kx - 0.2 * Math.sin(o)) + "," + (ky + 0.2 * Math.cos(o)) + ",0.9", ra = "0.55,0.9,0.9";
        return ls + ";" + rs + ";" + le + ";" + re + ";" + lh + ";" + rh + ";" + lk + ";" + rk + ";" + la + ";" + ra;
    }

    /** Bytes from index "from" up to (not including) "to", copied into a new plain array. */
    private static byte[] bytes(byte[] src, int from, int to) {
        byte[] out = new byte[to - from];
        for (int i = from; i < to; i++) {
            out[i - from] = src[i];
        }
        return out;
    }

    /** The first n bytes of src. */
    private static byte[] firstBytes(byte[] src, int n) {
        return bytes(src, 0, n);
    }

    /** The browser's side of RFC 8291, written out separately, to check that a phone can read what Java encrypts. */
    private static byte[] browserDecrypt(byte[] body, java.security.interfaces.ECPrivateKey uaPrivate, byte[] uaPublic, byte[] auth)
            throws Exception {
        byte[] salt = bytes(body, 0, 16);
        byte[] asPublic = bytes(body, 21, 86);
        javax.crypto.KeyAgreement ka = javax.crypto.KeyAgreement.getInstance("ECDH");
        ka.init(uaPrivate);
        ka.doPhase(careease.push.WebPushCrypto.publicFromRaw(asPublic), true);
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(auth, "HmacSHA256"));
        byte[] prkKey = mac.doFinal(ka.generateSecret());
        mac.init(new javax.crypto.spec.SecretKeySpec(prkKey, "HmacSHA256"));
        mac.update("WebPush: info\0".getBytes(StandardCharsets.US_ASCII));
        mac.update(uaPublic);
        mac.update(asPublic);
        byte[] ikm = mac.doFinal(new byte[] {1});
        mac.init(new javax.crypto.spec.SecretKeySpec(salt, "HmacSHA256"));
        byte[] prk = mac.doFinal(ikm);
        mac.init(new javax.crypto.spec.SecretKeySpec(prk, "HmacSHA256"));
        byte[] cek = firstBytes(mac.doFinal("Content-Encoding: aes128gcm\0\1".getBytes(StandardCharsets.US_ASCII)), 16);
        byte[] nonce = firstBytes(mac.doFinal("Content-Encoding: nonce\0\1".getBytes(StandardCharsets.US_ASCII)), 12);
        javax.crypto.Cipher gcm = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
        gcm.init(javax.crypto.Cipher.DECRYPT_MODE, new javax.crypto.spec.SecretKeySpec(cek, "AES"), new javax.crypto.spec.GCMParameterSpec(128, nonce));
        byte[] plain = gcm.doFinal(bytes(body, 86, body.length));
        return firstBytes(plain, plain.length - 1); // drop the 0x02 end-of-record mark
    }

    private static void pushTests() throws Exception {
        // base64url, written by hand (only java.util.regex is used from java.util in the app itself)
        check("push: base64url encodes and decodes", "aGVsbG8".equals(careease.push.Base64Url.encode("hello".getBytes(StandardCharsets.UTF_8)))
                && "hello?>".equals(new String(careease.push.Base64Url.decode("aGVsbG8_Pg"), StandardCharsets.UTF_8))
                && "hello?>".equals(new String(careease.push.Base64Url.decode("aGVsbG8/Pg=="), StandardCharsets.UTF_8)));

        // RFC 8291 section 5: the standard's own worked example, byte for byte
        java.security.interfaces.ECPrivateKey asPriv = careease.push.WebPushCrypto.privateFromRaw(careease.push.Base64Url.decode("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw"));
        java.security.interfaces.ECPublicKey asPub = careease.push.WebPushCrypto.publicFromRaw(careease.push.Base64Url.decode(
                "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8"));
        byte[] uaPub = careease.push.Base64Url.decode("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4");
        byte[] auth = careease.push.Base64Url.decode("BTBZMqHH6r4Tts7J_aSIgg");
        byte[] rfcBody = careease.push.WebPushCrypto.encrypt("When I grow up, I want to be a watermelon".getBytes(StandardCharsets.UTF_8),
                uaPub, auth, new java.security.KeyPair(asPub, asPriv), careease.push.Base64Url.decode("DGv6ra1nlYgDCS1FRnbzlw"));
        check("push: encryption matches the RFC 8291 worked example exactly", ("DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_"
                + "yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN").equals(careease.push.Base64Url.encode(rfcBody)));
        java.security.interfaces.ECPrivateKey uaPriv = careease.push.WebPushCrypto.privateFromRaw(careease.push.Base64Url.decode("q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94"));
        check("push: the phone's side can read it back", "When I grow up, I want to be a watermelon".equals(
                new String(browserDecrypt(rfcBody, uaPriv, uaPub, auth), StandardCharsets.UTF_8)));
        java.security.KeyPair phone = careease.push.WebPushCrypto.newKeyPair();
        byte[] phonePub = careease.push.WebPushCrypto.rawPublic((java.security.interfaces.ECPublicKey) phone.getPublic());
        byte[] fresh = careease.push.WebPushCrypto.encrypt("Time for Metformin 美福明".getBytes(StandardCharsets.UTF_8), phonePub, auth);
        check("push: a fresh message with new keys and salt also decrypts (unicode kept)", "Time for Metformin 美福明".equals(new String(
                browserDecrypt(fresh, (java.security.interfaces.ECPrivateKey) phone.getPrivate(), phonePub, auth), StandardCharsets.UTF_8)));

        String jwt = careease.push.WebPushCrypto.vapidToken("https://fcm.googleapis.com", "https://careease.example", 2000000000L, asPriv);
        check("push: VAPID token is an ES256 JWT that verifies with the public key",
                jwt.split("\\.").length == 3 && careease.push.WebPushCrypto.verifyVapid(jwt, asPub)
                        && new String(careease.push.Base64Url.decode(jwt.split("\\.")[1]), StandardCharsets.UTF_8).contains("\"aud\":\"https://fcm.googleapis.com\""));
        check("push: a token signed by another key does not verify", !careease.push.WebPushCrypto.verifyVapid(jwt,
                (java.security.interfaces.ECPublicKey) careease.push.WebPushCrypto.newKeyPair().getPublic()));

        // what browsers send is checked
        String p256 = careease.push.Base64Url.encode(phonePub), authText = careease.push.Base64Url.encode(auth);
        expectInvalid("push: a non-https push address is refused",
                () -> careease.push.PushSubscription.create(1, "http://push.example/abc", p256, authText, 0, "Asia/Kuala_Lumpur"));
        expectInvalid("push: a broken key is refused",
                () -> careease.push.PushSubscription.create(1, "https://push.example/abc", "abc", authText, 0, "Asia/Kuala_Lumpur"));
        check("push: an unknown time zone falls back to Malaysia", careease.push.PushSubscription.create(1, "https://push.example/a", p256,
                authText, 0, "Mars/Olympus").zone().getId().equals("Asia/Kuala_Lumpur"));

        // the scheduler: which pop-ups are due, in the phone's own time zone
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-push-" + System.nanoTime());
        dir.mkdirs();
        careease.account.AccountService svc = new careease.account.AccountService(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        svc.load();
        careease.account.Account mdm = svc.signUp("pushtest", "long enough password");
        CareEaseSystem ms = svc.systemFor(mdm);
        careease.model.Medication met = ms.addMedication("Metformin", "500 mg", "", new String[] {"08:00"}, null, 1, "MANUAL");
        careease.store.PushBook book = new careease.store.PushBook(dir.getPath());
        book.put(careease.push.PushSubscription.create(mdm.getId(), "https://push.example/kl", p256, authText, Lang.EN, "Asia/Kuala_Lumpur"));
        book.put(careease.push.PushSubscription.create(mdm.getId(), "https://push.example/kl", p256, authText, Lang.MS, "Asia/Kuala_Lumpur"));
        check("push: the same browser subscribing again replaces itself", book.size() == 1 && book.countFor(mdm.getId()) == 1);
        careease.push.ReminderScheduler sch = new careease.push.ReminderScheduler(svc, book,
                new careease.push.VapidKeys(asPub, asPriv, "https://careease.example"), svc);
        java.time.ZoneId kl = java.time.ZoneId.of("Asia/Kuala_Lumpur");
        java.time.Instant eight = java.time.LocalDate.now(kl).atTime(8, 0).atZone(kl).toInstant();
        careease.push.PushSubscription[] to = new careease.push.PushSubscription[10];
        careease.push.PushMessage[] what = new careease.push.PushMessage[10];
        int due = sch.collectDue(eight.minusSeconds(60), eight.plusSeconds(1), to, what);
        check("push: the 8:00 medicine pops up at 8:00 Malaysia time, in Malay", due == 1 && what[0].getTitle().contains("Metformin")
                && what[0].getUrl().equals("/dashboard"));
        check("push: nothing pops up in a minute with no medicine", sch.collectDue(eight.plusSeconds(60), eight.plusSeconds(120), to, what) == 0);
        careease.store.PushBook utcBook = new careease.store.PushBook(dir.getPath());
        utcBook.put(careease.push.PushSubscription.create(mdm.getId(), "https://push.example/ldn", p256, authText, Lang.EN, "Europe/London"));
        careease.push.ReminderScheduler utcSch = new careease.push.ReminderScheduler(svc, utcBook,
                new careease.push.VapidKeys(asPub, asPriv, "https://careease.example"), svc);
        check("push: a phone in another time zone gets it at 8:00 there, not 8:00 in Malaysia",
                utcSch.collectDue(eight.minusSeconds(60), eight.plusSeconds(1), to, what) == 0);
        ms.markTaken(met.getReminder(0).getId(), true);
        check("push: a medicine already ticked as taken does not pop up",
                sch.collectDue(eight.minusSeconds(60), eight.plusSeconds(1), to, what) == 0);
        careease.calendar.DoctorVisit visit = new careease.calendar.DoctorVisit("v1", "Doctor visit", "Klinik Kepong", "",
                java.time.LocalDateTime.of(2026, 12, 5, 10, 0), null, Lang.EN);
        careease.push.PushMessage hourBefore = careease.push.ReminderScheduler.message(visit, 60, Lang.EN);
        careease.push.PushMessage dayBefore = careease.push.ReminderScheduler.message(visit, 24 * 60, Lang.MS);
        check("push: visit pop-ups say when, and open the appointments page", hourBefore.getBody().startsWith("In 1 hour, at 10:00")
                && dayBefore.getBody().startsWith("Esok pada 10:00") && hourBefore.getUrl().equals("/medibridge/appointments"));
        book.save();
        careease.store.PushBook reloaded = new careease.store.PushBook(dir.getPath());
        reloaded.load();
        check("push: devices reloaded from push_subscriptions.txt", reloaded.size() == 1 && reloaded.get(0).getLang() == Lang.MS
                && reloaded.get(0).zone().getId().equals("Asia/Kuala_Lumpur"));
        check("push: a device can be removed", reloaded.remove("https://push.example/kl") && reloaded.size() == 0);
    }

    private static void kitchenHealthTests() {
        // nutrition per serving, added up from the food tables in Pantry
        careease.food.Nutrition oats = careease.food.Nutrition.perServing(careease.food.RecipeBook.byKey("OAT_BANANA"));
        check("kitchen health: oat porridge is about 290 kcal and 3.5 carb portions a serving",
                Math.abs(oats.kcal() - 289) <= 5 && oats.carbPortions() == 3.5 && "LOW".equals(oats.saltLevel()));
        boolean lowSaltTrue = true;
        for (int i = 0; i < careease.food.RecipeBook.size(); i++) {
            careease.food.Recipe r = careease.food.RecipeBook.get(i);
            careease.food.Nutrition n = careease.food.Nutrition.perServing(r);
            lowSaltTrue &= !r.hasTag("LOW_SALT") || n.sodiumMg() <= careease.food.Nutrition.LOW_SODIUM_MG;
        }
        check("kitchen health: every dish labelled 'low salt' really has 400 mg sodium or less a serving", lowSaltTrue);
        careease.food.Nutrition lemak = careease.food.Nutrition.perServing(careease.food.RecipeBook.byKey("NASI_LEMAK"));
        check("kitchen health: nasi lemak (ikan bilis) is saltier than steamed sweet potato, and shown as a share of the day",
                lemak.sodiumMg() > careease.food.Nutrition.perServing(careease.food.RecipeBook.byKey("STEAMED_SWEET_POTATO")).sodiumMg()
                        && lemak.saltPercentOfDay() == (int) Math.round(lemak.sodiumMg() / 20));

        // the Malaysian Healthy Plate (suku-suku separuh)
        careease.food.HealthyPlate congee = careease.food.HealthyPlate.of(careease.food.RecipeBook.byKey("FISH_CONGEE"));
        careease.food.HealthyPlate asam = careease.food.HealthyPlate.of(careease.food.RecipeBook.byKey("ASAM_PEDAS"));
        careease.food.HealthyPlate toast = careease.food.HealthyPlate.of(careease.food.RecipeBook.byKey("ROTI_BAKAR"));
        check("kitchen health: fish porridge is told to add vegetables; asam pedas with okra is balanced",
                "ADD_VEG".equals(congee.tip()) && "BALANCED".equals(asam.tip()) && congee.tipText(Lang.MS).contains("sayur"));
        check("kitchen health: plate parts always add up to 100%", toast.grainPercent() + toast.proteinPercent() + toast.vegFruitPercent() == 100
                && toast.vegFruitPercent() >= 0);

        // medicine and food notes, only for the person's own medicines
        careease.food.Recipe kangkung = careease.food.RecipeBook.byKey("KANGKUNG");
        careease.food.Nutrition kn = careease.food.Nutrition.perServing(kangkung);
        String[] notes = new String[8];
        check("kitchen health: no medicines, no notes", careease.food.MedicineFoodNotes.forRecipe(kangkung, kn, new String[0], 0, Lang.EN, notes) == 0);
        int n = careease.food.MedicineFoodNotes.forRecipe(kangkung, kn, new String[] {"Warfarin 3 mg"}, 1, Lang.EN, notes);
        check("kitchen health: warfarin + kangkung says keep greens steady, never 'stop'", n == 1 && notes[0].contains("vitamin K")
                && notes[0].contains("kangkung") && notes[0].contains("same each week") && !notes[0].toLowerCase().contains("stop"));
        check("kitchen health: warfarin has nothing to say about barley water", careease.food.MedicineFoodNotes.forRecipe(
                careease.food.RecipeBook.byKey("BARLEY"), careease.food.Nutrition.perServing(careease.food.RecipeBook.byKey("BARLEY")),
                new String[] {"Warfarin"}, 1, Lang.EN, notes) == 0);
        careease.food.Recipe oat = careease.food.RecipeBook.byKey("OAT_BANANA");
        n = careease.food.MedicineFoodNotes.forRecipe(oat, oats, new String[] {"Amlodipine 5mg", "Ciprofloxacin 500 mg"}, 2, Lang.MS, notes);
        check("kitchen health: ciprofloxacin + milk porridge says take it 2 hours apart (in Malay); amlodipine adds nothing",
                n == 1 && notes[0].contains("Ciprofloxacin 500 mg") && notes[0].contains("2 jam"));
        n = careease.food.MedicineFoodNotes.forRecipe(kangkung, kn, new String[] {"Perindopril 4mg"}, 1, Lang.EN, notes);
        check("kitchen health: perindopril + a potassium-rich dish suggests asking the doctor, naming kangkung not rice",
                n == 1 && notes[0].contains("potassium") && notes[0].contains("kangkung") && !notes[0].contains("rice") && notes[0].contains("doctor"));
        check("kitchen health: gliclazide gives the carb portions for a meal but not for a snack",
                careease.food.MedicineFoodNotes.forRecipe(kangkung, kn, new String[] {"Gliclazide MR 30mg"}, 1, Lang.EN, notes) == 1
                        && notes[0].contains("4.5 carb portions")
                        && careease.food.MedicineFoodNotes.forRecipe(careease.food.RecipeBook.byKey("ROJAK_BUAH"),
                        careease.food.Nutrition.perServing(careease.food.RecipeBook.byKey("ROJAK_BUAH")), new String[] {"Gliclazide"}, 1, Lang.EN, notes) == 0);
        check("kitchen health: 'kacang tanah' allergy flags the nasi lemak and rojak, 'udang' flags the belacan",
                !careease.food.RecipeBook.byKey("NASI_LEMAK").safeFor("alahan kacang tanah") && !careease.food.RecipeBook.byKey("ROJAK_BUAH").safeFor("peanut")
                        && !kangkung.safeFor("udang") && careease.food.RecipeBook.byKey("RASAM").safeFor("peanut, prawn"));
        careease.util.JsonBuilder j = new careease.util.JsonBuilder();
        kangkung.toJson(j, Lang.EN, "", "", 2, new String[] {"Warfarin"}, 1);
        String json = j.toString();
        check("kitchen health: recipe JSON carries nutrition, plate and medicine notes", json.contains("\"nutrition\"")
                && json.contains("\"carbPortions\"") && json.contains("\"plate\"") && json.contains("\"medicineNotes\":[\"You take Warfarin"));
    }

    private static void kitchenTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-kitchen-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();

        // the recipes: complete in 4 languages, every meal of the day covered
        boolean complete = careease.food.RecipeBook.size() == 30;
        int[] perSlot = new int[careease.food.MealSlots.size()];
        for (int i = 0; i < careease.food.RecipeBook.size(); i++) {
            careease.food.Recipe r = careease.food.RecipeBook.get(i);
            perSlot[careease.food.MealSlots.indexOf(r.getSlot())]++;
            for (int lang = 0; lang < 4; lang++) {
                complete &= !r.name(lang).isBlank() && r.steps(lang).length == r.steps(0).length;
                for (int k = 0; k < r.ingredientCount(); k++) {
                    complete &= !r.ingredient(k).name(lang).isBlank();
                }
            }
        }
        check("kitchen: 30 recipes, names, steps and ingredients in 4 languages",
                complete && perSlot[0] == 7 && perSlot[1] == 8 && perSlot[2] == 9 && perSlot[3] == 6);
        kitchenHealthTests();
        check("kitchen: amounts read naturally (1/2, 1 1/2, 150 g)", "1/2".equals(careease.food.Unit.amount(0.5, "PCS"))
                && "1 1/2".equals(careease.food.Unit.amount(1.5, "TBSP")) && "150".equals(careease.food.Unit.amount(151, "G")));

        // tags that suit the person's own health notes, in any language
        check("kitchen: low salt suits 'darah tinggi', low sugar suits '糖尿病'",
                new careease.food.LowSalt().suits("darah tinggi") && new careease.food.LowSugar().suits("糖尿病")
                        && !new careease.food.LowSugar().suits("arthritis") && !new careease.food.LowSalt().suits(""));
        careease.food.Recipe fish = careease.food.RecipeBook.byKey("STEAMED_FISH");
        check("kitchen: steamed fish suits high blood pressure and diabetes", fish.suitScore("Type 2 diabetes, high blood pressure") >= 3);

        // allergies: written by the person in any language
        String[] found = new String[8];
        check("kitchen: 'allergic to fish' flags the steamed fish", fish.allergyMatches("allergic to fish", found) == 1 && "FISH".equals(found[0]));
        check("kitchen: 'alahan telur' (Malay) flags the steamed egg",
                !careease.food.RecipeBook.byKey("STEAMED_EGG").safeFor("alahan telur") && fish.safeFor("alahan telur"));

        s.getEmergencyCard().update(Lang.EN, 0, "high blood pressure", "fish, eggs", "", "", true);
        int filled = s.autoPlanMeals();
        boolean safe = true, varied = true;
        careease.store.MealPlan plan = s.getMealPlan();
        for (int d = 0; d < careease.store.MealPlan.DAYS; d++) {
            for (int m = 0; m < careease.food.MealSlots.size(); m++) {
                careease.food.Recipe r = careease.food.RecipeBook.byKey(plan.get(d, m));
                safe &= r != null && r.safeFor("fish, eggs");
                int options = 0; // safe recipes for this meal: with only one, it has to repeat
                for (int i = 0; i < careease.food.RecipeBook.size(); i++) {
                    careease.food.Recipe c = careease.food.RecipeBook.get(i);
                    if (c.getSlot().equals(careease.food.MealSlots.get(m).key()) && c.safeFor("fish, eggs")) {
                        options++;
                    }
                }
                varied &= d == 0 || options < 2 || !plan.get(d, m).equals(plan.get(d - 1, m));
            }
        }
        check("kitchen: auto plan fills all 28 meals", filled == 28 && plan.filledCount() == 28);
        check("kitchen: auto plan never uses fish or egg for someone allergic to them", safe);
        check("kitchen: auto plan does not repeat a dish two days in a row when there is a choice", varied);
        check("kitchen: auto plan leaves planned meals alone", s.autoPlanMeals() == 0);

        s.clearMealPlan();
        s.planMeal(0, "LUNCH", "STEAMED_FISH");
        s.planMeal(1, "LUNCH", "STEAMED_FISH");
        careease.food.ShoppingList two = s.shoppingList(2);
        careease.food.ShoppingList four = s.shoppingList(4);
        int fishRow = -1;
        for (int i = 0; i < two.size(); i++) {
            if (two.item(i).getKey().equals("FISH")) {
                fishRow = i;
            }
        }
        check("kitchen: shopping list adds the same fish across 2 meals (600 g for 2 people)",
                fishRow >= 0 && Math.abs(two.amount(fishRow) - 600) < 0.01 && two.getPlannedMeals() == 2);
        check("kitchen: shopping list doubles for 4 people", Math.abs(four.amount(fishRow) - 1200) < 0.01);
        check("kitchen: shopping list sorted by section (vegetables first, cupboard last), then name",
                two.size() == 4 && "GINGER".equals(two.item(0).getKey()) && "SPRING_ONION".equals(two.item(1).getKey())
                        && "SOY_SAUCE".equals(two.item(3).getKey()));
        expectInvalid("kitchen: day 7 is not a day", () -> s.planMeal(7, "LUNCH", "DHAL"));
        expectInvalid("kitchen: unknown meal rejected", () -> s.planMeal(0, "SUPPER", "DHAL"));
        expectInvalid("kitchen: cooking for 0 people rejected", () -> s.shoppingList(0));
        try {
            s.planMeal(0, "LUNCH", "PIZZA");
            check("kitchen: unknown recipe throws NotFoundException", false);
        } catch (NotFoundException e) {
            check("kitchen: unknown recipe throws NotFoundException", true);
        }
        check("kitchen: 'I cooked this' is counted and shown in the activity feed", s.cooked("DHAL") == 1
                && s.getActivities().newest(0).getTitle().equals("Cooked Lentil dhal with spinach"));

        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again.load();
        check("voice: 'what should I cook today' opens the Healthy Kitchen",
                "/mind-motion/kitchen".equals(s.ask("what should I cook today", Lang.EN).getNavigate())
                        && "/mind-motion/kitchen".equals(s.ask("buka resipi", Lang.EN).getNavigate()));
        check("kitchen: meal plan reloaded from meal_plan.txt", again.getMealPlan().filledCount() == 2
                && "STEAMED_FISH".equals(again.getMealPlan().get(1, 1)));
    }

    private static void rehabAndGardenTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-mind-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();

        Pose straight = Pose.parse(kneePose(170, 0.9), 1);
        check("rehab: knee angle measured from body points",
                Math.abs(new SitToStand().measure(straight) - 170) < 0.5);
        check("rehab: hidden body gives no angle", Double.isNaN(new SitToStand().measure(Pose.parse(kneePose(170, 0.1), 1))));

        RepCounter c = s.startRehab("SIT_TO_STAND", 2, 160, 1, true);
        s.rehabFrame(kneePose(90, 0.9), 0);
        s.rehabFrame(kneePose(130, 0.9), 700);
        s.rehabFrame(kneePose(168, 0.9), 1500);
        s.rehabFrame(kneePose(95, 0.9), 2600);
        check("rehab: sit-stand-sit counts one rep", c.getReps() == 1 && c.getFastReps() == 0);
        s.rehabFrame(kneePose(140, 0.9), 3200);
        s.rehabFrame(kneePose(100, 0.9), 3800);
        check("rehab: turning back early is a partial rep, not counted", c.getReps() == 1 && c.getPartialReps() == 1);
        s.rehabFrame(kneePose(170, 0.9), 4000);
        s.rehabFrame(kneePose(90, 0.9), 4400);
        check("rehab: a rep under 1.2 s counts but gets a slow-down tip", c.getReps() == 2 && c.getFastReps() == 1);
        expectInvalid("rehab: broken body points rejected", () -> s.rehabFrame("1,2,3;oops", 5000));
        RehabSession saved = s.finishRehab();
        check("rehab: finished practice is saved", saved != null && saved.getReps() == 2 && "SIMULATED".equals(saved.getSource()));
        expectInvalid("rehab: target outside the safe range rejected", () -> s.startRehab("SIT_TO_STAND", 10, 100, 1, false));
        expectInvalid("rehab: unknown exercise rejected", () -> s.startRehab("JUMPING", 10, 150, 1, false));
        expectInvalid("rehab: 0 target reps rejected", () -> s.startRehab("ARM_RAISE", 0, 140, 1, false));
        check("rehab: knee lift counts toward a smaller angle", new MarchingKneeLift().atTarget(110, 125)
                && !new MarchingKneeLift().atTarget(150, 125));

        // ---- the 10 exercises: every one is complete in 4 languages with a safe default target
        boolean complete = careease.rehab.Exercises.size() == 10;
        for (int i = 0; i < careease.rehab.Exercises.size(); i++) {
            careease.rehab.Exercise e = careease.rehab.Exercises.get(i);
            for (int lang = 0; lang < 4; lang++) {
                complete &= !e.name(lang).isBlank() && !e.howTo(lang).isBlank() && !e.benefit(lang).isBlank();
            }
            complete &= e.defaultTarget() >= e.minTarget() && e.defaultTarget() <= e.maxTarget()
                    && careease.rehab.Exercises.byKey(e.key()) == e && e.position().matches("SEATED|STANDING|EITHER")
                    && e.view().matches("FRONT|SIDE");
        }
        check("rehab: 10 exercises, each with name, how-to and benefit in 4 languages and a safe target", complete);
        Pose legOut = Pose.parse(frontPose(20, 0), 1);
        check("rehab: side leg raise measures the leg moving out (90 + 20 degrees)",
                Math.abs(new careease.rehab.SideLegRaise().measure(legOut) - 110) < 0.5);
        check("rehab: side stretch measures the sideways lean",
                Math.abs(new careease.rehab.SideStretch().measure(Pose.parse(frontPose(0, 15), 1)) - 15) < 0.5);
        check("rehab: seated leg straighten flags standing up", new careease.rehab.SeatedKneeExtension()
                .checkForm(new careease.rehab.JointAngles(Pose.parse(kneePose(160, 0.9), 1))) == careease.rehab.FormCheck.STAY_SEATED);
        check("rehab: side leg raise flags tipping the body over", new careease.rehab.SideLegRaise()
                .checkForm(new careease.rehab.JointAngles(Pose.parse(frontPose(20, 25), 1))) == careease.rehab.FormCheck.STAND_TALL);
        RepCounter side = s.startRehab("SIDE_LEG_RAISE", 1, 112, 1, true);
        s.rehabFrame(frontPose(0, 0), 0);
        s.rehabFrame(frontPose(10, 0), 600);
        s.rehabFrame(frontPose(25, 0), 1300);
        s.rehabFrame(frontPose(0, 0), 2400);
        check("rehab: one side leg raise counted", side.getReps() == 1 && side.getFastReps() == 0);
        s.finishRehab();
        check("rehab: standing knee bend counts toward a smaller knee angle",
                new careease.rehab.HamstringCurl().atTarget(105, 110) && !new careease.rehab.HamstringCurl().atTarget(150, 110));

        // ---- MindGarden: starter garden, rewards, Rainy Thoughts, plants, memories
        GardenPlot plot = s.getPlot();
        check("garden: starter garden is level 2 with 3 plants and one bloom", Garden.level(plot) == 2 && plot.plantCount() == 3
                && plot.getBlooms() == 1 && "GROWING".equals(Plant.STAGE_KEYS[plot.findPlant(2).stage()]));
        int seeds = plot.getSeeds(), drops = plot.getDrops(), tokens = plot.getTokens();
        int baseEntries = s.getJournal().size();
        GardenEvent ev = s.gardenCheckIn("STRESSED", "Busy day", Lang.EN);
        check("garden: stressed check-in gives a seed, a gentle reply and support", plot.getSeeds() == seeds + 1 && ev.getSeeds() == 1
                && "STRESSED".equals(ev.getMoment()) && (ev.getLine().contains("overwhelming") || ev.getLine().contains("difficult day")));
        s.gardenCheckIn("CALM", "", Lang.EN);
        check("garden: second check-in today updates the first, no extra seed",
                s.getJournal().size() == baseEntries + 1 && plot.getSeeds() == seeds + 1
                && "CALM".equals(((CheckIn) s.getJournal().findOn("CHECKIN", java.time.LocalDate.now())).getEmotion()));
        expectInvalid("garden: unknown feeling rejected", () -> s.gardenCheckIn("ANGRY", "", Lang.EN));
        check("garden: Milo does not repeat the same line twice in a row",
                !Milo.say("SAD", Lang.EN).equals(Milo.say("SAD", Lang.EN)) && Milo.variants("WELCOME") == 3);
        for (int i = 0; i < 4; i++) {
            s.gardenBreathe(4, 4, 3, Lang.EN);
        }
        check("garden: first 3 breathing sessions give 2 drops each, the 4th still counts but gives none",
                plot.getDrops() == drops + 6 && s.getJournal().countOn("BREATHING", java.time.LocalDate.now()) == 4);
        expectInvalid("garden: 9-second breath in rejected", () -> s.gardenBreathe(9, 4, 3, Lang.EN));
        expectInvalid("garden: 0 breaths rejected", () -> s.gardenBreathe(4, 4, 0, Lang.EN));

        check("garden: 'I failed my examination. I'm useless.' is self-criticism",
                "SELF_CRITICISM".equals(ThoughtReflector.themeFor("I failed my examination. I'm useless.").key()));
        check("garden: 'I'm worried about my future.' is worry", "WORRY".equals(ThoughtReflector.themeFor("I'm worried about my future.").key()));
        check("garden: Chinese worry words recognised", "WORRY".equals(ThoughtReflector.themeFor("我很担心将来").key()));
        check("garden: self-harm words show support instead of reframing", ThoughtReflector.isCrisis("I want to end my life")
                && ThoughtReflector.isCrisis("saya nak bunuh diri") && !ThoughtReflector.isCrisis("I'm worried about my exam"));
        check("garden: reflection without AI key returns no AI text", s.reflectOnThought("I'm worried about my future.", Lang.EN) == null);
        expectInvalid("garden: empty thought rejected", () -> s.reflectOnThought("   ", Lang.EN));
        int clouds = s.getKeepsakes().countOf("CLOUD");
        s.finishThought("I'm worried about my future.", "KEEP", true, Lang.EN);
        check("garden: kept thought becomes a memory cloud and gives a flower token",
                s.getKeepsakes().countOf("CLOUD") == clouds + 1 && plot.getTokens() == tokens + 1);
        s.finishThought("A private worry", "DRIFT", false, Lang.EN);
        String lastLine = s.getJournal().get(s.getJournal().size() - 1).toLine();
        check("garden: a thought let drift away is not stored", s.getKeepsakes().countOf("CLOUD") == clouds + 1
                && !lastLine.contains("private worry") && plot.getTokens() == tokens + 2);
        expectInvalid("garden: unknown thought choice rejected", () -> s.finishThought("x", "BURN", false, Lang.EN));

        GardenEvent bloom = s.waterPlant(2, Lang.EN);
        check("garden: watering the growing tulip makes it bloom and Milo celebrates",
                bloom.getBloomedPlant() == 2 && "EXCITED".equals(Milo.look(bloom.getMoment())) && plot.getBlooms() == 2);
        expectInvalid("garden: a blooming plant cannot be watered again", () -> s.waterPlant(2, Lang.EN));
        s.unlockKind("SUNFLOWER", Lang.EN);
        check("garden: unlocking a sunflower costs a flower token", plot.isUnlocked("SUNFLOWER") && plot.getTokens() == tokens + 1);
        s.plantSeed("SUNFLOWER", Lang.EN);
        check("garden: planting uses a seed and takes the next free place", plot.plantCount() == 4 && plot.getSeeds() == seeds
                && plot.plant(3).getSlot() == 3 && plot.plant(3) instanceof Flower);
        while (plot.getSeeds() > 0) {
            s.plantSeed("DAISY", Lang.EN);
        }
        try {
            s.plantSeed("DAISY", Lang.EN);
            check("garden: no seeds left is refused", false);
        } catch (NotEnoughResourcesException e) {
            check("garden: no seeds left is refused (NotEnoughResourcesException)", e.getHttpStatus() == 409);
        }
        expectInvalid("garden: a locked rose cannot be planted", () -> s.plantSeed("ROSE", Lang.EN));
        Plant tree = Plant.create(99, PlantKind.byKey("BLOSSOM_TREE"), 0, 0, null);
        tree.water(java.time.LocalDate.now());
        check("garden: a tree needs 5 drops and grows slower than a flower (polymorphism)",
                tree instanceof Tree && tree.dropsToBloom() == 5 && tree.stage() == Plant.SPROUT && !tree.isBlooming());
        check("garden: growth comes only from activities - level 3 after 6 rewarded activities",
                Garden.level(plot) == 3 && GardenLevel.forGrowth(0) == 1 && GardenLevel.forGrowth(20) == 5);
        check("garden: 5 activities this week give a special decoration (once a week)",
                plot.decorationCount() == 1 && "LANTERN".equals(plot.decoration(0)));
        s.completeChallenge(Lang.EN);
        expectInvalid("garden: today's challenge only once", () -> s.completeChallenge(Lang.EN));
        check("garden: still one decoration this week", plot.decorationCount() == 1);

        int memories = s.getKeepsakes().size();
        s.addMemory("Today, I gave myself time to rest.", "LANTERN", Lang.EN);
        check("garden: memory saved as a glowing lantern", s.getKeepsakes().size() == memories + 1
                && "LANTERN".equals(s.getKeepsakes().get(memories).shape()));
        expectInvalid("garden: memory shape must be stone, flower or lantern", () -> s.addMemory("Hi", "CASTLE", Lang.EN));
        int memoryId = s.getKeepsakes().get(memories).getId();
        s.deleteKeepsake(memoryId);
        check("garden: memory can be deleted", s.getKeepsakes().findById(memoryId) == null);
        check("garden: old file lines are still read (mood 5 = happy, CALM breathing = 4 in, 6 out)",
                "HAPPY".equals(((CheckIn) WellbeingEntry.fromLine(TextFile.fields("CHECKIN|1|2026-12-02T22:19:37|2|5|"))).getEmotion())
                && WellbeingEntry.fromLine(TextFile.fields("BREATHING|2|2026-12-02T22:20:10|1|CALM|3")).toLine().endsWith("|4|6|3"));

        CareEaseSystem again2 = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again2.load();
        // the fresh demo profile seeds 2 practices, 3 garden entries and 1 visit before these tests
        check("demo data: seeded visit has 8 checked sentences",
                again2.getConsultations().size() == 1 && again2.getConsultations().newest(0).size() == 8);
        check("rehab: practices reloaded from rehab_sessions.txt (2 demo + sit-to-stand + side leg raise)", again2.getRehabLog().size() == 4);
        check("garden: entries reloaded from mindgarden.txt (polymorphic factory)", again2.getJournal().size() == s.getJournal().size()
                && again2.getJournal().countOf("THOUGHT") == 3 && again2.getJournal().countOf("CHALLENGE") == 1);
        check("garden: garden.txt reloads seeds, drops, tokens, plants and decorations",
                again2.getPlot().getDrops() == plot.getDrops() && again2.getPlot().getTokens() == plot.getTokens()
                && again2.getPlot().plantCount() == plot.plantCount() && again2.getPlot().getGrowth() == plot.getGrowth()
                && again2.getPlot().isUnlocked("SUNFLOWER") && again2.getPlot().decorationCount() == 1
                && again2.getPlot().findPlant(2).isBlooming());
        check("garden: keepsakes.txt reloads memories and clouds", again2.getKeepsakes().size() == s.getKeepsakes().size()
                && again2.getKeepsakes().countOf("CLOUD") == clouds + 1);
    }

    private static void careTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-care-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();
        check("care: 5 demo clinics and 1 demo caregiver seeded", s.getClinics().size() == 5 && s.getCaregivers().size() == 1);

        // voice: the WOW request in Mandarin starts the guided booking, answered in Mandarin
        AssistantReply zh = s.ask("我不舒服，我想看医生", Lang.EN);
        check("voice: Mandarin 'I feel unwell, I want to see a doctor' starts booking", "BOOK_VISIT".equals(zh.getIntent())
                && zh.getLanguage() == Lang.ZH && zh.getText().contains("预约医生"));
        check("voice: booking leaves Elderly Mode as it was", !s.getProfile().isElderlyMode());
        check("voice: 'book a visit for my elderly mother' is a booking, not Elderly Mode", "BOOK_VISIT".equals(s.ask("book a doctor for my elderly mother", Lang.EN).getIntent()));
        check("voice: 'make the text bigger' still turns on Elderly Mode", "ELDERLY_MODE".equals(s.ask("make the text bigger", Lang.EN).getIntent()) && s.getProfile().isElderlyMode());
        check("voice: 'turn off elderly mode' turns it off", "ELDERLY_MODE".equals(s.ask("turn off elderly mode", Lang.EN).getIntent()) && !s.getProfile().isElderlyMode());
        check("voice: Malay 'saya tak sihat' answered in Malay", s.ask("Saya tak sihat, nak jumpa doktor", Lang.EN).getLanguage() == Lang.MS);
        check("voice: 'book a hospital appointment' is a booking", "BOOK_VISIT".equals(s.ask("I want to book a hospital appointment", Lang.EN).getIntent()));
        check("voice: 'open my appointment information' still reads the next one", "APPOINTMENT".equals(s.ask("Open my appointment information", Lang.EN).getIntent()));
        check("lang: Tamil script detected", Lang.detect("மருத்துவரைப் பார்க்க வேண்டும்", Lang.EN) == Lang.TA);

        check("voice answer: '没有' is no, not yes", "NO".equals(careease.care.VoiceAnswer.parse("没有", false).getKind()));
        check("voice answer: '是的' is yes", "YES".equals(careease.care.VoiceAnswer.parse("是的", false).getKind()));
        check("voice answer: 'yang kedua' is choice 2", careease.care.VoiceAnswer.parse("yang kedua", true).getNumber() == 2);
        check("voice answer: '第三个' is choice 3", careease.care.VoiceAnswer.parse("第三个", true).getNumber() == 3);
        check("voice answer: 'number 4' is choice 4", careease.care.VoiceAnswer.parse("number 4", true).getNumber() == 4);

        Clinic[] found = new Clinic[10];
        double[] km = new double[10];
        int n = s.clinicsFor(CareEaseSystem.DEFAULT_LAT, CareEaseSystem.DEFAULT_LON, "zh", found, km);
        boolean langFirst = true;
        boolean seenOther = false;
        for (int i = 0; i < n; i++) {
            if (!found[i].speaks("zh")) {
                seenOther = true;
            } else if (seenOther) {
                langFirst = false;
            }
        }
        check("clinics: Mandarin-speaking clinics listed first", n == 5 && langFirst);
        expectInvalid("clinics: impossible location rejected", () -> s.clinicsFor(200, 0, "en", found, km));

        // a Monday at 08:00, three weeks ahead, so the demo appointment is never in the way
        java.time.LocalDate d = java.time.LocalDate.now().plusDays(21);
        while (d.getDayOfWeek() != java.time.DayOfWeek.MONDAY) {
            d = d.plusDays(1);
        }
        java.time.LocalDateTime now = d.atTime(8, 0);
        java.time.LocalDateTime[] slots = new java.time.LocalDateTime[200];
        int free = s.freeSlots(1, now, slots);
        check("slots: free half-hour slots offered", free > 10 && slots[0].isAfter(now.plusMinutes(59)));
        boolean noSunday = true;
        for (int i = 0; i < free; i++) {
            noSunday &= slots[i].getDayOfWeek() != java.time.DayOfWeek.SUNDAY;
        }
        check("slots: never on Sunday", noSunday);

        int alertsBefore = s.getAlerts().size();
        Appointment booked = s.bookAppointment(1, slots[0].toString(), "UNWELL", true, now);
        check("booking: appointment saved with the clinic", booked.getClinicId() == 1 && booked.getWhen().equals(slots[0]));
        check("booking: caregiver told (demo outbox)", s.getAlerts().size() == alertsBefore + 1
                && "APPOINTMENT".equals(s.getAlerts().newest(0).type()));
        check("booking: the booked slot is no longer free", s.freeSlots(1, now, slots) == free - 1);
        final java.time.LocalDateTime first = booked.getWhen();
        expectInvalid("booking: same time twice rejected", () -> s.bookAppointment(1, first.toString(), "UNWELL", false, now));
        expectInvalid("booking: another visit within an hour rejected",
                () -> s.bookAppointment(1, first.plusMinutes(30).toString(), "REFILL", false, now));
        expectInvalid("booking: time in the past rejected", () -> s.bookAppointment(1, "2020-01-06T09:00", "UNWELL", false, now));
        expectInvalid("booking: unknown reason rejected", () -> s.bookAppointment(1, first.plusDays(1).toString(), "PIZZA", false, now));
        try {
            s.bookAppointment(99, first.toString(), "UNWELL", false, now);
            check("booking: unknown clinic is NotFound", false);
        } catch (NotFoundException e) {
            check("booking: unknown clinic is NotFound", true);
        }

        expectInvalid("caregiver: empty name rejected", () -> s.addCaregiver(" ", "Son", "012-3456789"));
        expectInvalid("caregiver: letters in phone rejected", () -> s.addCaregiver("Ahmad", "Son", "012-ABC"));
        expectInvalid("caregiver: too-short phone rejected", () -> s.addCaregiver("Ahmad", "Son", "123"));
        s.addCaregiver("Ahmad", "Son", "+60 13-111 2222");
        s.addCaregiver("Priya", "Neighbour", "0121234567");
        s.addCaregiver("Lim", "Nephew", "0121234568");
        s.addCaregiver("Siti", "Niece", "0121234569");
        expectInvalid("caregiver: sixth person rejected (array of 5)", () -> s.addCaregiver("Extra", "", "0121234560"));

        int unseen = s.getAlerts().unseen();
        s.reportEmergency("Chest feels tight", now);
        check("help button: emergency alert to every caregiver", "EMERGENCY".equals(s.getAlerts().newest(0).type())
                && s.getAlerts().unseen() == unseen + 1 && s.getAlerts().newest(0).message("Mak Cik", Lang.EN).contains("Mak Cik"));
        s.markAlertSeen(s.getAlerts().newest(0).getId());
        check("caregiver: alert marked as seen", s.getAlerts().unseen() == unseen);

        s.addMedication("Testmedicine", "1 tablet", "", new String[]{"06:00"}, new String[]{""}, 1, "MANUAL");
        java.time.LocalDateTime late = java.time.LocalDate.now().atTime(23, 30);
        int made = s.checkMissedDoses(late);
        check("missed dose: untaken dose an hour late alerts family", made >= 1);
        check("missed dose: alerted only once per day", s.checkMissedDoses(late) == 0);

        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again.load();
        check("care: caregivers reloaded from caregivers.txt", again.getCaregivers().size() == 5);
        check("care: alerts reloaded from caregiver_alerts.txt (polymorphic factory)",
                again.getAlerts().size() == s.getAlerts().size() && again.getAlerts().unseen() == s.getAlerts().unseen());
        boolean clinicKept = false;
        for (int i = 0; i < again.getAppointments().size(); i++) {
            clinicKept |= again.getAppointments().get(i).getClinicId() == 1;
        }
        check("care: booked clinic id reloaded from appointments.txt", clinicKept);
    }

    private static void emergencyAndTwinTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-sos-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();

        // ---- Emergency Mode
        check("emergency: demo card prefers Mandarin", s.getEmergencyCard().getPreferredLanguage() == Lang.ZH);
        s.setSymptoms("CHEST_PAIN,DIZZY", java.time.LocalDateTime.now());
        careease.model.Medication[] meds = new careease.model.Medication[50];
        int n = s.medicinesForCard(meds);
        String en = s.getEmergencyCard().spokenMessage(Lang.EN, "Mdm. Lim", s.emergencyContact(), meds, n);
        check("emergency: English message says the language, symptoms, medicines and contact",
                en.contains("I speak Mandarin Chinese") && en.contains("Chest pain, Dizzy or faint") && en.contains("Metformin")
                        && en.contains("+60 12-000 0000"));
        String zh = s.getEmergencyCard().spokenMessage(Lang.ZH, "Mdm. Lim", s.emergencyContact(), meds, n);
        check("emergency: Chinese message lists symptoms in Chinese", zh.contains("胸口痛、头晕或快晕倒"));
        expectInvalid("emergency: unknown symptom rejected", () -> s.setSymptoms("HEADACHE_X", java.time.LocalDateTime.now()));
        expectInvalid("emergency: unknown blood type rejected",
                () -> s.saveEmergencyCard("zh", "SIMPLE_SPOKEN", "", "", "Z+", "", true));
        expectInvalid("emergency: unknown communication rejected",
                () -> s.saveEmergencyCard("zh", "TELEPATHY", "", "", "", "", true));
        expectInvalid("emergency: text over 200 characters rejected",
                () -> s.saveEmergencyCard("zh", "SIMPLE_SPOKEN", "x".repeat(201), "", "", "", true));
        s.saveEmergencyCard("ms", "HARD_OF_HEARING", "Asthma | mild", "Peanuts", "o+", "Lives alone", false);
        String ms = s.getEmergencyCard().spokenMessage(Lang.EN, "Mdm. Lim", s.emergencyContact(), meds, n);
        check("emergency: medicines left out when not shared", !ms.contains("Metformin") && ms.contains("I speak Malay")
                && ms.contains("hard of hearing"));
        int before = s.getAlerts().size();
        s.alertFamilyFromEmergencyMode(java.time.LocalDateTime.now());
        check("emergency: family alert carries the tapped symptoms",
                s.getAlerts().size() == before + 1 && s.getAlerts().newest(0).message("Mdm. Lim", Lang.EN).contains("Chest pain"));
        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again.load();
        check("emergency: card reloaded from emergency_card.txt", again.getEmergencyCard().getPreferredLanguage() == Lang.MS
                && again.getEmergencyCard().getConditions().equals("Asthma   mild") && again.getEmergencyCard().hasSymptom(0)
                && again.getEmergencyCard().getCommunication() == 3);
        check("voice: '救命' opens Emergency Mode", "EMERGENCY".equals(s.ask("救命", Lang.EN).getIntent()));
        check("voice: 'help me' opens Emergency Mode", "EMERGENCY".equals(s.ask("Help me please", Lang.EN).getIntent()));
        check("voice: 'what can you do' is still the help list", "HELP".equals(s.ask("What can you do?", Lang.EN).getIntent()));
        AssistantReply pk = s.ask("what is painkiller", Lang.EN);
        check("voice: 'what is painkiller' explains it and opens that word", "EXPLAIN_TERM".equals(pk.getIntent())
                && "/terms?q=Painkiller".equals(pk.getNavigate()) && pk.getText().contains("pain"));
        AssistantReply demam = s.ask("apa itu demam", Lang.EN);
        check("voice: 'apa itu demam' explains fever in Malay", "EXPLAIN_TERM".equals(demam.getIntent()) && demam.getLanguage() == Lang.MS);
        check("voice: 'i m not felling well' (typos) starts a doctor booking", "BOOK_VISIT".equals(s.ask("i m not felling well", Lang.EN).getIntent()));
        check("voice: 'take me to my family' opens the family page", "/medibridge/family".equals(s.ask("take me to my family", Lang.EN).getNavigate()));
        check("voice: 'open my lab report' opens the report explainer", "/medibridge/report".equals(s.ask("open my lab report", Lang.EN).getNavigate()));
        check("voice: 'explain my prescription' is still about the person's own prescription",
                "EXPLAIN_PRESCRIPTION".equals(s.ask("explain my prescription", Lang.EN).getIntent()));

        // ---- Digital twin: every joint angle and the squat's movement criteria
        Pose squat = Pose.parse(sidePose(95, 105, 95), 640 / 480.0);
        JointAngles ja = new JointAngles(squat);
        check("twin: knee and hip angles measured (95 / 105)", Math.abs(ja.knee() - 95) < 1 && Math.abs(ja.hip() - 105) < 1);
        check("twin: trunk lean measured", ja.trunkLean > 10 && ja.trunkLean < 60);
        ChairSquat cs = new ChairSquat();
        check("twin: good squat passes", cs.checkForm(ja) == FormCheck.GOOD);
        check("twin: too deep flagged", cs.checkForm(new JointAngles(Pose.parse(sidePose(72, 90, 72), 640 / 480.0))) == FormCheck.TOO_DEEP);
        check("twin: leaning forward flagged", cs.checkForm(new JointAngles(Pose.parse(sidePose(100, 50, 100), 640 / 480.0))) == FormCheck.LEAN_FORWARD);
        check("twin: uneven knees flagged", cs.checkForm(new JointAngles(Pose.parse(sidePose(100, 100, 140), 640 / 480.0))) == FormCheck.KNEES_UNEVEN);
        check("twin: squat target posture follows the chosen angle", cs.referenceTarget(100)[0] == 100 && cs.referenceTarget(100)[1] == 95);

        s.startRehab("SQUAT", 2, 110, 640 / 480.0, true);
        long t = 0;
        double[] path = {160, 140, 105, 140, 165, 140, 100, 140, 165};
        for (int i = 0; i < path.length; i++) {
            t += 900;
            s.rehabFrame(sidePose(path[i], path[i] - 5, path[i]), t);
        }
        RepCounter rc = s.getActiveRehab();
        check("twin: squat reps counted toward a smaller knee angle", rc.getReps() == 2);
        check("twin: good form share measured", rc.goodFormPercent() == 100);
        s.rehabFrame(sidePose(140, 45, 140), t + 900);
        check("twin: a leaning frame lowers the good form share", rc.goodFormPercent() < 100);
        RehabSession saved = s.finishRehab();
        CareEaseSystem again2 = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again2.load();
        check("twin: good form share saved in rehab_sessions.txt", saved.getGoodFormPercent() > 0
                && again2.getRehabLog().newest(0).getGoodFormPercent() == saved.getGoodFormPercent());
    }

    /** A side-on body (both sides the same, or a different right knee) with these knee and hip angles. */
    private static String sidePose(double knee, double hip, double rightKnee) {
        double[][] left = chain(knee, hip);
        double[][] right = chain(rightKnee, hip);
        double[][] order = {left[3], right[3], left[4], right[4], left[2], right[2], left[1], right[1], left[0], right[0]};
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < order.length; i++) {
            if (i > 0) {
                sb.append(';');
            }
            sb.append(order[i][0] / 640).append(',').append(order[i][1] / 480).append(",0.95");
        }
        return sb.toString();
    }

    /** ankle, knee, hip, shoulder, elbow in pixels (640x480), facing right. */
    private static double[][] chain(double knee, double hip) {
        double ts = (180 - knee) * 0.4;
        double tt = ts - (180 - knee);
        double tk = tt + (180 - hip);
        double[] ankle = {380, 465};
        double[] k = step(ankle, ts, 110);
        double[] h = step(k, tt, 110);
        double[] sh = step(h, tk, 150);
        double[] el = step(sh, tk + 180 - 60, 75);
        return new double[][] {ankle, k, h, sh, el};
    }

    private static double[] step(double[] from, double thetaDeg, double length) {
        double r = Math.toRadians(thetaDeg);
        return new double[] {from[0] + length * Math.sin(r), from[1] - length * Math.cos(r)};
    }

    private static void reportTests() throws Exception {
        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-lab-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        s.load();
        LabReport r = s.explainReport(DemoData.SAMPLE_LAB_REPORT, LabReport.SAMPLE, Lang.EN);
        check("report: sample has 11 results (patient/date/comment lines left out)", r.getCount() == 11);
        check("report: 4 results outside the report's own ranges", r.getOutsideCount() == 4);
        LabResult hb = r.get(0);
        check("report: haemoglobin below its range, explained in plain words", "HB".equals(hb.getTest().getKey())
                && "BELOW".equals(hb.status()) && hb.getTest().meaning(Lang.EN).contains("carries oxygen"));
        check("report: haemoglobin explained in Chinese", hb.getTest().meaning(Lang.ZH).contains("红细胞"));
        check("report: question for the doctor quotes value and range",
                LabReport.questionFor(hb, Lang.EN).equals("My Haemoglobin was 10.5 g/dL, below the report's range (12–15). What could this mean for me?"));
        LabResult a1c = r.get(4);
        check("report: HbA1c is not mistaken for haemoglobin", "HBA1C".equals(a1c.getTest().getKey()) && a1c.getValue() == 7.4);
        check("report: total cholesterol above '< 5.2' even without an H mark", "CHOL".equals(r.get(5).getTest().getKey())
                && "ABOVE".equals(r.get(5).status()));
        check("report: LDL within an upper limit, HDL within a lower limit", "WITHIN".equals(r.get(6).status())
                && "LDL".equals(r.get(6).getTest().getKey()) && "WITHIN".equals(r.get(7).status()) && "HDL".equals(r.get(7).getTest().getKey()));
        check("report: units with numbers in them are read", "x10^9/L".equals(r.get(1).getUnit()) && "mL/min/1.73m2".equals(r.get(9).getUnit())
                && "WITHIN".equals(r.get(9).status()));
        check("report: within-range result gets no worried question", LabReport.questionFor(r.get(1), Lang.EN) == null);

        LabReportParser lp = new LabReportParser();
        LabReportParser.Result x = lp.parse(String.join("\n", "Vitamin D 18 ng/mL L", "Urea 5.0 mmol/L",
                "Ferritin: 20 ug/L (15-150)", "Date: 28/11/2026", "Notes 3 pages"));
        check("report: H/L mark used when no range is printed", x.count == 3 && "BELOW".equals(x.items[0].status())
                && x.items[0].getRange() == null && LabReport.questionFor(x.items[0], Lang.EN).contains("marked by the lab"));
        check("report: known test without range is NO_RANGE", "NO_RANGE".equals(x.items[1].status())
                && LabReport.questionFor(x.items[1], Lang.EN).startsWith("What range"));
        check("report: unknown test with a range is still compared", x.items[2].getTest() == null && "WITHIN".equals(x.items[2].status())
                && "Ferritin".equals(x.items[2].getNameAsWritten()));
        expectInvalid("report: empty text rejected", () -> s.explainReport("  ", LabReport.TEXT, Lang.EN));
        try {
            s.explainReport("Dear patient, please come back next week.", LabReport.TEXT, Lang.EN);
            check("report: text without results throws UnreadableReportException", false);
        } catch (UnreadableReportException e) {
            check("report: text without results throws UnreadableReportException", true);
        }
        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt");
        again.load();
        check("report: reloaded from lab_reports.txt and read again", again.getLabReports().size() == 1
                && again.getLabReports().newest(0).getOutsideCount() == 4);
    }

    /** Brain games: every question has its right answer among the choices, answers are checked, scores saved. */
    private static void brainTests() throws Exception {
        Dice dice = new Dice(42);
        boolean allValid = true;
        for (int g = 0; g < BrainGames.size(); g++) {
            BrainGame game = BrainGames.get(g);
            for (int level = 1; level <= 3; level++) {
                for (int n = 0; n < 200; n++) {
                    BrainRound r = game.makeRound(level, dice);
                    String[] c = r.getChoices();
                    boolean distinct = true;
                    for (int i = 0; i < c.length; i++) {
                        for (int k = i + 1; k < c.length; k++) {
                            distinct &= !c[i].equals(c[k]);
                        }
                    }
                    allValid &= distinct && r.getAnswer() >= 0 && r.getAnswer() < c.length;
                    if (r.getKind().equals("COUNT")) {
                        int count = 0;
                        for (String pic : r.getPictures()) {
                            count += pic.equals(r.getTarget()) ? 1 : 0;
                        }
                        allValid &= c[r.getAnswer()].equals(String.valueOf(count));
                    } else if (r.getKind().equals("REMEMBER")) {
                        int seen = 0;
                        for (String ch : c) {
                            seen += Pictures.contains(r.getPictures(), ch) ? 1 : 0;
                        }
                        allValid &= seen == 1 && Pictures.contains(r.getPictures(), c[r.getAnswer()]);
                    } else if (r.getKind().equals("NEXT")) {
                        String[] row = r.getPictures();
                        allValid &= row.length >= 4 && Pictures.contains(c, c[r.getAnswer()]);
                    } else if (r.getKind().equals("ODD")) {
                        // the right answer is the only picture whose group differs from all others
                        int odd = 0;
                        for (int i = 0; i < c.length; i++) {
                            int same = 0;
                            for (String[] grp : Pictures.GROUPS) {
                                if (Pictures.contains(grp, c[i])) {
                                    for (String other : c) {
                                        same += Pictures.contains(grp, other) ? 1 : 0;
                                    }
                                }
                            }
                            if (same == 1) {
                                odd++;
                                allValid &= i == r.getAnswer();
                            }
                        }
                        allValid &= odd == 1;
                    }
                }
            }
        }
        boolean noPig = true;
        for (String[] grp : Pictures.GROUPS) {
            for (String pic : grp) {
                noPig &= !pic.equals("\uD83D\uDC37") && !pic.equals("\uD83D\uDC16") && !pic.equals("\uD83D\uDC3D") && !pic.equals("\uD83D\uDC17");
            }
        }
        check("brain games: no pig pictures", noPig);
        check("brain games: 2400 questions all fair (right answer present, choices different)", allValid);
        check("brain games: harder levels show more pictures",
                new OddOneOut().makeRound(3, dice).getChoices().length > new OddOneOut().makeRound(1, dice).getChoices().length
                        && new RememberPictures().makeRound(3, dice).getPictures().length > new RememberPictures().makeRound(1, dice).getPictures().length);

        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-brain-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        s.load();
        check("brain: a new game starts easy", s.getBrainLog().suggestedLevel("ODD") == 1);
        try {
            s.startBrain("CHESS", 0, dice);
            check("brain: unknown game is rejected", false);
        } catch (NotFoundException e) {
            check("brain: unknown game is rejected", true);
        }
        try {
            s.answerBrain(0);
            check("brain: answering with no game running is rejected", false);
        } catch (NotFoundException e) {
            check("brain: answering with no game running is rejected", true);
        }
        BrainSession b = s.startBrain("ODD", 0, dice);
        expectInvalid("brain: a choice that is not on screen is rejected", () -> s.answerBrain(99));
        BrainScore score = null;
        for (int i = 0; i < b.getTotal(); i++) {
            score = s.answerBrain(b.currentRound().getAnswer()); // always right
        }
        check("brain: five right answers give 5/5 and 3 stars", score != null && score.getCorrect() == 5 && score.stars() == 3);
        check("brain: all right moves up a level", s.getBrainLog().suggestedLevel("ODD") == 2);
        BrainSession wrong = s.startBrain("ODD", 0, dice);
        check("brain: next game starts at the suggested level", wrong.getLevel() == 2);
        for (int i = 0; i < wrong.getTotal(); i++) {
            s.answerBrain((wrong.currentRound().getAnswer() + 1) % wrong.currentRound().getChoices().length); // always wrong
        }
        check("brain: all wrong moves back down a level", s.getBrainLog().suggestedLevel("ODD") == 1);
        check("brain: played today counts and streak is 1",
                s.getBrainLog().countOn(java.time.LocalDate.now()) == 2 && s.getBrainLog().streak(java.time.LocalDate.now()) == 1);
        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        again.load();
        check("brain: scores are saved and read back from brain_games.txt",
                again.getBrainLog().size() == 2 && again.getBrainLog().bestStars("ODD") == 3);
    }

    private static void mealTests() throws Exception {
        careease.food.MealCheck good = careease.food.MealCheck.parse("BROWN_RICE, FISH, VEGETABLES, LEAFY_GREENS, FRUIT, WATER");
        check("meal: half-veg plate with fish, brown rice, fruit and water gets 5 stars", good.stars() == 5);
        check("meal: a great plate gets no tips", good.notes(false).length == 0 && good.notes(true).length >= 3);
        careease.food.MealCheck poor = careease.food.MealCheck.parse("FRIED_RICE,FRIED_CHICKEN,SOFT_DRINK,CRACKERS");
        check("meal: fried rice, fried chicken and a soft drink gets 1 star", poor.stars() == 1);
        careease.food.MealNote[] tips = poor.notes(false);
        check("meal: at most 3 tips, and adding vegetables comes first",
                tips.length == 3 && tips[0].key().equals("ADD_VEG"));
        int[] pc = careease.food.MealCheck.parse("RICE,CHICKEN,VEGETABLES,FRUIT").platePercents();
        check("meal: plate shares add up to 100", pc[0] + pc[1] + pc[2] == 100 && pc[2] == 50);
        check("meal: unknown words and repeats are dropped",
                careease.food.MealCheck.parse("rice? RICE, PIZZA, RICE, EGG").size() == 2);
        expectInvalid("meal: no foods is rejected", () -> careease.food.MealCheck.parse("NONE"));
        boolean named = true;
        for (int i = 0; i < careease.food.MealFoods.size(); i++) {
            careease.food.MealFood f = careease.food.MealFoods.get(i);
            for (int l = 0; l < 4; l++) {
                named &= f.name(l) != null && !f.name(l).isBlank();
            }
        }
        check("meal: every food has a name in all 4 languages", named);
        check("recipe steps: the first action word picks the picture, in any language",
                careease.food.StepReader.picture("Wash the rice and boil it").equals("💧")
                        && careease.food.StepReader.picture("Kukus 8 hingga 10 minit").equals("♨️")
                        && careease.food.StepReader.picture("Enjoy").equals("🍽️"));
        check("recipe steps: timer minutes are read from the step (0 when there is none)",
                careease.food.StepReader.minutes("Simmer for 30 minutes") == 30
                        && careease.food.StepReader.minutes("Kukus 8 hingga 10 minit") == 10
                        && careease.food.StepReader.minutes("Top with spring onion") == 0);
        check("recipe pictures: every ingredient key has a picture",
                careease.food.FoodPictures.matched() && careease.food.FoodPictures.of("FISH").equals("🐟"));
        careease.food.MealCheck heavy = careease.food.MealCheck.parse("FRIED_NOODLES,FRIED_CHICKEN,SOFT_DRINK");
        careease.food.MealMeasure salt = careease.food.MealMeasures.byKey("SALT");
        careease.food.MealMeasure sugar = careease.food.MealMeasures.byKey("SUGAR");
        careease.food.MealMeasure oil = careease.food.MealMeasures.byKey("OIL");
        check("meal health: fried noodles, fried chicken and a soft drink is salty, sweet and oily",
                salt.value(heavy) == 109 && salt.level(heavy).equals("HIGH") && salt.bar(heavy) == 100
                        && sugar.value(heavy) == 10 && sugar.level(heavy).equals("HIGH")
                        && oil.value(heavy) == 2 && oil.level(heavy).equals("HIGH"));
        careease.food.MealCheck light = careease.food.MealCheck.parse("BROWN_RICE,FISH,LEAFY_GREENS,FRUIT,WATER");
        boolean allGood = true;
        for (int i = 0; i < careease.food.MealMeasures.size(); i++) {
            allGood &= careease.food.MealMeasures.get(i).level(light).equals("GOOD");
        }
        check("meal health: brown rice, fish, greens, fruit and water is good on all 6 measures", allGood);
        check("meal health: water alone has no energy and is LOW", careease.food.MealMeasures.byKey("ENERGY")
                .level(careease.food.MealCheck.parse("WATER")).equals("LOW"));
        boolean portions = true;
        for (int i = 0; i < careease.food.MealFoods.size(); i++) {
            careease.food.MealFood f = careease.food.MealFoods.get(i);
            portions &= f.amount(careease.food.MealFood.KCAL) >= 0 && f.amount(careease.food.MealFood.SODIUM) >= 0
                    && (!f.isSugary() || f.amount(careease.food.MealFood.SUGAR) > 0);
        }
        check("meal health: every food has portion numbers and sweet foods have sugar", portions);

        File dir = new File(System.getProperty("java.io.tmpdir"), "careease-meal-" + System.nanoTime());
        dir.mkdirs();
        CareEaseSystem s = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        s.load();
        try {
            s.identifyMeal("data:image/png;base64,iVBORw0KGgo=");
            check("meal: photo check without AI says so", false);
        } catch (CareEaseException e) {
            check("meal: photo check without AI says so", true);
        }
        s.checkMeal("RICE,CHICKEN,VEGETABLES");
        s.checkMeal("FRIED_NOODLES,SWEET_DRINK");
        CareEaseSystem again = new CareEaseSystem(dir.getPath(), dir.getPath() + "/no-config.txt", false);
        again.load();
        check("meal: checks are saved to meal_checks.txt, newest first",
                again.getMealChecks().size() == 2 && again.getMealChecks().newest(0).getKeys().contains("FRIED_NOODLES"));
        again.deleteMealCheck(again.getMealChecks().newest(0).getId());
        check("meal: a check can be deleted", again.getMealChecks().size() == 1);
        try {
            again.deleteMealCheck(999);
            check("meal: deleting a missing check is rejected", false);
        } catch (NotFoundException e) {
            check("meal: deleting a missing check is rejected", true);
        }
    }

    private interface Action {
        void run() throws CareEaseException;
    }

    private static void expectInvalid(String name, Action action) {
        try {
            action.run();
            check(name, false);
        } catch (InvalidInputException e) {
            check(name, true);
        } catch (CareEaseException e) {
            check(name + " (wrong exception " + e.getType() + ")", false);
        }
    }

    private static void check(String name, boolean ok) {
        if (ok) {
            passed++;
            System.out.println("  PASS  " + name);
        } else {
            failed++;
            System.out.println("  FAIL  " + name);
        }
    }
}
