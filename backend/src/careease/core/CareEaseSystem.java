package careease.core;

import careease.ai.AiService;
import careease.assistant.AssistantReply;
import careease.assistant.VoiceAssistant;
import careease.exception.AIServiceException;
import careease.exception.CareEaseException;
import careease.exception.DataFileException;
import careease.exception.InvalidInputException;
import careease.exception.NotFoundException;
import careease.model.Activity;
import careease.model.Appointment;
import careease.model.Lang;
import careease.model.Medication;
import careease.model.Profile;
import careease.model.Reminder;
import careease.rx.Prescription;
import careease.rx.PrescriptionItem;
import careease.rx.PrescriptionParser;
import careease.store.ActivityLog;
import careease.store.AppointmentBook;
import careease.store.ConsultationBook;
import careease.store.AlertLog;
import careease.store.CaregiverBook;
import careease.store.ClinicDirectory;
import careease.store.EmergencyCardFile;
import careease.store.LabReportArchive;
import careease.report.LabReport;
import careease.report.LabReportParser;
import careease.report.LabResult;
import careease.exception.UnreadableReportException;
import careease.care.EmergencyCard;
import careease.care.Symptom;
import careease.care.AppointmentAlert;
import careease.care.Caregiver;
import careease.care.CaregiverAlert;
import careease.care.Clinic;
import careease.care.EmergencyAlert;
import careease.care.MissedDoseAlert;
import careease.care.SlotPlanner;
import careease.care.VisitReason;
import careease.store.GardenJournal;
import careease.store.GardenPlot;
import careease.store.KeepsakeBox;
import careease.garden.*;
import careease.exception.NotEnoughResourcesException;
import careease.store.RehabLog;
import careease.store.BrainLog;
import careease.brain.BrainGame;
import careease.brain.BrainGames;
import careease.brain.BrainScore;
import careease.brain.BrainSession;
import careease.brain.Dice;
import careease.store.MealPlan;
import careease.store.MealCheckLog;
import careease.food.MealCheck;
import careease.food.MealFoods;
import careease.food.SavedMeal;
import careease.exception.NoFoodFoundException;
import careease.food.MealPlanner;
import careease.food.MealSlots;
import careease.food.Recipe;
import careease.food.RecipeBook;
import careease.food.ShoppingList;
import careease.rehab.Exercise;
import careease.rehab.Exercises;
import careease.rehab.Pose;
import careease.rehab.JointAngles;
import careease.rehab.RehabSession;
import careease.rehab.RepCounter;
import careease.store.MedicationBook;
import careease.store.PrescriptionArchive;
import careease.translate.Consultation;
import careease.translate.Glossary;
import careease.translate.MedicalTerm;
import careease.translate.Phrase;
import careease.translate.TermLookup;
import careease.translate.TranslationService;
import careease.translate.Utterance;
import careease.translate.summary.ConsultationSummarizer;
import careease.util.TextFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;

/**
 * All CareEase business rules live here (and in the classes it uses). The web server only turns HTTP
 * requests into calls on this class. Every change is saved to the text files straight away.
 */
public class CareEaseSystem {
    public static final int REHAB_WEEKLY_GOAL = 5;
    public static final int WELLBEING_WEEKLY_GOAL = 7;
    private static final int MAX_IMAGE_BYTES = 8 * 1024 * 1024;

    private final String dataFolder;
    /** true: the fictional demo profile (Mdm. Lim) for presentations. false: a real user starting with empty files. */
    private final boolean demo;
    private final Profile profile = new Profile();
    private final MedicationBook medications;
    private final ActivityLog activities;
    private final AppointmentBook appointments;
    private final PrescriptionParser parser = new PrescriptionParser();
    private final PrescriptionArchive prescriptions;
    private final VoiceAssistant assistant = new VoiceAssistant();
    private final AiService ai;
    private final ConsultationBook consultations;
    private final TranslationService translator;
    private final ConsultationSummarizer summarizer = new ConsultationSummarizer();
    private final RehabLog rehabLog;
    private final BrainLog brainLog;
    // the brain game being played (kept in memory until its last question is answered)
    private BrainSession activeBrain;
    private final MealPlan mealPlan;
    private final MealCheckLog mealChecks;
    private final GardenJournal journal;
    private final GardenPlot plot;
    private final KeepsakeBox keepsakes;
    private final ClinicDirectory clinics;
    private final CaregiverBook caregivers;
    private final AlertLog alerts;
    private final EmergencyCardFile emergencyCard;
    private final LabReportParser labParser = new LabReportParser();
    /** Shared parser for the public "Try it live" preview, which runs before anyone signs in. */
    private static final LabReportParser PREVIEW_PARSER = new LabReportParser();
    private final LabReportArchive labReports;
    // the RehabVision practice in progress (only one at a time; kept in memory until it is finished)
    private RepCounter activeRehab;
    private LocalDateTime activeRehabStart;
    private String activeRehabSource;
    private double activeRehabAspect;

    /** Demo data folder (used by the self-tests and by {@code --demo}). */
    public CareEaseSystem(String dataFolder, String configPath) {
        this(dataFolder, configPath, true);
    }

    public CareEaseSystem(String dataFolder, String configPath, boolean demo) {
        this.dataFolder = dataFolder;
        this.demo = demo;
        medications = new MedicationBook(dataFolder);
        activities = new ActivityLog(dataFolder);
        appointments = new AppointmentBook(dataFolder);
        prescriptions = new PrescriptionArchive(dataFolder, parser);
        ai = new AiService(configPath, dataFolder + "/ai_log.txt");
        consultations = new ConsultationBook(dataFolder);
        translator = new TranslationService(ai);
        rehabLog = new RehabLog(dataFolder);
        brainLog = new BrainLog(dataFolder);
        mealPlan = new MealPlan(dataFolder);
        mealChecks = new MealCheckLog(dataFolder);
        journal = new GardenJournal(dataFolder);
        plot = new GardenPlot(dataFolder);
        keepsakes = new KeepsakeBox(dataFolder);
        clinics = new ClinicDirectory(dataFolder);
        caregivers = new CaregiverBook(dataFolder);
        alerts = new AlertLog(dataFolder);
        emergencyCard = new EmergencyCardFile(dataFolder);
        labReports = new LabReportArchive(dataFolder, labParser);
    }

    // ================================================================ loading and saving

    /**
     * Loads every text file. On the very first start (no profile.txt) demo mode creates the fictional demo profile;
     * real mode creates empty files and a profile without a name, so the app asks the person to set up first.
     */
    public void load() throws DataFileException {
        String profilePath = dataFolder + "/profile.txt";
        if (!new java.io.File(profilePath).exists()) {
            loadCareData(); // first, so the demo seed's saveAll writes the clinics and caregiver too
            loadGardenData();
            if (demo) {
                DemoData.seed(this);
            } else {
                profile.setDisplayName("");
                saveAll();
            }
            return;
        }
        String[] lines = TextFile.readLines(profilePath);
        for (int i = 0; i < lines.length; i++) {
            profile.readLine(lines[i]);
        }
        ai.setAllowed(profile.isAiAllowed());
        medications.load();
        activities.load();
        appointments.load();
        prescriptions.load();
        consultations.load();
        rehabLog.load();
        brainLog.load();
        mealPlan.load();
        mealChecks.load();
        journal.load();
        loadCareData();
        loadGardenData();
    }

    /** Clinics, caregivers and alerts. Older data folders get the demo clinic list and one demo caregiver. */
    private void loadCareData() throws DataFileException {
        if (clinics.exists()) {
            clinics.load();
        } else {
            clinics.seedDefaults();
            clinics.save();
        }
        if (caregivers.exists()) {
            caregivers.load();
        } else if (!demo) {
            caregivers.save();
        } else {
            caregivers.add("Mei Ling (demo)", "Daughter", "+60 12-000 0000");
            caregivers.save();
        }
        alerts.load();
        labReports.load();
        if (emergencyCard.exists()) {
            emergencyCard.load();
        } else if (!demo) {
            emergencyCard.save();
        } else {
            // fictional demo card for the demo profile: Mandarin speaker who prefers simple spoken instructions
            emergencyCard.getCard().update(Lang.ZH, 0, "Type 2 diabetes, high blood pressure (demo)", "Penicillin (demo)", "", "", true);
            emergencyCard.save();
        }
    }

    void saveProfile() throws DataFileException {
        String[] lines = profile.toLines();
        TextFile.writeLines(dataFolder + "/profile.txt", "# CareEase profile and accessibility preferences (key=value)", lines, lines.length);
    }

    void saveAll() throws DataFileException {
        saveProfile();
        medications.save();
        activities.save();
        appointments.save();
        prescriptions.save();
        consultations.save();
        rehabLog.save();
        brainLog.save();
        mealPlan.save();
        mealChecks.save();
        journal.save();
        plot.save();
        keepsakes.save();
        clinics.save();
        caregivers.save();
        alerts.save();
        emergencyCard.save();
        labReports.save();
    }

    /** Shows the older person what a family carer changed for them (on their activity feed). */
    public void recordFamilyChange(String carerName, String what) throws DataFileException {
        record(Activity.CARE, carerName + " (family) " + what);
    }

    private void record(String type, String title) throws DataFileException {
        activities.add(type, title, LocalDateTime.now().withNano(0));
        activities.save();
    }

    // ================================================================ profile and accessibility

    public Profile getProfile() {
        return profile;
    }

    public boolean isDemo() {
        return demo;
    }

    /** A real user who has not told us their name yet sees the welcome set-up first. */
    public boolean needsSetup() {
        return !demo && (profile.getDisplayName().isEmpty() || profile.getConsentedOn().isEmpty());
    }

    /** The person read the plain-language privacy note and agreed; saved with today's date. */
    public void giveConsent() throws DataFileException {
        if (profile.getConsentedOn().isEmpty()) {
            profile.setConsentedOn(LocalDate.now().toString());
            saveProfile();
            record(Activity.ACCESSIBILITY, "Agreed to the CareEase privacy note");
        }
    }

    /** Dark mode and the AI privacy switch. Turning AI off takes effect immediately for every feature. */
    public void updateLookAndPrivacy(boolean dark, boolean aiAllowed) throws DataFileException {
        boolean aiChanged = aiAllowed != profile.isAiAllowed();
        profile.setDarkMode(dark);
        profile.setAiAllowed(aiAllowed);
        ai.setAllowed(aiAllowed);
        saveProfile();
        if (aiChanged) {
            record(Activity.ACCESSIBILITY, aiAllowed ? "Allowed AI help" : "Turned AI help off (privacy)");
        }
    }

    /** "How urgent is it?" by fixed safety rules; the check is noted in the activity feed. */
    public careease.care.Triage.Result triage(String[] symptoms, int days, boolean worse, int lang) throws CareEaseException {
        careease.care.Triage.Result r = careease.care.Triage.assess(symptoms, days, worse, lang);
        record(Activity.CARE, "Checked how urgent it is: " + r.getLevel().title(Lang.EN));
        return r;
    }

    public void updatePreferences(boolean elderly, boolean contrast, boolean voice, boolean motion, String language)
            throws CareEaseException {
        Lang.require(language);
        boolean elderlyChanged = elderly != profile.isElderlyMode();
        profile.setPreferences(elderly, contrast, voice, motion, language);
        saveProfile();
        if (elderlyChanged) {
            record(Activity.ACCESSIBILITY, elderly ? "Turned on Elderly Mode" : "Turned off Elderly Mode");
        }
    }

    public void setElderlyMode(boolean on) throws CareEaseException {
        Profile p = profile;
        updatePreferences(on, p.isHighContrast(), p.isVoiceMode(), p.isReduceMotion(), p.getLanguage());
    }

    public void rename(String name) throws CareEaseException {
        String clean = TextFile.clean(name);
        if (clean.isEmpty() || clean.length() > 60) {
            throw new InvalidInputException("displayName", "Please enter a name of 1 to 60 characters.");
        }
        profile.setDisplayName(clean);
        saveProfile();
    }

    // ================================================================ medications and reminders

    public MedicationBook getMedications() {
        return medications;
    }

    /**
     * Business rules: a name is required; 1 to 6 reminder times in HH:mm; no time twice; text is stored
     * exactly as typed (minus the '|' separator), and CareEase never changes the dose.
     */
    public Medication addMedication(String name, String dosage, String instructions, String[] times, String[] labels,
                                    int timeCount, String source) throws CareEaseException {
        String cleanName = TextFile.clean(name);
        if (cleanName.isEmpty()) {
            throw new InvalidInputException("name", "Enter the medicine name.");
        }
        if (cleanName.length() > 80) {
            throw new InvalidInputException("name", "The medicine name is too long (80 characters at most).");
        }
        if (TextFile.clean(dosage).length() > 60) {
            throw new InvalidInputException("dosage", "The dose text is too long (60 characters at most).");
        }
        if (TextFile.clean(instructions).length() > 300) {
            throw new InvalidInputException("instructions", "The instructions are too long (300 characters at most).");
        }
        if (timeCount == 0) {
            throw new InvalidInputException("reminders", "Add at least one reminder time.");
        }
        if (timeCount > Medication.MAX_REMINDERS) {
            throw new InvalidInputException("reminders", "At most " + Medication.MAX_REMINDERS + " reminder times per medicine.");
        }
        if (medications.isFull()) {
            throw new InvalidInputException("name", "You already track " + MedicationBook.MAX + " medicines. Delete one first.");
        }
        // a double tap (or scanning the same box twice) must not create two reminders for one medicine
        for (int i = 0; i < medications.size(); i++) {
            Medication same = medications.get(i);
            if (same.getName().equalsIgnoreCase(cleanName) && same.getDosage().equalsIgnoreCase(TextFile.clean(dosage))) {
                throw new InvalidInputException("name", same.getName() + " is already in your medicines. You can change its times there.");
            }
        }
        LocalTime[] parsed = new LocalTime[timeCount];
        for (int i = 0; i < timeCount; i++) {
            parsed[i] = careease.util.TimeText.parse(times[i]); // "8am", "8.30" and "830" all work, not only "08:30"
            if (parsed[i] == null) {
                throw new InvalidInputException("reminders", "\"" + times[i] + "\" is not a time we understand. Try 8:30 or 8.30 pm.");
            }
            for (int k = 0; k < i; k++) {
                if (parsed[k].equals(parsed[i])) {
                    throw new InvalidInputException("reminders", "The time " + parsed[i] + " is listed twice.");
                }
            }
        }
        Medication m = new Medication(medications.newMedicationId(), cleanName, TextFile.clean(dosage),
                TextFile.clean(instructions), source);
        for (int i = 0; i < timeCount; i++) {
            String label = labels != null && i < labels.length ? TextFile.clean(labels[i]) : "";
            m.addReminder(new Reminder(medications.newReminderId(), m.getId(), parsed[i], label, null));
        }
        medications.add(m);
        medications.save();
        record(Activity.MEDICATION, "Added " + cleanName + " to reminders");
        return m;
    }

    public Medication findMedication(int id) throws NotFoundException {
        Medication m = medications.findById(id);
        if (m == null) {
            throw new NotFoundException("Medication " + id + " was not found.");
        }
        return m;
    }

    public void deleteMedication(int id) throws CareEaseException {
        Medication m = medications.findById(id);
        if (m == null || !medications.remove(id)) {
            throw new NotFoundException("Medication " + id + " was not found.");
        }
        medications.save();
        record(Activity.MEDICATION, "Removed " + m.getName());
    }

    /** Today's doses for every medication, sorted by time (insertion sort into a plain array). */
    public DoseEntry[] todaySchedule() {
        int total = 0;
        for (int i = 0; i < medications.size(); i++) {
            total += medications.get(i).getReminderCount();
        }
        DoseEntry[] out = new DoseEntry[total];
        int n = 0;
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();
        for (int i = 0; i < medications.size(); i++) {
            Medication m = medications.get(i);
            for (int k = 0; k < m.getReminderCount(); k++) {
                Reminder r = m.getReminder(k);
                DoseEntry e = new DoseEntry(m, r, r.status(today, now));
                int pos = n - 1;
                while (pos >= 0 && out[pos].getReminder().getTime().isAfter(r.getTime())) {
                    out[pos + 1] = out[pos];
                    pos--;
                }
                out[pos + 1] = e;
                n++;
            }
        }
        return out;
    }

    public DoseEntry markTaken(int reminderId, boolean taken) throws CareEaseException {
        Reminder r = medications.findReminder(reminderId);
        if (r == null) {
            throw new NotFoundException("Reminder " + reminderId + " was not found.");
        }
        r.setTakenOn(taken ? LocalDate.now() : null);
        medications.save();
        Medication m = medications.findById(r.getMedicationId());
        if (taken) {
            record(Activity.MEDICATION, "Took " + m.getName());
        }
        return new DoseEntry(m, r, r.status(LocalDate.now(), LocalTime.now()));
    }

    // ================================================================ dashboard numbers

    public ActivityLog getActivities() {
        return activities;
    }

    public int countThisWeek(String type) {
        return activities.countSince(type, LocalDateTime.now().minusDays(7));
    }

    /**
     * The simple weekly summary for family (last 7 days): doses ticked as taken, doses planned (today's schedule
     * times 7, an estimate when medicines changed this week), missed-dose alerts, exercise sessions, wellbeing
     * moments and calls for help. Order: taken, planned, missed, exercise, wellbeing, helpCalls.
     */
    public int[] weekSummary(LocalDateTime now) {
        LocalDateTime since = now.minusDays(7);
        int planned = 0;
        for (int i = 0; i < medications.size(); i++) {
            planned += medications.get(i).getReminderCount() * 7;
        }
        int missed = 0;
        int help = 0;
        for (int i = 0; i < alerts.size(); i++) {
            careease.care.CaregiverAlert a = alerts.newest(i);
            if (a.getTime().isAfter(since)) {
                missed += a instanceof careease.care.MissedDoseAlert ? 1 : 0;
                help += a instanceof careease.care.EmergencyAlert ? 1 : 0;
            }
        }
        int taken = Math.min(planned, activities.countSince(Activity.MEDICATION, "Took ", since));
        return new int[]{taken, planned, missed, activities.countSince(Activity.REHAB, since),
                activities.countSince(Activity.WELLBEING, since), help};
    }

    // ================================================================ prescriptions

    /** Reads a photo of a prescription with the AI service (OCR), then explains it like typed text. */
    public Prescription scanImage(String dataUrl, int lang) throws CareEaseException {
        String[] img = checkImage(dataUrl);
        String text = ai.askImage("prescription-ocr",
                "Transcribe ALL text in this prescription or medicine label exactly as written, line by line. "
                        + "Keep each medicine with its instructions. Do not correct, translate, summarise or guess. "
                        + "Write [unclear] for any word you cannot read. Output only the transcribed text.",
                img[0], img[1]);
        return scanText(text, Prescription.PHOTO, lang);
    }

    /** Checks a photo sent as a data URL: JPG/PNG/WebP, base64, at most 8 MB. Returns {mimeType, base64}. */
    private static String[] checkImage(String dataUrl) throws InvalidInputException {
        if (dataUrl == null || !dataUrl.startsWith("data:image/")) {
            throw new InvalidInputException("image", "Please choose a photo (JPG or PNG).");
        }
        int comma = dataUrl.indexOf(',');
        int semi = dataUrl.indexOf(';');
        if (comma < 0 || semi < 0 || !dataUrl.substring(semi, comma).equals(";base64")) {
            throw new InvalidInputException("image", "The photo could not be read. Please try another one.");
        }
        String mime = dataUrl.substring(5, semi);
        if (!mime.equals("image/jpeg") && !mime.equals("image/png") && !mime.equals("image/webp")) {
            throw new InvalidInputException("image", "Only JPG, PNG or WebP photos are supported.");
        }
        String base64 = dataUrl.substring(comma + 1);
        if (base64.length() * 3L / 4 > MAX_IMAGE_BYTES) {
            throw new InvalidInputException("image", "The photo is too large (8 MB at most).");
        }
        return new String[] {mime, base64};
    }

    /** Parses prescription text, adds an AI explanation when AI is available, and saves it. */
    public Prescription scanText(String text, String source, int lang) throws CareEaseException {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Type or paste the prescription text first.");
        }
        if (clean.length() > 5000) {
            throw new InvalidInputException("text", "That text is too long for one prescription (5000 characters at most).");
        }
        Prescription p = new Prescription(prescriptions.newId(), LocalDateTime.now().withNano(0), source, clean);
        p.setParsed(parser.parse(clean));
        if (ai.isLive()) {
            try {
                p.setAiExplanation(careease.ai.SeniorStyle.withNote(ai.askText("prescription-explain", explainRules(lang), describe(p)), lang), Lang.CODES[lang]);
            } catch (AIServiceException e) {
                // the rule-based explanation is still shown; the screen says the AI part is unavailable
            }
        }
        prescriptions.add(p);
        prescriptions.save();
        record(Activity.PRESCRIPTION, "Scanned a prescription (" + p.getItemCount() + " medicines)");
        return p;
    }

    private static String explainRules(int lang) {
        return "You help elderly patients understand their prescription. Write in " + Lang.ENGLISH_NAMES[lang]
                + ", in plain words a 12-year-old understands, at most 5 short sentences, no markdown. Use ONLY the information given. "
                + "Go medicine by medicine: when to take it and how, in that order. "
                + "If the text lists points to check with the pharmacist, mention them calmly in one sentence. "
                + "Never add, change or suggest a dose, medicine, timing or treatment. Never diagnose. "
                + "Do not say what a medicine is for unless the text says it. "
                + "If something is marked unclear, tell them to ask their pharmacist or doctor.";
    }

    private static String describe(Prescription p) {
        StringBuilder sb = new StringBuilder("Prescription items:\n");
        for (int i = 0; i < p.getItemCount(); i++) {
            PrescriptionItem item = p.getItem(i);
            String simple = item.simplified(Lang.EN);
            sb.append("- ").append(item.getName()).append(": written as \"").append(item.dosageText()).append("\"; ")
                    .append(simple == null ? "instruction unclear" : simple)
                    .append(item.isClear() ? "" : " (some parts unclear)").append('\n');
        }
        String[] names = new String[p.getItemCount()];
        for (int i = 0; i < names.length; i++) {
            names[i] = p.getItem(i).getName();
        }
        careease.rx.MedicineWarning[] found = new careease.rx.MedicineWarning[10];
        int n = careease.rx.MedicineGuide.check(names, names.length, found);
        if (n > 0) {
            sb.append("Points to check with the pharmacist:\n");
            for (int i = 0; i < n; i++) {
                sb.append("- ").append(found[i].text(Lang.EN)).append('\n');
            }
        }
        return sb.toString();
    }

    /**
     * Possible double doses and well-known risky pairs among the medicines this person tracks, for the voice
     * assistant ("check my medicines"). Advice is always to ask a pharmacist; nothing is changed.
     */
    public careease.rx.MedicineWarning[] checkMyMedicines() {
        String[] names = new String[medications.size()];
        for (int i = 0; i < names.length; i++) {
            Medication m = medications.get(i);
            names[i] = (m.getName() + " " + m.getDosage()).trim(); // "Amlodipine 5 mg" and "Amlodipine 10 mg" stay apart
        }
        careease.rx.MedicineWarning[] found = new careease.rx.MedicineWarning[20];
        int n = careease.rx.MedicineGuide.check(names, names.length, found);
        careease.rx.MedicineWarning[] out = new careease.rx.MedicineWarning[n];
        for (int i = 0; i < n; i++) {
            out[i] = found[i];
        }
        return out;
    }

    public Prescription latestPrescription() {
        return prescriptions.latest();
    }

    public Prescription findPrescription(int id) throws NotFoundException {
        Prescription p = prescriptions.findById(id);
        if (p == null) {
            throw new NotFoundException("Prescription " + id + " was not found.");
        }
        return p;
    }

    public PrescriptionArchive getPrescriptions() {
        return prescriptions;
    }

    // ================================================================ MediTranslate

    public static final int MAX_SENTENCE = 500;

    public ConsultationBook getConsultations() {
        return consultations;
    }

    public ConsultationSummarizer getSummarizer() {
        return summarizer;
    }

    /** Starts a new translated doctor visit. The two languages are chosen on the screen. */
    public Consultation startConsultation(String doctorLang, String patientLang) throws CareEaseException {
        int d = Lang.require(doctorLang);
        int p = Lang.require(patientLang);
        Consultation c = new Consultation(consultations.newId(), LocalDateTime.now().withNano(0), d, p);
        consultations.add(c);
        consultations.save();
        record(Activity.TRANSLATION, "Started a doctor visit translation (" + c.title() + ")");
        return c;
    }

    public Consultation findConsultation(int id) throws NotFoundException {
        Consultation c = consultations.findById(id);
        if (c == null) {
            throw new NotFoundException("Visit " + id + " was not found.");
        }
        return c;
    }

    /**
     * Translates one sentence into the other person's language and saves it. The doctor speaks the doctor's
     * language, the patient the patient's. If no translator knows the sentence it is saved as NONE (not
     * translated) instead of being guessed.
     */
    public Utterance say(int consultationId, String speaker, String text) throws CareEaseException {
        Consultation c = findConsultation(consultationId);
        if (!Phrase.DOCTOR.equals(speaker) && !Phrase.PATIENT.equals(speaker)) {
            throw new InvalidInputException("speaker", "The speaker must be DOCTOR or PATIENT.");
        }
        String clean = text == null ? "" : text.replace('\n', ' ').replace('\r', ' ').trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Say or type something first.");
        }
        if (clean.length() > MAX_SENTENCE) {
            throw new InvalidInputException("text", "Please keep each message under " + MAX_SENTENCE + " characters.");
        }
        if (c.isFull()) {
            throw new InvalidInputException("text", "This visit is full (" + Consultation.MAX_UTTERANCES + " messages). Start a new visit.");
        }
        boolean doctor = Phrase.DOCTOR.equals(speaker);
        int from = doctor ? c.getDoctorLang() : c.getPatientLang();
        int to = doctor ? c.getPatientLang() : c.getDoctorLang();
        String[] result = translator.translate(clean, from, to);
        Utterance u = new Utterance(consultations.newUtteranceId(), c.getId(), speaker, from, to, clean, result[0], result[1],
                LocalDateTime.now().withNano(0));
        c.add(u);
        consultations.save();
        return u;
    }

    public void undoLast(int consultationId) throws CareEaseException {
        if (!findConsultation(consultationId).removeLast()) {
            throw new InvalidInputException("text", "There is nothing to undo.");
        }
        consultations.save();
    }

    public void deleteConsultation(int id) throws CareEaseException {
        if (!consultations.remove(id)) {
            throw new NotFoundException("Visit " + id + " was not found.");
        }
        consultations.save();
    }

    /** Asks the AI for a short plain summary of what was said (only with an AI key). Saved with the visit. */
    public Consultation writeAiSummary(int id, int lang) throws CareEaseException {
        Consultation c = findConsultation(id);
        if (c.size() == 0) {
            throw new InvalidInputException("text", "Nothing has been said in this visit yet.");
        }
        StringBuilder transcript = new StringBuilder();
        for (int i = 0; i < c.size(); i++) {
            Utterance u = c.get(i);
            transcript.append(u.isDoctor() ? "Doctor: " : "Patient: ").append(u.getOriginal()).append('\n');
        }
        String rules = "Summarise this doctor-patient conversation for the patient in " + Lang.ENGLISH_NAMES[lang]
                + ". Use plain words and at most 6 short bullet points starting with '- '. Include only what was said: "
                + "instructions, medicines exactly as stated, tests and the next visit. Do not add advice, doses, "
                + "diagnoses or anything not in the conversation. End with: Please check anything unclear with your doctor.";
        c.setAiSummary(ai.askText("consultation-summary", rules, transcript.toString()));
        consultations.save();
        return c;
    }

    /** Medical term simplifier: the glossary first; only when it knows none of the words and AI is on, ask the AI. */
    public TermLookup explainTerms(String text, int lang) throws CareEaseException {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Type a medical word or sentence first.");
        }
        if (clean.length() > MAX_SENTENCE) {
            throw new InvalidInputException("text", "Please keep it under " + MAX_SENTENCE + " characters.");
        }
        MedicalTerm[] found = new MedicalTerm[Glossary.size()];
        int n = Glossary.find(clean, found);
        String aiText = null;
        if (n == 0 && ai.isLive()) {
            aiText = ai.askText("term-simplifier", "Explain the medical word or sentence in plain " + Lang.ENGLISH_NAMES[lang]
                    + " for an elderly patient, in at most 3 short sentences, no markdown. Give the general meaning only. "
                    + "Do not diagnose, do not give treatment or dose advice. If it is not a medical term, say so.", clean);
            aiText = careease.ai.SeniorStyle.withNote(aiText, lang);
        }
        return new TermLookup(found, n, aiText);
    }

    // ================================================================ RehabVision

    public static final int MAX_TARGET_REPS = 30;

    // ================================================================ Healthy Kitchen (meal planner)

    public MealPlan getMealPlan() {
        return mealPlan;
    }

    /** The health notes on the person's own emergency card, used only to say which recipes suit them. */
    public String healthConditions() {
        return emergencyCard.getCard().getConditions();
    }

    public String allergyNotes() {
        return emergencyCard.getCard().getAllergies();
    }

    private Recipe findRecipe(String key) throws NotFoundException {
        Recipe r = RecipeBook.byKey(key == null ? "" : key);
        if (r == null) {
            throw new NotFoundException("That recipe is not in the Healthy Kitchen.");
        }
        return r;
    }

    private static int mealSlot(int day, String slotKey) throws InvalidInputException {
        if (day < 0 || day >= MealPlan.DAYS) {
            throw new InvalidInputException("day", "Choose a day from Monday to Sunday.");
        }
        int slot = MealSlots.indexOf(slotKey);
        if (slot < 0) {
            throw new InvalidInputException("slot", "Choose breakfast, lunch, dinner or a snack.");
        }
        return slot;
    }

    /** Puts a recipe on one meal of the week (replacing what was there). Any recipe may go on any meal. */
    public Recipe planMeal(int day, String slotKey, String recipeKey) throws CareEaseException {
        int slot = mealSlot(day, slotKey);
        Recipe r = findRecipe(recipeKey);
        mealPlan.set(day, slot, r.getKey());
        mealPlan.save();
        return r;
    }

    public void removeMeal(int day, String slotKey) throws CareEaseException {
        mealPlan.set(day, mealSlot(day, slotKey), null);
        mealPlan.save();
    }

    public void clearMealPlan() throws DataFileException {
        mealPlan.clearAll();
        mealPlan.save();
    }

    /** Fills the empty meals of the week with safe, suitable recipes; returns how many were added. */
    public int autoPlanMeals() throws DataFileException {
        int filled = MealPlanner.fillWeek(mealPlan, healthConditions(), allergyNotes());
        mealPlan.save();
        if (filled > 0) {
            record(Activity.FOOD, "Planned " + filled + " healthy meals for the week");
        }
        return filled;
    }

    public ShoppingList shoppingList(int people) throws InvalidInputException {
        if (people < 1 || people > 8) {
            throw new InvalidInputException("people", "Cook for 1 to 8 people.");
        }
        return ShoppingList.forWeek(mealPlan, people);
    }

    /** "I cooked this": a line in the activity feed (family can see it); returns meals cooked in the last 7 days. */
    public int cooked(String recipeKey) throws CareEaseException {
        Recipe r = findRecipe(recipeKey);
        record(Activity.FOOD, "Cooked " + r.name(0));
        return cookedThisWeek();
    }

    public int cookedThisWeek() {
        return activities.countSince(Activity.FOOD, "Cooked ", LocalDateTime.now().minusDays(7));
    }

    public RehabLog getRehabLog() {
        return rehabLog;
    }

    public RepCounter getActiveRehab() {
        return activeRehab;
    }

    /**
     * Starts counting an exercise. Rules: known exercise; 1-30 target reps; the target angle must stay inside the
     * exercise's safe range and far enough from the rest position
     * (the exercise's minRange(), 25 degrees for most). Starting again replaces an
     * unfinished practice.
     */
    public RepCounter startRehab(String exerciseKey, int targetReps, double targetAngle, double aspect, boolean simulated)
            throws CareEaseException {
        Exercise ex = Exercises.byKey(exerciseKey);
        if (ex == null) {
            throw new InvalidInputException("exercise", "Please choose one of the listed exercises.");
        }
        if (targetReps < 1 || targetReps > MAX_TARGET_REPS) {
            throw new InvalidInputException("targetReps", "Choose between 1 and " + MAX_TARGET_REPS + " repetitions.");
        }
        if (Double.isNaN(targetAngle) || targetAngle < ex.minTarget() || targetAngle > ex.maxTarget()) {
            throw new InvalidInputException("targetAngle", "For " + ex.name(0) + " the target must be between "
                    + (int) ex.minTarget() + "° and " + (int) ex.maxTarget() + "°.");
        }
        if (Math.abs(targetAngle - ex.defaultRest()) < ex.minRange()) {
            throw new InvalidInputException("targetAngle", "The target is too close to the resting position.");
        }
        if (!(aspect >= 0.3 && aspect <= 3)) {
            throw new InvalidInputException("aspect", "The camera picture size is not valid.");
        }
        activeRehab = new RepCounter(ex, ex.defaultRest(), targetAngle, targetReps);
        activeRehabStart = LocalDateTime.now().withNano(0);
        activeRehabSource = simulated ? "SIMULATED" : "CAMERA";
        activeRehabAspect = aspect;
        return activeRehab;
    }

    /** One camera frame: the body points go through the exercise's angle rule and the rep counter. */
    public RepCounter rehabFrame(String points, long timeMillis) throws CareEaseException {
        if (activeRehab == null) {
            throw new NotFoundException("No exercise is running. Press Start first.");
        }
        Pose pose = Pose.parse(points, activeRehabAspect);
        activeRehab.process(activeRehab.getExercise().measure(pose), timeMillis); // polymorphic measure()
        activeRehab.checkBody(new JointAngles(pose));                              // digital twin + form rule
        return activeRehab;
    }

    /** Saves the practice to rehab_sessions.txt (only if at least one rep was done) and stops counting. */
    public RehabSession finishRehab() throws CareEaseException {
        if (activeRehab == null) {
            throw new NotFoundException("No exercise is running.");
        }
        RepCounter c = activeRehab;
        activeRehab = null;
        if (c.getReps() == 0) {
            return null;
        }
        int seconds = (int) java.time.Duration.between(activeRehabStart, LocalDateTime.now()).getSeconds();
        RehabSession s = new RehabSession(rehabLog.newId(), c.getExercise().key(), activeRehabStart, seconds, c.getReps(),
                c.getTargetReps(), c.getFastReps(), c.getPartialReps(),
                Double.isNaN(c.getBest()) ? -1 : (int) Math.round(c.getBest()), activeRehabSource, c.goodFormPercent());
        rehabLog.add(s);
        rehabLog.save();
        record(Activity.REHAB, c.getExercise().name(0) + ": " + c.getReps() + " reps"
                + ("SIMULATED".equals(activeRehabSource) ? " (simulated demo)" : ""));
        return s;
    }

    // ================================================================ Meal check (Healthy Kitchen)

    public MealCheckLog getMealChecks() {
        return mealChecks;
    }

    /**
     * Asks the AI which foods it sees in a meal photo. The AI may only answer with the meal check's own food keys;
     * Java reads those keys and does every health rule itself. Returns the foods found, for the person to confirm.
     */
    public MealCheck identifyMeal(String dataUrl) throws CareEaseException {
        String[] img = checkImage(dataUrl);
        String answer = ai.askImage("meal-photo",
                "Look at this photo of a meal. Which of these foods and drinks can you clearly see? Answer ONLY with keys "
                        + "from this list, separated by commas, at most 8. Do not guess hidden food. If you see no food, answer NONE.\n"
                        + MealFoods.keyListForAi(),
                img[0], img[1]);
        try {
            return MealCheck.parse(answer);
        } catch (InvalidInputException e) {
            throw new NoFoodFoundException("No food was found in the photo. Please pick the foods instead.");
        }
    }

    /** Checks a meal (food keys), saves it to meal_checks.txt and returns the check. */
    public MealCheck checkMeal(String keys) throws CareEaseException {
        MealCheck m = MealCheck.parse(keys);
        mealChecks.add(new SavedMeal(mealChecks.newId(), LocalDateTime.now().withNano(0), m.keys(), m.stars()));
        mealChecks.save();
        record(Activity.FOOD, "Checked a meal: " + m.stars() + "/5 stars");
        return m;
    }

    public void deleteMealCheck(int id) throws CareEaseException {
        if (!mealChecks.remove(id)) {
            throw new NotFoundException("Meal " + id + " was not found.");
        }
        mealChecks.save();
    }

    // ================================================================ Brain games

    public BrainLog getBrainLog() {
        return brainLog;
    }

    public BrainSession getActiveBrain() {
        return activeBrain;
    }

    /** Starts a new brain game at the level its last score suggests (or the level asked for, 1 to 3). */
    public BrainSession startBrain(String gameKey, int level, Dice dice) throws CareEaseException {
        BrainGame game = BrainGames.byKey(gameKey);
        if (game == null) {
            throw new NotFoundException("Unknown brain game: " + gameKey);
        }
        int lv = level >= BrainGame.MIN_LEVEL && level <= BrainGame.MAX_LEVEL ? level : brainLog.suggestedLevel(gameKey);
        activeBrain = new BrainSession(game, lv, dice, LocalDateTime.now().withNano(0));
        return activeBrain;
    }

    /**
     * Checks one answer. After the last question the score is saved to brain_games.txt and returned;
     * before that it returns null.
     */
    public BrainScore answerBrain(int choice) throws CareEaseException {
        if (activeBrain == null) {
            throw new NotFoundException("No brain game is running.");
        }
        activeBrain.answer(choice);
        if (!activeBrain.isFinished()) {
            return null;
        }
        BrainSession b = activeBrain;
        activeBrain = null;
        int seconds = (int) java.time.Duration.between(b.getStartedAt(), LocalDateTime.now()).getSeconds();
        BrainScore score = new BrainScore(brainLog.newId(), b.getGame().key(), b.getLevel(), b.getStartedAt(), seconds,
                b.getCorrect(), b.getTotal());
        brainLog.add(score);
        brainLog.save();
        record(Activity.BRAIN, b.getGame().name(0) + ": " + b.getCorrect() + "/" + b.getTotal());
        return score;
    }

    // ================================================================ MindGarden

    public GardenJournal getJournal() {
        return journal;
    }

    public GardenPlot getPlot() {
        return plot;
    }

    public KeepsakeBox getKeepsakes() {
        return keepsakes;
    }

    /** Garden and keepsakes. A data folder without them gets a small starter garden (one flower nearly blooming). */
    private void loadGardenData() throws DataFileException {
        if (plot.exists()) {
            plot.load();
        } else {
            if (demo) {
                seedStarterGarden();
            }
            plot.save();
        }
        if (keepsakes.exists()) {
            keepsakes.load();
        } else if (!demo) {
            keepsakes.save();
        } else {
            keepsakes.add(new GardenMemory(keepsakes.newId(), LocalDateTime.now().withNano(0).minusDays(2),
                    "Today, I went for a morning walk with my neighbour.", "STONE"));
            keepsakes.save();
        }
    }

    /** Level 2, a blooming daisy, a tulip one drop from blooming, a seed, and one seed and token to spend. */
    void seedStarterGarden() {
        plot.addGrowth(GardenLevel.NEEDS[1] + 1);
        plot.addSeeds(1);
        plot.addTokens(1);
        LocalDate today = LocalDate.now();
        Plant daisy = Plant.create(plot.newPlantId(), PlantKind.byKey("DAISY"), 0, 0, null);
        Plant tulip = Plant.create(plot.newPlantId(), PlantKind.byKey("TULIP"), 1, 0, null);
        Plant seed = Plant.create(plot.newPlantId(), PlantKind.byKey("DAISY"), 2, 0, null);
        for (int i = 0; i < Flower.DROPS; i++) {
            daisy.water(today.minusDays(1));
        }
        tulip.water(today);
        tulip.water(today);
        plot.addPlant(daisy);
        plot.addPlant(tulip);
        plot.addPlant(seed);
        plot.addBloom();
    }

    private LocalDateTime gardenNow() {
        return LocalDateTime.now().withNano(0);
    }

    /**
     * Shared ending of every finished activity: growth point (when rewarded), level-up check, weekly decoration,
     * save all three files and add a line to the activity feed.
     */
    private GardenEvent finishActivity(WellbeingEntry entry, GardenEvent event, boolean isNew) throws DataFileException {
        int before = Garden.level(plot);
        if (isNew) {
            journal.add(entry);
            if (event.rewarded()) {
                plot.addGrowth(1);
            }
        }
        int after = Garden.level(plot);
        if (after > before) {
            event.setNewLevel(after);
        }
        LocalDate today = entry.getDate();
        String week = Garden.weekKey(today);
        if (!week.equals(plot.getRewardedWeek()) && Garden.activitiesThisWeek(journal, today) >= Garden.WEEK_GOAL) {
            plot.setRewardedWeek(week);
            event.setDecoration(plot.addNextDecoration());
        }
        journal.save();
        plot.save();
        if (isNew) {
            record(Activity.WELLBEING, entry.activityTitle());
        }
        return event;
    }

    /** Daily check-in: one of the five feelings and an optional note (up to 200 characters). The first one each day gives a seed. */
    public GardenEvent gardenCheckIn(String emotion, String note, int lang) throws CareEaseException {
        if (Emotion.index(emotion) < 0) {
            throw new InvalidInputException("emotion", "Choose how your heart is feeling.");
        }
        String cleanNote = note == null ? "" : note.trim();
        if (cleanNote.length() > CheckIn.MAX_NOTE) {
            throw new InvalidInputException("note", "Please keep the note under " + CheckIn.MAX_NOTE + " characters.");
        }
        LocalDateTime now = gardenNow();
        GardenEvent event = new GardenEvent(emotion, Milo.say(emotion, lang));
        event.setSupport(Emotion.isHeavy(emotion));
        if (ai.isLive() && (!cleanNote.isEmpty() || Emotion.isHeavy(emotion))) {
            try {
                event.useAiLine(ai.askText("mindgarden-checkin", Milo.aiRules(Lang.ENGLISH_NAMES[lang]),
                        "Feeling today: " + Emotion.name(emotion, 0) + (cleanNote.isEmpty() ? "" : ". What they wrote: " + cleanNote)));
            } catch (AIServiceException e) {
                // Milo's own line is used instead
            }
        }
        CheckIn existing = (CheckIn) journal.findOn("CHECKIN", now.toLocalDate());
        if (existing != null) {
            existing.update(emotion, cleanNote);
            return finishActivity(existing, event, false);
        }
        event.reward(Garden.CHECKIN_SEEDS, 0, 0);
        plot.addSeeds(Garden.CHECKIN_SEEDS);
        return finishActivity(new CheckIn(journal.newId(), now, true, emotion, cleanNote), event, true);
    }

    /** Breathe with Milo: 2-8 s in, 2-10 s out, 1-30 breaths. The first 3 sessions each day give 2 water drops. */
    public GardenEvent gardenBreathe(int inhale, int exhale, int cycles, int lang) throws CareEaseException {
        if (inhale < BreathingSession.MIN_IN || inhale > BreathingSession.MAX_IN) {
            throw new InvalidInputException("inhale", "Breathing in lasts " + BreathingSession.MIN_IN + " to " + BreathingSession.MAX_IN + " seconds.");
        }
        if (exhale < BreathingSession.MIN_OUT || exhale > BreathingSession.MAX_OUT) {
            throw new InvalidInputException("exhale", "Breathing out lasts " + BreathingSession.MIN_OUT + " to " + BreathingSession.MAX_OUT + " seconds.");
        }
        if (cycles < 1 || cycles > BreathingSession.MAX_CYCLES) {
            throw new InvalidInputException("cycles", "A breathing exercise has 1 to " + BreathingSession.MAX_CYCLES + " breaths.");
        }
        LocalDateTime now = gardenNow();
        boolean reward = journal.rewardedOn("BREATHING", now.toLocalDate()) < Garden.BREATH_REWARDS_PER_DAY;
        GardenEvent event = new GardenEvent("BREATH_DONE", Milo.say("BREATH_DONE", lang));
        if (reward) {
            event.reward(0, Garden.BREATH_DROPS, 0);
            plot.addDrops(Garden.BREATH_DROPS);
        }
        return finishActivity(new BreathingSession(journal.newId(), now, reward, inhale, exhale, cycles), event, true);
    }

    private static String checkThought(String text) throws InvalidInputException {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Write a few words first.");
        }
        if (clean.length() > MemoryCloud.MAX_LENGTH) {
            throw new InvalidInputException("text", "Please keep it under " + MemoryCloud.MAX_LENGTH + " characters.");
        }
        return clean;
    }

    /**
     * Rainy Thoughts - "Reflect on it". Nothing is saved. Returns the AI's gentle reflection, or null when AI is off,
     * unavailable or the thought mentions self-harm (then only support contacts are shown).
     */
    public String reflectOnThought(String text, int lang) throws CareEaseException {
        String clean = checkThought(text);
        if (!ai.isLive() || ThoughtReflector.isCrisis(clean)) {
            return null;
        }
        try {
            return ai.askText("mindgarden-thought", ThoughtReflector.aiRules(Lang.ENGLISH_NAMES[lang]), clean);
        } catch (AIServiceException e) {
            return null;
        }
    }

    /** Rainy Thoughts finished: KEEP saves it as a memory cloud, DRIFT lets it go (the words are not stored). */
    public GardenEvent finishThought(String text, String choice, boolean reflected, int lang) throws CareEaseException {
        String clean = checkThought(text);
        boolean keep = ThoughtSession.KEEP.equals(choice);
        if (!keep && !ThoughtSession.DRIFT.equals(choice)) {
            throw new InvalidInputException("choice", "Choose to keep the thought or let it drift away.");
        }
        if (keep && keepsakes.isFull()) {
            throw new InvalidInputException("choice", "Your memory book is full. Delete an old memory first.");
        }
        LocalDateTime now = gardenNow();
        String moment = keep ? "KEEP" : "DRIFT";
        GardenEvent event = new GardenEvent(moment, Milo.say(moment, lang));
        event.setSupport(ThoughtReflector.isCrisis(clean));
        boolean reward = journal.rewardedOn("THOUGHT", now.toLocalDate()) < Garden.THOUGHT_REWARDS_PER_DAY;
        if (reward) {
            event.reward(0, 0, Garden.THOUGHT_TOKENS);
            plot.addTokens(Garden.THOUGHT_TOKENS);
        }
        if (keep) {
            keepsakes.add(new MemoryCloud(keepsakes.newId(), now, clean));
            keepsakes.save();
        }
        String theme = ThoughtReflector.isCrisis(clean) ? "CRISIS" : ThoughtReflector.themeFor(clean).key();
        return finishActivity(new ThoughtSession(journal.newId(), now, reward, choice, reflected, theme), event, true);
    }

    /** Today's small positive challenge, once a day, gives one water drop. */
    public GardenEvent completeChallenge(int lang) throws CareEaseException {
        LocalDateTime now = gardenNow();
        if (journal.findOn("CHALLENGE", now.toLocalDate()) != null) {
            throw new InvalidInputException("challenge", "You already did today's challenge. Lovely!");
        }
        GardenEvent event = new GardenEvent("CHALLENGE", Milo.say("CHALLENGE", lang));
        event.reward(0, Garden.CHALLENGE_DROPS, 0);
        plot.addDrops(Garden.CHALLENGE_DROPS);
        return finishActivity(new ChallengeDone(journal.newId(), now, true, PositiveChallenge.forDay(now.toLocalDate())), event, true);
    }

    /** Plants a seed of an unlocked kind in the first free place. Trees need a higher garden level. */
    public GardenEvent plantSeed(String kindKey, int lang) throws CareEaseException {
        PlantKind kind = PlantKind.byKey(kindKey);
        if (kind == null) {
            throw new InvalidInputException("kind", "Choose something to plant.");
        }
        if (Garden.level(plot) < kind.getMinLevel()) {
            throw new InvalidInputException("kind", kind.name(0) + " can be planted from garden level " + kind.getMinLevel() + ".");
        }
        if (!plot.isUnlocked(kindKey)) {
            throw new InvalidInputException("kind", "Unlock the " + kind.name(0).toLowerCase() + " first.");
        }
        if (plot.getSeeds() < 1) {
            throw new NotEnoughResourcesException("You need a seed. A daily check-in gives you one.");
        }
        int slot = plot.freeSlot(kind.isTree());
        if (slot < 0) {
            throw new InvalidInputException("kind", "There is no free place for another " + (kind.isTree() ? "tree" : "flower") + ".");
        }
        Plant p = Plant.create(plot.newPlantId(), kind, slot, 0, null);
        plot.addSeeds(-1);
        plot.addPlant(p);
        plot.save();
        GardenEvent event = new GardenEvent("PLANTED", Milo.say("PLANTED", lang));
        event.setPlantedPlant(p.getId());
        return event;
    }

    /** Gives one water drop to a plant. The drop that makes it bloom is celebrated. */
    public GardenEvent waterPlant(int plantId, int lang) throws CareEaseException {
        Plant p = plot.findPlant(plantId);
        if (p == null) {
            throw new NotFoundException("That plant is not in your garden.");
        }
        if (p.isBlooming()) {
            throw new InvalidInputException("plant", "This one is already blooming.");
        }
        if (plot.getDrops() < 1) {
            throw new NotEnoughResourcesException("You need a water drop. Breathe with Milo to collect some.");
        }
        plot.addDrops(-1);
        boolean bloomed = p.water(LocalDate.now());
        GardenEvent event;
        if (bloomed) {
            plot.addBloom();
            event = new GardenEvent("BLOOM", Milo.say("BLOOM", lang));
            event.setBloomedPlant(p.getId());
        } else {
            event = new GardenEvent("WATERED", Milo.say("WATERED", lang));
        }
        plot.save();
        return event;
    }

    /** Unlocks a plant kind with flower tokens (once, forever). */
    public GardenEvent unlockKind(String kindKey, int lang) throws CareEaseException {
        PlantKind kind = PlantKind.byKey(kindKey);
        if (kind == null) {
            throw new InvalidInputException("kind", "Choose something to unlock.");
        }
        if (plot.isUnlocked(kindKey)) {
            throw new InvalidInputException("kind", "That is already unlocked.");
        }
        if (Garden.level(plot) < kind.getMinLevel()) {
            throw new InvalidInputException("kind", kind.name(0) + " opens at garden level " + kind.getMinLevel() + ".");
        }
        if (plot.getTokens() < kind.getTokenCost()) {
            throw new NotEnoughResourcesException("You need " + kind.getTokenCost() + " flower token(s). Rainy Thoughts gives you one.");
        }
        plot.addTokens(-kind.getTokenCost());
        plot.unlock(kindKey);
        plot.save();
        return new GardenEvent("UNLOCKED", Milo.say("UNLOCKED", lang));
    }

    /** Shows or hides a decoration the person owns. */
    public void showDecoration(String key, boolean show) throws CareEaseException {
        if (!plot.setShown(key, show)) {
            throw new NotFoundException("You don't have that decoration yet.");
        }
        plot.save();
    }

    /** Saves a Garden Memory (1-200 characters) as a glowing stone, flower or lantern. */
    public GardenEvent addMemory(String text, String shape, int lang) throws CareEaseException {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Write your memory first.");
        }
        if (clean.length() > GardenMemory.MAX_LENGTH) {
            throw new InvalidInputException("text", "Please keep it under " + GardenMemory.MAX_LENGTH + " characters.");
        }
        if (!GardenMemory.isShape(shape)) {
            throw new InvalidInputException("shape", "Choose a stone, flower or lantern.");
        }
        if (keepsakes.isFull()) {
            throw new InvalidInputException("text", "Your memory book is full. Delete an old memory first.");
        }
        keepsakes.add(new GardenMemory(keepsakes.newId(), gardenNow(), clean, shape));
        keepsakes.save();
        record(Activity.WELLBEING, "Saved a Garden Memory");
        return new GardenEvent("MEMORY", Milo.say("MEMORY", lang));
    }

    public void deleteKeepsake(int id) throws CareEaseException {
        if (!keepsakes.remove(id)) {
            throw new NotFoundException("That memory was not found.");
        }
        keepsakes.save();
    }

    /** Deletes one journal entry (for example a check-in note). Rewards already earned stay. */
    public void deleteGardenEntry(int id) throws CareEaseException {
        if (!journal.remove(id)) {
            throw new NotFoundException("That entry was not found.");
        }
        journal.save();
    }

    // ================================================================ booking a doctor (guided task)

    public static final double DEFAULT_LAT = 3.1390;   // Kuala Lumpur city centre, used when the browser gives no location
    public static final double DEFAULT_LON = 101.6869;

    public ClinicDirectory getClinics() {
        return clinics;
    }

    /**
     * Clinics sorted for this person: the ones that speak their language first, then the nearest
     * (insertion sort into a plain array). Returns how many were written into out; distances go into km.
     */
    public int clinicsFor(double lat, double lon, String langCode, Clinic[] out, double[] km) throws InvalidInputException {
        if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)) {
            throw new InvalidInputException("location", "The location is not valid.");
        }
        int n = 0;
        for (int i = 0; i < clinics.size() && n < out.length; i++) {
            Clinic c = clinics.get(i);
            double d = c.distanceKm(lat, lon);
            int pos = n - 1;
            while (pos >= 0 && comesBefore(c, d, out[pos], km[pos], langCode)) {
                out[pos + 1] = out[pos];
                km[pos + 1] = km[pos];
                pos--;
            }
            out[pos + 1] = c;
            km[pos + 1] = d;
            n++;
        }
        return n;
    }

    private static boolean comesBefore(Clinic a, double da, Clinic b, double db, String lang) {
        if (a.speaks(lang) != b.speaks(lang)) {
            return a.speaks(lang);
        }
        return da < db;
    }

    public Clinic findClinic(int id) throws NotFoundException {
        Clinic c = clinics.findById(id);
        if (c == null) {
            throw new NotFoundException("Clinic " + id + " was not found.");
        }
        return c;
    }

    /** Free half-hour slots over the next 3 opening days. Returns how many were written into out. */
    public int freeSlots(int clinicId, LocalDateTime now, LocalDateTime[] out) throws NotFoundException {
        return SlotPlanner.freeSlots(findClinic(clinicId), now, appointments, out);
    }

    /**
     * Books a visit. Rules: known clinic and reason; the time must be one of the clinic's free slots (so it is in
     * the future, during opening hours and not taken); the person cannot have another appointment within an hour.
     * Caregivers are told if the person agreed. The screen always asks the person to confirm before calling this.
     */
    public Appointment bookAppointment(int clinicId, String slot, String reasonKey, boolean notifyCaregivers, LocalDateTime now)
            throws CareEaseException {
        Clinic c = findClinic(clinicId);
        int reason = VisitReason.index(reasonKey);
        if (reason < 0) {
            throw new InvalidInputException("reason", "Please choose why you want to see the doctor.");
        }
        LocalDateTime when;
        try {
            when = LocalDateTime.parse(slot);
        } catch (DateTimeParseException | NullPointerException e) {
            throw new InvalidInputException("slot", "Please choose a time.");
        }
        LocalDateTime[] free = new LocalDateTime[200];
        int n = SlotPlanner.freeSlots(c, now, appointments, free);
        boolean offered = false;
        for (int i = 0; i < n && !offered; i++) {
            offered = free[i].equals(when);
        }
        if (!offered) {
            throw new InvalidInputException("slot", "That time is no longer available. Please choose another one.");
        }
        for (int i = 0; i < appointments.size(); i++) {
            Appointment other = appointments.get(i);
            if (Math.abs(java.time.Duration.between(other.getWhen(), when).toMinutes()) < 60) {
                throw new InvalidInputException("slot", "You already have an appointment near that time (" + other.getTitle() + ").");
            }
        }
        Appointment a = appointments.add("Doctor visit: " + VisitReason.name(reason, Lang.EN).toLowerCase(),
                c.getName() + ", " + c.getAddress(), when, "Booked with CareEase. Bring your medicine list and IC.", c.getId());
        appointments.save();
        record(Activity.CARE, "Booked a doctor visit at " + c.getName());
        if (notifyCaregivers && caregivers.size() > 0) {
            alerts.add(new AppointmentAlert(alerts.newId(), now.withNano(0), caregivers.names(), false, c.getName(), when));
            alerts.save();
        }
        return a;
    }

    // ================================================================ medical report explainer

    public LabReportArchive getLabReports() {
        return labReports;
    }

    /**
     * Explains a laboratory report: each result line is matched to a known test, compared ONLY with the range the
     * report printed (or its own H/L mark), and given a plain meaning and a question for the doctor. Optional AI
     * summary, clearly labelled. Rules: 1-5000 characters; at least one result line, otherwise UnreadableReportException.
     */
    /** Reads a report exactly like explainReport, but keeps nothing and calls no AI (id 0). */
    public static LabReport previewReport(String text, int lang) throws CareEaseException {
        String clean = checkReportText(text);
        return new LabReport(0, LocalDateTime.now().withNano(0), LabReport.SAMPLE, clean, PREVIEW_PARSER.parse(clean));
    }

    private static String checkReportText(String text) throws CareEaseException {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Type or paste the report text first.");
        }
        if (clean.length() > 5000) {
            throw new InvalidInputException("text", "That text is too long for one report (5000 characters at most).");
        }
        if (PREVIEW_PARSER.parse(clean).count == 0) {
            throw new UnreadableReportException("No test results were found. Each result should be on its own line, "
                    + "like \"Haemoglobin 10.5 g/dL (12.0 - 15.0)\".");
        }
        return clean;
    }

    public LabReport explainReport(String text, String source, int lang) throws CareEaseException {
        String clean = text == null ? "" : text.trim();
        if (clean.isEmpty()) {
            throw new InvalidInputException("text", "Type or paste the report text first.");
        }
        if (clean.length() > 5000) {
            throw new InvalidInputException("text", "That text is too long for one report (5000 characters at most).");
        }
        LabReportParser.Result parsed = labParser.parse(clean);
        if (parsed.count == 0) {
            throw new UnreadableReportException("No test results were found. Each result should be on its own line, "
                    + "like \"Haemoglobin 10.5 g/dL (12.0 - 15.0)\".");
        }
        LabReport r = new LabReport(labReports.newId(), LocalDateTime.now().withNano(0), source, clean, parsed);
        if (ai.isLive()) {
            try {
                r.setAiExplanation(careease.ai.SeniorStyle.withNote(ai.askText("report-explain", reportRules(lang), describeReport(r)), lang), Lang.CODES[lang]);
            } catch (AIServiceException e) {
                // the rule-based cards are still shown; the screen says the AI part is unavailable
            }
        }
        labReports.add(r);
        labReports.save();
        record(Activity.REPORT, "Explained a lab report (" + r.getCount() + " results, " + r.getOutsideCount() + " outside the range)");
        return r;
    }

    /** Reads a photo of a report with the AI service (text only, exactly as printed), then explains it. */
    public LabReport explainReportImage(String dataUrl, int lang) throws CareEaseException {
        String[] img = checkImage(dataUrl);
        String text = ai.askImage("report-ocr",
                "Transcribe ALL text in this laboratory report exactly as written, one result per line, keeping each test "
                        + "name, value, unit, reference range and any H/L flag on the same line. Do not correct, interpret, "
                        + "summarise or guess. Write [unclear] for anything you cannot read. Output only the transcribed text.",
                img[0], img[1]);
        return explainReport(text, LabReport.PHOTO, lang);
    }

    public LabReport findReport(int id) throws NotFoundException {
        LabReport r = labReports.findById(id);
        if (r == null) {
            throw new NotFoundException("Report " + id + " was not found.");
        }
        return r;
    }

    public void deleteReport(int id) throws CareEaseException {
        if (!labReports.remove(id)) {
            throw new NotFoundException("Report " + id + " was not found.");
        }
        labReports.save();
    }

    private static String reportRules(int lang) {
        return "You help an elderly patient understand a laboratory report. Write in " + Lang.ENGLISH_NAMES[lang]
                + ", in plain words a 12-year-old understands, at most 6 short sentences, no markdown. Use ONLY the results given. "
                + "Start with the most important point. Say what the tests "
                + "measure in general and which results the report shows outside its own reference range. Never diagnose, "
                + "never name a disease the patient might have, never suggest a treatment, medicine, diet or dose. "
                + "End by encouraging them to go through the results with their doctor.";
    }

    private static String describeReport(LabReport r) {
        StringBuilder sb = new StringBuilder("Results (status is compared with the report's own range):\n");
        for (int i = 0; i < r.getCount(); i++) {
            LabResult x = r.get(i);
            sb.append("- ").append(x.displayName(Lang.EN)).append(": ").append(x.getValueText()).append(' ').append(x.getUnit())
                    .append(x.getRange() == null ? "" : " (range " + x.getRange().text(Lang.EN) + ")").append(" -> ")
                    .append(x.status()).append('\n');
        }
        return sb.toString();
    }

    // ================================================================ Emergency Mode

    public EmergencyCard getEmergencyCard() {
        return emergencyCard.getCard();
    }

    /** The first saved caregiver is the emergency contact (null when none is saved). */
    public Caregiver emergencyContact() {
        return caregivers.size() == 0 ? null : caregivers.get(0);
    }

    /** All medicines in a plain array, for the card. Returns how many were copied. */
    public int medicinesForCard(Medication[] out) {
        int n = Math.min(out.length, medications.size());
        for (int i = 0; i < n; i++) {
            out[i] = medications.get(i);
        }
        return n;
    }

    /**
     * Saves what the person wants on their emergency card. Rules: a supported language, a known way of
     * communicating, a listed blood type (or none), and each text up to 200 characters.
     */
    public EmergencyCard saveEmergencyCard(String language, String communication, String conditions, String allergies,
                                           String bloodType, String notes, boolean shareMedicines) throws CareEaseException {
        int lang = Lang.require(language);
        int comm = -1;
        for (int i = 0; i < EmergencyCard.COMMUNICATION.length; i++) {
            if (EmergencyCard.COMMUNICATION[i].equals(communication)) {
                comm = i;
            }
        }
        if (comm < 0) {
            throw new InvalidInputException("communication", "Please choose how responders should talk to you.");
        }
        String blood = bloodType == null ? "" : bloodType.trim().toUpperCase();
        boolean bloodOk = false;
        for (int i = 0; i < EmergencyCard.BLOOD_TYPES.length; i++) {
            bloodOk |= EmergencyCard.BLOOD_TYPES[i].equals(blood);
        }
        if (!bloodOk) {
            throw new InvalidInputException("bloodType", "Choose a blood type from the list, or leave it empty.");
        }
        String c = cardText(conditions, "conditions");
        String a = cardText(allergies, "allergies");
        String n = cardText(notes, "notes");
        EmergencyCard card = emergencyCard.getCard();
        card.update(lang, comm, c, a, blood, n, shareMedicines);
        emergencyCard.save();
        record(Activity.CARE, "Updated the emergency card");
        return card;
    }

    private static String cardText(String value, String field) throws InvalidInputException {
        String clean = TextFile.clean(value);
        if (clean.length() > EmergencyCard.MAX_TEXT) {
            throw new InvalidInputException(field, "Please keep this under " + EmergencyCard.MAX_TEXT + " characters.");
        }
        return clean;
    }

    /** The symptoms the person tapped, as keys like "CHEST_PAIN,DIZZY" (empty clears them). */
    public EmergencyCard setSymptoms(String keys, LocalDateTime now) throws CareEaseException {
        boolean[] chosen = new boolean[Symptom.KEYS.length];
        if (keys != null && !keys.isBlank()) {
            String[] parts = keys.split(",");
            for (int i = 0; i < parts.length; i++) {
                int s = Symptom.index(parts[i].trim());
                if (s < 0) {
                    throw new InvalidInputException("symptoms", "Unknown symptom: " + parts[i].trim());
                }
                chosen[s] = true;
            }
        }
        EmergencyCard card = emergencyCard.getCard();
        card.setSymptoms(chosen, now.withNano(0));
        emergencyCard.save();
        return card;
    }

    /** Opening Emergency Mode is recorded so the family view and history show it. */
    public void openEmergencyMode() throws DataFileException {
        record(Activity.CARE, "Opened Emergency Mode");
    }

    /** Alerts every caregiver, telling them what the person tapped (in English for the outbox). */
    public EmergencyAlert alertFamilyFromEmergencyMode(LocalDateTime now) throws CareEaseException {
        EmergencyCard card = emergencyCard.getCard();
        String note = card.symptomCount() == 0 ? "Emergency Mode" : "Emergency Mode: " + card.symptomList(Lang.EN);
        return reportEmergency(note, now);
    }

    // ================================================================ caregiver connection

    public CaregiverBook getCaregivers() {
        return caregivers;
    }

    public AlertLog getAlerts() {
        return alerts;
    }

    /** Rules: name 1-40 characters, relation up to 30, phone 7-15 digits (spaces, + and - allowed), at most 5 people. */
    public Caregiver addCaregiver(String name, String relation, String phone) throws CareEaseException {
        String n = TextFile.clean(name);
        String r = TextFile.clean(relation);
        String p = TextFile.clean(phone);
        if (n.isEmpty() || n.length() > 40) {
            throw new InvalidInputException("name", "Enter a name of 1 to 40 characters.");
        }
        if (r.length() > 30) {
            throw new InvalidInputException("relation", "Keep the relationship under 30 characters.");
        }
        int digits = 0;
        for (int i = 0; i < p.length(); i++) {
            char ch = p.charAt(i);
            if (Character.isDigit(ch)) {
                digits++;
            } else if (ch != ' ' && ch != '+' && ch != '-') {
                throw new InvalidInputException("phone", "A phone number can only have digits, spaces, + and -.");
            }
        }
        if (digits < 7 || digits > 15) {
            throw new InvalidInputException("phone", "Enter a phone number with 7 to 15 digits.");
        }
        if (caregivers.isFull()) {
            throw new InvalidInputException("name", "You can save up to " + CaregiverBook.MAX + " caregivers.");
        }
        Caregiver c = caregivers.add(n, r, p);
        caregivers.save();
        record(Activity.CARE, "Added caregiver " + n);
        return c;
    }

    public void removeCaregiver(int id) throws CareEaseException {
        if (!caregivers.remove(id)) {
            throw new NotFoundException("Caregiver " + id + " was not found.");
        }
        caregivers.save();
    }

    /** The help button: always saved, and sent to every caregiver (demo outbox). */
    public EmergencyAlert reportEmergency(String note, LocalDateTime now) throws CareEaseException {
        String clean = TextFile.clean(note);
        if (clean.length() > 120) {
            clean = clean.substring(0, 120);
        }
        EmergencyAlert a = new EmergencyAlert(alerts.newId(), now.withNano(0), caregivers.names(), false, clean);
        alerts.add(a);
        alerts.save();
        record(Activity.CARE, "Asked family for help");
        return a;
    }

    /**
     * Medication acknowledgement check: a dose still not marked taken 60 minutes after its time creates one
     * missed-dose alert for the caregivers (once per reminder per day). Returns how many new alerts were made.
     */
    public int checkMissedDoses(LocalDateTime now) throws DataFileException {
        DoseEntry[] today = todaySchedule();
        int made = 0;
        for (int i = 0; i < today.length; i++) {
            DoseEntry d = today[i];
            LocalDateTime due = now.toLocalDate().atTime(d.getReminder().getTime());
            if (!d.isTaken() && due.plusMinutes(MissedDoseAlert.GRACE_MINUTES).isBefore(now)
                    && !alerts.missedAlreadySent(d.getReminder().getId(), now.toLocalDate())) {
                alerts.add(new MissedDoseAlert(alerts.newId(), now.withNano(0), caregivers.names(), false,
                        d.getReminder().getId(), d.getMedication().getName(), d.getReminder().getTime().toString()));
                made++;
            }
        }
        if (made > 0) {
            alerts.save();
        }
        return made;
    }

    /** TAKEN, MISSED (more than 60 minutes late), DUE or UPCOMING - what the caregiver sees for each dose. */
    public static String caregiverStatus(DoseEntry d, LocalTime now) {
        if (d.isTaken()) {
            return "TAKEN";
        }
        LocalTime t = d.getReminder().getTime();
        if (t.isBefore(now) && t.plusMinutes(MissedDoseAlert.GRACE_MINUTES).isBefore(now) && t.getHour() < 23) {
            return "MISSED";
        }
        return d.isDue() ? "DUE" : "UPCOMING";
    }

    public void markAlertSeen(int id) throws CareEaseException {
        CaregiverAlert a = alerts.findById(id);
        if (a == null) {
            throw new NotFoundException("Alert " + id + " was not found.");
        }
        a.markSeen();
        alerts.save();
    }

    // ================================================================ appointments, assistant, AI status

    public Appointment nextAppointment() {
        return appointments.next(LocalDateTime.now());
    }

    /** Upcoming appointments, soonest first; returns how many were put in {@code out}. */
    public int upcomingAppointments(LocalDateTime now, Appointment[] out) {
        return appointments.upcoming(now, out);
    }

    public AppointmentBook getAppointments() {
        return appointments;
    }

    public AssistantReply ask(String heard, int lang) throws CareEaseException {
        AssistantReply reply = assistant.handle(this, heard, lang);
        record(Activity.ASSISTANT, "Asked the voice assistant: " + TextFile.clean(heard));
        return reply;
    }

    public AiService getAi() {
        return ai;
    }
}
