package careease.server;

import careease.account.Account;
import careease.account.AccountService;
import careease.account.SessionTable;
import careease.core.CareEaseSystem;
import careease.exception.AuthException;
import careease.core.DemoData;
import careease.core.DoseEntry;
import careease.exception.CareEaseException;
import careease.exception.InvalidInputException;
import careease.exception.NotFoundException;
import careease.model.Appointment;
import careease.store.AppointmentBook;
import careease.calendar.CalendarFile;
import careease.care.CaregiverAlert;
import careease.care.Clinic;
import careease.care.VoiceAnswer;
import careease.report.LabReport;
import careease.care.Caregiver;
import careease.care.EmergencyCard;
import careease.care.Symptom;
import careease.store.ClinicDirectory;
import careease.model.Lang;
import careease.model.Medication;
import careease.rx.Prescription;
import careease.store.ConsultationBook;
import careease.store.RehabLog;
import careease.garden.Garden;
import careease.brain.BrainGame;
import careease.brain.BrainGames;
import careease.brain.BrainScore;
import careease.brain.BrainSession;
import careease.brain.Dice;
import careease.store.BrainLog;
import careease.garden.GardenEvent;
import careease.garden.ThoughtReflector;
import careease.model.Activity;
import careease.rehab.Exercise;
import careease.rehab.Exercises;
import careease.rehab.RehabSession;
import careease.translate.Consultation;
import careease.translate.Glossary;
import careease.translate.Phrasebook;
import careease.util.JsonBuilder;
import careease.util.Params;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Connects the React frontend to the Java backend.
 *  - /api/... : JSON endpoints. Each one calls a method on {@link CareEaseSystem}; no business logic lives here.
 *  - anything else : the built frontend (frontend/dist), so the whole app can run on one port.
 * The frontend sends form-encoded parameters (read by {@link Params}); answers are JSON built with {@link JsonBuilder}.
 * Uses only the HTTP server built into the JDK.
 */
public class WebServer {
    private static final String SESSION_COOKIE = "ce_session";

    private final AccountService accounts;
    private final File webRoot;
    /** The signed-in person's own system and account for the request being handled (null when signed out). */
    private CareEaseSystem system;
    private Account account;

    /** Sends the pop-up reminders (null when they are switched off, e.g. in the tests). */
    private final careease.push.ReminderScheduler reminders;

    public WebServer(AccountService accounts, String webRoot, careease.push.ReminderScheduler reminders) {
        this.accounts = accounts;
        this.webRoot = new File(webRoot).getAbsoluteFile();
        this.reminders = reminders;
    }

    /** Largest request body accepted: an 8 MB photo is about 11 MB once encoded as text. */
    private static final int MAX_BODY = 12 * 1024 * 1024;

    /** host 127.0.0.1 = this computer only (default); 0.0.0.0 = reachable from outside (hosting). */
    public void start(String host, int port) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(host, port), 0);
        server.createContext("/api/", this::handleApi);
        server.createContext("/", this::handleStatic);
        server.setExecutor(null); // one request at a time: the arrays are never changed by two threads at once
        server.start();
    }

    // ------------------------------------------------------------------ API

    /**
     * Requests are handled one at a time; the pop-up reminder thread takes the same lock (the AccountService)
     * before it reads anyone's medicines, so the plain arrays are never used by two threads at once.
     */
    private void handleApi(HttpExchange ex) throws IOException {
        synchronized (accounts) {
            handleApiLocked(ex);
        }
    }

    private void handleApiLocked(HttpExchange ex) throws IOException {
        try {
            byte[] raw = ex.getRequestBody().readNBytes(MAX_BODY + 1);
            if (raw.length > MAX_BODY) {
                send(ex, 413, new JsonBuilder().beginObject().field("status", 413).field("error", "TooLarge")
                        .field("message", "That is too big to send. Please use a smaller photo or shorter text.").endObject().toString());
                return;
            }
            String body = new String(raw, StandardCharsets.UTF_8);
            Params p = Params.parse(ex.getRequestURI().getRawQuery(), body);
            String path = ex.getRequestURI().getPath();
            String method = ex.getRequestMethod();
            String token = cookie(ex, SESSION_COOKIE);
            LocalDateTime now = LocalDateTime.now();
            account = accounts.accountFor(token, now);
            if (account != null && accounts.renewSession(token, now)) {
                setSession(ex, token); // keep regular visitors signed in
            }
            system = account == null ? null : accounts.systemFor(account);
            int lang = Lang.index(p.get("lang", "en"));
            if (path.equals("/api/calendar.ics")) {
                // today's to-do as a phone calendar file: the phone pops up each medicine time and visit
                if (system == null) {
                    throw new AuthException("Please sign in to use CareEase.");
                }
                sendCalendar(ex, CalendarFile.build(system, "u" + account.getId(), null, lang, now));
                return;
            }
            if (path.startsWith("/api/family/") && path.endsWith("/calendar.ics")) {
                // the same reminders for a family carer's phone, opened with their private family link
                String[] fseg = path.substring("/api/family/".length()).split("/");
                careease.account.FamilyAccess fa = accounts.openFamily(fseg[0]);
                sendCalendar(ex, CalendarFile.build(fa.getSystem(), "u" + fa.getAccount().getId() + "-f" + fa.getCaregiver().getId(),
                        fa.getSystem().getProfile().getDisplayName(), lang, now));
                return;
            }
            String json;
            if (path.startsWith("/api/auth/")) {
                json = auth(ex, path.substring("/api/auth/".length()), method, p, token, now);
            } else if (path.startsWith("/api/family/")) {
                // the caregiver site: opened with a private family link, never with the family member's own sign-in
                account = null;
                system = null;
                json = family(ex, path.substring("/api/family/".length()).split("/"), method, p, now);
            } else {
                if (system == null && !isPublic(path)) {
                    throw new AuthException("Please sign in to use CareEase.");
                }
                json = route(method, path, p);
            }
            send(ex, json == null ? 204 : 200, json);
        } catch (CareEaseException e) {
            JsonBuilder j = new JsonBuilder().beginObject().field("status", e.getHttpStatus())
                    .field("error", e.getType()).field("message", e.getMessage());
            if (e.getField() != null) {
                j.key("fields").beginObject().field(e.getField(), e.getMessage()).endObject();
            }
            send(ex, e.getHttpStatus(), j.endObject().toString());
        } catch (Exception e) {
            e.printStackTrace();
            send(ex, 500, new JsonBuilder().beginObject().field("status", 500).field("error", "InternalError")
                    .field("message", "Something went wrong on our side. Please try again.").endObject().toString());
        } finally {
            // requests are handled one at a time, so these two fields always belong to the current request only
            system = null;
            account = null;
        }
    }

    /** What works before signing in: the landing page's live demo, the impact page and the server status. */
    private static boolean isPublic(String path) {
        return path.equals("/api/system/status") || path.equals("/api/system")
                || path.equals("/api/impact")
                || path.equals("/api/reports/sample") || path.equals("/api/reports/preview")
                || path.equals("/api/accessibility/languages") || path.startsWith("/api/family/");
    }

    /** /api/auth/... - create an account, sign in, sign out, who am I. */
    private String auth(HttpExchange ex, String part, String method, Params p, String token, LocalDateTime now)
            throws CareEaseException {
        boolean post = method.equals("POST");
        if (part.equals("signup") && post) {
            Account a = accounts.signUp(p.get("username", ""), p.get("password", ""));
            setSession(ex, accounts.startSession(a, now));
            return meJson(a);
        }
        if (part.equals("signin") && post) {
            Account a = accounts.signIn(p.get("username", ""), p.get("password", ""), now);
            accounts.signOut(token);
            setSession(ex, accounts.startSession(a, now));
            return meJson(a);
        }
        if (part.equals("signout") && post) {
            accounts.signOut(token);
            ex.getResponseHeaders().add("Set-Cookie", SESSION_COOKIE + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" + secure(ex));
            return meJson(null);
        }
        if (part.equals("me")) {
            return meJson(account);
        }
        throw new NotFoundException("Unknown sign-in request");
    }

    private String meJson(Account a) {
        JsonBuilder j = new JsonBuilder().beginObject().field("signedIn", a != null);
        if (a != null) {
            j.field("username", a.getUsername()).field("createdOn", a.getCreatedOn());
        }
        return j.field("storageMayReset", AccountService.storageMayReset()).endObject().toString();
    }

    private void setSession(HttpExchange ex, String token) {
        ex.getResponseHeaders().add("Set-Cookie", SESSION_COOKIE + "=" + token + "; Path=/; HttpOnly; SameSite=Lax; Max-Age="
                + (SessionTable.DAYS * 24 * 3600) + secure(ex));
    }

    /** Behind https hosting (the proxy says so) the cookie is only ever sent over https. */
    private static String secure(HttpExchange ex) {
        String proto = ex.getRequestHeaders().getFirst("X-Forwarded-Proto");
        return proto != null && proto.equalsIgnoreCase("https") ? "; Secure" : "";
    }

    private static String cookie(HttpExchange ex, String name) {
        String header = ex.getRequestHeaders().getFirst("Cookie");
        if (header == null) {
            return null;
        }
        String[] parts = header.split(";");
        for (int i = 0; i < parts.length; i++) {
            String part = parts[i].trim();
            if (part.startsWith(name + "=")) {
                return part.substring(name.length() + 1);
            }
        }
        return null;
    }

    private String route(String method, String path, Params p) throws CareEaseException {
        String[] seg = path.substring("/api/".length()).split("/");
        boolean get = method.equals("GET");
        boolean post = method.equals("POST") || method.equals("PUT");
        boolean delete = method.equals("DELETE");
        String area = seg[0];
        int lang = Lang.index(p.get("lang", system == null ? "en" : system.getProfile().getLanguage()));

        switch (area) {
            case "system":
                return system == null ? Json.publicStatus(accounts.getPublicAi(), accounts.isDemo())
                        : Json.status(system, account.getUsername());
            case "dashboard":
                return Json.dashboard(system);
            case "users":
                if (post) {
                    if (p.has("displayName")) {
                        system.rename(p.require("displayName"));
                    }
                    if (p.getBool("consent")) {
                        system.giveConsent();
                    }
                }
                return new JsonBuilder().beginObject().field("id", 1).field("displayName", system.getProfile().getDisplayName())
                        .field("consentedOn", system.getProfile().getConsentedOn()).endObject().toString();
            case "accessibility":
                if (seg.length > 1 && seg[1].equals("languages")) {
                    return Json.languages();
                }
                if (post) {
                    system.updatePreferences(p.getBool("elderlyMode"), p.getBool("highContrast"), p.getBool("voiceMode"),
                            p.getBool("reduceMotion"), p.require("language"));
                    if (p.has("darkMode") || p.has("aiAllowed")) {
                        system.updateLookAndPrivacy(p.getBool("darkMode"),
                                p.has("aiAllowed") ? p.getBool("aiAllowed") : system.getProfile().isAiAllowed());
                    }
                }
                JsonBuilder pj = new JsonBuilder();
                system.getProfile().preferencesJson(pj);
                return pj.toString();
            case "activities":
                return Json.activities(system, Math.max(1, Math.min(50, p.getInt("limit", 10))));
            case "medications":
                return medications(seg, get, post, delete, p);
            case "prescriptions":
                return prescriptions(seg, get, post, p, lang);
            case "translate":
                return translate(seg, post, p, lang);
            case "consultations":
                return consultations(seg, get, post, delete, p, lang);
            case "rehab":
                return rehab(seg, post, p, lang);
            case "brain":
                return brain(seg, post, p, lang);
            case "food":
                return food(seg, post, delete, p, lang);
            case "push":
                return push(seg, post, p, lang);
            case "garden":
                return garden(seg, post, delete, p, lang);
            case "assistant":
                return system.ask(p.require("text"), lang).toJson(p.get("text"));
            case "triage":
                if (post) {
                    String csv = p.get("symptoms", "").trim();
                    String[] chosen = csv.isEmpty() ? new String[0] : csv.split(",");
                    JsonBuilder tj = new JsonBuilder();
                    system.triage(chosen, p.getInt("days", 0), p.getBool("worse"), lang).toJson(tj, lang);
                    return tj.toString();
                }
                JsonBuilder sj = new JsonBuilder();
                careease.care.Triage.symptomsJson(sj, lang);
                return sj.toString();
            case "clinics":
                return clinics(seg, p, Lang.CODES[lang]);
            case "booking":
                if (!post) {
                    throw new NotFoundException("Use POST to book");
                }
                if (seg.length == 2 && seg[1].equals("answer")) {
                    VoiceAnswer va = VoiceAnswer.parse(p.get("text", ""), p.getBool("number"));
                    return new JsonBuilder().beginObject().field("answer", va.getKind()).field("number", va.getNumber())
                            .endObject().toString();
                }
                return booking(p);
            case "reports":
                return reports(seg, get, post, delete, p, lang);
            case "impact":
                return careease.impact.Impact.json(system, p.getInt("people", 10000), lang);
            case "emergency":
                return emergency(seg, post, p, lang);
            case "caregiver":
                return caregiver(seg, get, post, delete, p, lang);
            case "appointments":
                if (seg.length == 2 && seg[1].equals("upcoming")) {
                    Appointment[] up = new Appointment[AppointmentBook.MAX];
                    java.time.LocalDateTime from = p.getBool("fromToday")
                            ? java.time.LocalDate.now().atStartOfDay() : java.time.LocalDateTime.now();
                    int n = system.upcomingAppointments(from, up);
                    JsonBuilder uj = new JsonBuilder().beginArray();
                    for (int i = 0; i < n; i++) {
                        up[i].toJson(uj);
                    }
                    return uj.endArray().toString();
                }
                Appointment a = system.nextAppointment();
                if (a == null) {
                    return "null";
                }
                JsonBuilder aj = new JsonBuilder();
                a.toJson(aj);
                return aj.toString();
            default:
                throw new NotFoundException("Unknown API endpoint: " + path);
        }
    }

    private String medications(String[] seg, boolean get, boolean post, boolean delete, Params p) throws CareEaseException {
        if (seg.length == 1 && get) {
            return Json.medications(system);
        }
        if (seg.length == 1 && post) {
            // reminder times arrive as time0..time5 with matching label0..label5
            String[] times = new String[Medication.MAX_REMINDERS + 1];
            String[] labels = new String[Medication.MAX_REMINDERS + 1];
            int n = 0;
            for (int i = 0; i <= Medication.MAX_REMINDERS; i++) {
                String t = p.get("time" + i);
                if (t != null && !t.isBlank()) {
                    times[n] = t;
                    labels[n] = p.get("label" + i, "");
                    n++;
                }
            }
            Medication m = system.addMedication(p.get("name", ""), p.get("dosage", ""), p.get("instructions", ""),
                    times, labels, n, p.get("source", "MANUAL").equals("PRESCRIPTION") ? "PRESCRIPTION" : "MANUAL");
            JsonBuilder j = new JsonBuilder();
            m.toJson(j, LocalDate.now());
            return j.toString();
        }
        if (seg.length == 2 && delete) {
            system.deleteMedication(parseId(seg[1]));
            return null;
        }
        if (seg.length == 3 && seg[1].equals("schedule") && seg[2].equals("today")) {
            return Json.schedule(system.todaySchedule());
        }
        if (seg.length == 4 && seg[1].equals("reminders") && seg[3].equals("taken") && (post || delete)) {
            DoseEntry d = system.markTaken(parseId(seg[2]), post);
            JsonBuilder j = new JsonBuilder();
            d.toJson(j);
            return j.toString();
        }
        throw new NotFoundException("Unknown medications request");
    }

    private String prescriptions(String[] seg, boolean get, boolean post, Params p, int lang) throws CareEaseException {
        if (seg.length == 1 && get) {
            return Json.prescriptionList(system, lang);
        }
        if (seg.length == 2 && seg[1].equals("sample")) {
            return new JsonBuilder().beginObject().field("text", DemoData.SAMPLE_PRESCRIPTION).endObject().toString();
        }
        if (seg.length == 2 && seg[1].equals("scan") && post) {
            Prescription rx;
            if (p.get("image") != null && !p.get("image").isEmpty()) {
                rx = system.scanImage(p.get("image"), lang);
            } else {
                String source = p.getBool("sample") ? Prescription.SAMPLE : Prescription.TEXT;
                rx = system.scanText(p.get("text", ""), source, lang);
            }
            return Json.prescription(rx, lang, system.getAi().isLive());
        }
        if (seg.length == 2 && seg[1].equals("latest")) {
            Prescription rx = system.latestPrescription();
            return rx == null ? "null" : Json.prescription(rx, lang, system.getAi().isLive());
        }
        if (seg.length == 2 && get) {
            return Json.prescription(system.findPrescription(parseId(seg[1])), lang, system.getAi().isLive());
        }
        throw new NotFoundException("Unknown prescriptions request");
    }

    /** /translate/phrases, /translate/terms, POST /translate/terms/explain */
    private String translate(String[] seg, boolean post, Params p, int lang) throws CareEaseException {
        if (seg.length == 2 && seg[1].equals("phrases")) {
            JsonBuilder j = new JsonBuilder().beginObject().key("phrases").beginArray();
            for (int i = 0; i < Phrasebook.size(); i++) {
                Phrasebook.get(i).toJson(j);
            }
            j.endArray().key("demoScript").beginArray();
            for (int i = 0; i < Phrasebook.DEMO_SCRIPT.length; i++) {
                j.value(Phrasebook.DEMO_SCRIPT[i]);
            }
            return j.endArray().endObject().toString();
        }
        if (seg.length == 2 && seg[1].equals("terms")) {
            JsonBuilder j = new JsonBuilder().beginArray();
            for (int i = 0; i < Glossary.size(); i++) {
                Glossary.get(i).toJson(j, lang);
            }
            return j.endArray().toString();
        }
        if (seg.length == 3 && seg[1].equals("terms") && seg[2].equals("explain") && post) {
            JsonBuilder j = new JsonBuilder();
            system.explainTerms(p.get("text", ""), lang).toJson(j, lang, system.getAi().isLive());
            return j.toString();
        }
        throw new NotFoundException("Unknown translate request");
    }

    /** Translated doctor visits and their sentences. */
    private String consultations(String[] seg, boolean get, boolean post, boolean delete, Params p, int lang)
            throws CareEaseException {
        if (seg.length == 1 && get) {
            JsonBuilder j = new JsonBuilder().beginArray();
            ConsultationBook book = system.getConsultations();
            for (int i = 0; i < Math.min(10, book.size()); i++) {
                book.newest(i).toJson(j, false);
            }
            return j.endArray().toString();
        }
        if (seg.length == 1 && post) {
            JsonBuilder j = new JsonBuilder();
            system.startConsultation(p.require("doctorLang"), p.require("patientLang")).toJson(j, true);
            return j.toString();
        }
        int id = parseId(seg[1]);
        if (seg.length == 2 && get) {
            JsonBuilder j = new JsonBuilder();
            system.findConsultation(id).toJson(j, true);
            return j.toString();
        }
        if (seg.length == 2 && delete) {
            system.deleteConsultation(id);
            return null;
        }
        if (seg.length == 3 && seg[2].equals("utterances") && post) {
            JsonBuilder j = new JsonBuilder();
            system.say(id, p.require("speaker"), p.get("text", "")).toJson(j);
            return j.toString();
        }
        if (seg.length == 4 && seg[2].equals("utterances") && seg[3].equals("last") && delete) {
            system.undoLast(id);
            return null;
        }
        if (seg.length >= 3 && seg[2].equals("summary")) {
            Consultation c = seg.length == 4 && seg[3].equals("ai") && post
                    ? system.writeAiSummary(id, lang) : system.findConsultation(id);
            JsonBuilder j = new JsonBuilder();
            system.getSummarizer().toJson(c, lang, system.getAi().isLive(), j);
            return j.toString();
        }
        throw new NotFoundException("Unknown consultations request");
    }

    /** /rehab/exercises, /rehab/sessions, POST /rehab/start, /rehab/frame, /rehab/finish */
    /**
     * /api/brain... - brain games. GET /brain (games, levels, stars, streak), POST /brain/start {game, level?},
     * POST /brain/answer {choice}. Java makes every question, checks every answer and saves the score.
     */
    private String brain(String[] seg, boolean post, Params p, int lang) throws CareEaseException {
        String action = seg.length > 1 ? seg[1] : "";
        if (!post && action.isEmpty()) {
            BrainLog log = system.getBrainLog();
            java.time.LocalDate today = java.time.LocalDate.now();
            JsonBuilder j = new JsonBuilder().beginObject().field("gamesToday", log.countOn(today))
                    .field("streak", log.streak(today)).key("games").beginArray();
            for (int i = 0; i < BrainGames.size(); i++) {
                BrainGame g = BrainGames.get(i);
                BrainScore last = log.lastOf(g.key());
                j.beginObject().field("key", g.key()).field("name", g.name(lang)).field("skill", g.skill(lang))
                        .field("level", log.suggestedLevel(g.key())).field("best", log.bestStars(g.key()))
                        .field("lastStars", last == null ? 0 : last.stars()).endObject();
            }
            return j.endArray().endObject().toString();
        }
        if (post && action.equals("start")) {
            BrainSession b = system.startBrain(p.require("game"), p.getInt("level", 0), new Dice(System.nanoTime()));
            JsonBuilder j = new JsonBuilder();
            b.toJson(j, lang);
            return j.toString();
        }
        if (post && action.equals("answer")) {
            BrainSession b = system.getActiveBrain();
            if (b == null) {
                throw new NotFoundException("No brain game is running.");
            }
            int right = b.currentRound().getAnswer();
            int choice = p.getInt("choice", -1);
            BrainScore score = system.answerBrain(choice);
            JsonBuilder j = new JsonBuilder().beginObject().field("correct", choice == right).field("answer", right)
                    .field("finished", score != null);
            if (score == null) {
                j.key("next");
                b.toJson(j, lang);
            } else {
                j.key("score");
                score.toJson(j);
                j.field("nextLevel", system.getBrainLog().suggestedLevel(score.getGameKey()));
            }
            return j.endObject().toString();
        }
        throw new NotFoundException("Unknown brain game request");
    }

    private String rehab(String[] seg, boolean post, Params p, int lang) throws CareEaseException {
        String action = seg.length > 1 ? seg[1] : "";
        if (action.equals("exercises")) {
            JsonBuilder j = new JsonBuilder().beginArray();
            for (int i = 0; i < Exercises.size(); i++) {
                Exercises.get(i).toJson(j, lang);
            }
            return j.endArray().toString();
        }
        if (action.equals("sessions")) {
            RehabLog log = system.getRehabLog();
            JsonBuilder j = new JsonBuilder().beginObject()
                    .field("thisWeek", system.countThisWeek(Activity.REHAB))
                    .field("weeklyGoal", CareEaseSystem.REHAB_WEEKLY_GOAL).key("sessions").beginArray();
            for (int i = 0; i < Math.min(20, log.size()); i++) {
                RehabSession s = log.newest(i);
                Exercise ex = Exercises.byKey(s.getExerciseKey());
                s.toJson(j, ex == null ? s.getExerciseKey() : ex.name(lang));
            }
            return j.endArray().endObject().toString();
        }
        if (action.equals("start") && post) {
            JsonBuilder j = new JsonBuilder();
            system.startRehab(p.require("exercise"), p.getInt("targetReps", 10), parseDouble(p.require("targetAngle"), "targetAngle"),
                    parseDouble(p.get("aspect", "1.333"), "aspect"), p.getBool("simulated")).toJson(j, lang);
            return j.toString();
        }
        if (action.equals("frame") && post) {
            long t;
            try {
                t = Long.parseLong(p.require("t"));
            } catch (NumberFormatException e) {
                throw new InvalidInputException("t", "The frame time is not a number.");
            }
            JsonBuilder j = new JsonBuilder();
            system.rehabFrame(p.require("p"), t).toJson(j, lang);
            return j.toString();
        }
        if (action.equals("finish") && post) {
            String exerciseKey = system.getActiveRehab() == null ? null : system.getActiveRehab().getExercise().key();
            RehabSession s = system.finishRehab();
            if (s == null) {
                return "null";
            }
            JsonBuilder j = new JsonBuilder();
            s.toJson(j, Exercises.byKey(exerciseKey).name(lang));
            return j.toString();
        }
        throw new NotFoundException("Unknown rehab request");
    }

    /**
     * /api/push... - pop-up reminders on this device. GET /push/key (the server's public key and how many devices
     * are on), POST /push/subscribe (endpoint, p256dh, auth, zone), POST /push/unsubscribe (endpoint), POST /push/test.
     */
    private String push(String[] seg, boolean post, Params p, int lang) throws CareEaseException {
        if (reminders == null) {
            throw new NotFoundException("Pop-up reminders are not switched on for this server.");
        }
        String action = seg.length > 1 ? seg[1] : "";
        careease.store.PushBook book = reminders.getBook();
        int sent = -1;
        if (action.equals("subscribe") && post) {
            book.put(careease.push.PushSubscription.create(account.getId(), p.require("endpoint"), p.require("p256dh"),
                    p.require("auth"), lang, p.get("zone", "")));
            book.save();
        } else if (action.equals("unsubscribe") && post) {
            if (book.remove(p.require("endpoint"))) {
                book.save();
            }
        } else if (action.equals("test") && post) {
            sent = reminders.sendTest(account.getId(), lang);
        } else if (!action.equals("key")) {
            throw new NotFoundException("Unknown pop-up reminder request");
        }
        JsonBuilder j = new JsonBuilder().beginObject().field("publicKey", reminders.getKeys().publicText())
                .field("devices", book.countFor(account.getId()));
        if (sent >= 0) {
            j.field("sent", sent);
        }
        return j.endObject().toString();
    }

    /**
     * /api/food... - Healthy Kitchen. GET /food/recipes?people=2 (recipes, tags, meals), GET /food/plan,
     * POST /food/plan (day, slot, recipe), DELETE /food/plan/{day}/{slot}, DELETE /food/plan (clear the week),
     * POST /food/plan/auto (fill the empty meals), GET /food/shopping?people=2, POST /food/cooked (recipe).
     */
    private String food(String[] seg, boolean post, boolean delete, Params p, int lang) throws CareEaseException {
        String action = seg.length > 1 ? seg[1] : "";
        String conditions = system.healthConditions();
        String allergies = system.allergyNotes();
        if (action.equals("recipes")) {
            int people = Math.max(1, Math.min(8, p.getInt("people", careease.food.Recipe.SERVES)));
            JsonBuilder j = new JsonBuilder().beginObject()
                    .field("healthNotes", conditions != null && !conditions.isBlank())
                    .field("allergyNotes", allergies != null && !allergies.isBlank()).key("tags").beginArray();
            for (int i = 0; i < careease.food.FoodTags.size(); i++) {
                careease.food.FoodTags.get(i).toJson(j, lang, conditions);
            }
            j.endArray().key("slots").beginArray();
            for (int i = 0; i < careease.food.MealSlots.size(); i++) {
                careease.food.MealSlots.get(i).toJson(j, lang);
            }
            // the person's own medicines, so a dish can say how its food and their medicine get on
            careease.store.MedicationBook meds = system.getMedications();
            String[] medNames = new String[meds.size()];
            for (int i = 0; i < meds.size(); i++) {
                medNames[i] = meds.get(i).getName();
            }
            j.endArray().field("medicines", meds.size()).key("recipes").beginArray();
            for (int i = 0; i < careease.food.RecipeBook.size(); i++) {
                careease.food.RecipeBook.get(i).toJson(j, lang, conditions, allergies, people, medNames, meds.size());
            }
            return j.endArray().endObject().toString();
        }
        if (action.equals("cooked") && post) {
            int week = system.cooked(p.require("recipe"));
            return new JsonBuilder().beginObject().field("cookedThisWeek", week).endObject().toString();
        }
        if (action.equals("shopping")) {
            int people = p.getInt("people", careease.food.Recipe.SERVES);
            JsonBuilder j = new JsonBuilder();
            system.shoppingList(people).toJson(j, lang, people);
            return j.toString();
        }
        if (action.equals("plan")) {
            if (post && seg.length == 3 && seg[2].equals("auto")) {
                system.autoPlanMeals();
            } else if (post) {
                system.planMeal(p.getInt("day", -1), p.require("slot"), p.require("recipe"));
            } else if (delete && seg.length == 4) {
                system.removeMeal(parseId(seg[2]), seg[3]);
            } else if (delete) {
                system.clearMealPlan();
            }
            careease.store.MealPlan plan = system.getMealPlan();
            JsonBuilder j = new JsonBuilder().beginObject().field("filled", plan.filledCount())
                    .field("cookedThisWeek", system.cookedThisWeek()).key("days").beginArray();
            for (int d = 0; d < careease.store.MealPlan.DAYS; d++) {
                j.beginArray();
                for (int s = 0; s < careease.food.MealSlots.size(); s++) {
                    if (plan.get(d, s) == null) {
                        j.nullValue();
                    } else {
                        j.value(plan.get(d, s));
                    }
                }
                j.endArray();
            }
            return j.endArray().endObject().toString();
        }
        if (action.equals("meal") && post && seg.length == 3 && seg[2].equals("photo")) {
            // the AI only names the foods it sees; the person confirms them before Java checks the meal
            careease.food.MealCheck seen = system.identifyMeal(p.require("image"));
            JsonBuilder j = new JsonBuilder().beginObject().field("ai", true).key("foods").beginArray();
            for (int i = 0; i < seen.size(); i++) {
                j.value(seen.food(i).key());
            }
            return j.endArray().endObject().toString();
        }
        if (action.equals("meal") && post) {
            careease.food.MealCheck m = system.checkMeal(p.require("foods"));
            JsonBuilder j = new JsonBuilder();
            m.toJson(j, lang);
            return j.toString();
        }
        if (action.equals("meals")) {
            if (delete && seg.length == 3) {
                system.deleteMealCheck(parseId(seg[2]));
            }
            JsonBuilder j = new JsonBuilder().beginObject().key("catalog").beginArray();
            for (int i = 0; i < careease.food.MealFoods.size(); i++) {
                careease.food.MealFoods.get(i).toJson(j, lang);
            }
            j.endArray().key("history").beginArray();
            careease.store.MealCheckLog log = system.getMealChecks();
            for (int i = 0; i < Math.min(log.size(), 14); i++) {
                log.newest(i).toJson(j);
            }
            return j.endArray().endObject().toString();
        }
        throw new NotFoundException("Unknown kitchen request");
    }

    /**
     * /api/garden... - MindGarden. GET /garden, GET /garden/journey, GET /garden/keepsakes, POST /garden/checkin,
     * /breathing, /thought/reflect, /thought, /challenge, /plant, /water, /unlock, /decoration, /memories,
     * DELETE /garden/keepsakes/{id} and /garden/entries/{id}. Actions answer with the whole garden plus an "event".
     */
    private String garden(String[] seg, boolean post, boolean delete, Params p, int lang) throws CareEaseException {
        String action = seg.length > 1 ? seg[1] : "";
        GardenEvent event = null;
        if (delete && seg.length == 3 && action.equals("keepsakes")) {
            system.deleteKeepsake(parseId(seg[2]));
            return keepsakesJson();
        } else if (delete && seg.length == 3 && action.equals("entries")) {
            system.deleteGardenEntry(parseId(seg[2]));
            return journeyJson(lang);
        } else if (!post && action.equals("journey")) {
            return journeyJson(lang);
        } else if (!post && action.equals("keepsakes")) {
            return keepsakesJson();
        } else if (post && action.equals("thought") && seg.length == 3 && seg[2].equals("reflect")) {
            String text = p.get("text", "");
            String ai = system.reflectOnThought(text, lang);
            JsonBuilder j = new JsonBuilder();
            ThoughtReflector.toJson(text.trim(), lang, ai, j);
            return j.toString();
        } else if (post && action.equals("checkin")) {
            event = system.gardenCheckIn(p.require("emotion"), p.get("note", ""), lang);
        } else if (post && action.equals("breathing")) {
            event = system.gardenBreathe(p.getInt("inhale", 4), p.getInt("exhale", 4), p.getInt("cycles", 0), lang);
        } else if (post && action.equals("thought")) {
            event = system.finishThought(p.get("text", ""), p.require("choice"), "true".equals(p.get("reflected", "false")), lang);
        } else if (post && action.equals("challenge")) {
            event = system.completeChallenge(lang);
        } else if (post && action.equals("plant")) {
            event = system.plantSeed(p.require("kind"), lang);
        } else if (post && action.equals("water")) {
            event = system.waterPlant(p.getInt("plant", -1), lang);
        } else if (post && action.equals("unlock")) {
            event = system.unlockKind(p.require("kind"), lang);
        } else if (post && action.equals("decoration")) {
            system.showDecoration(p.require("key"), "true".equals(p.get("shown", "true")));
        } else if (post && action.equals("memories")) {
            event = system.addMemory(p.get("text", ""), p.get("shape", "STONE"), lang);
        } else if (!action.isEmpty() || post || delete) {
            throw new NotFoundException("Unknown garden request");
        }
        JsonBuilder j = new JsonBuilder();
        // the browser sends its local hour (Milo is sleepy late at night); otherwise the server clock is used
        int hour = p.getInt("hour", -1);
        if (hour < 0 || hour > 23) {
            hour = java.time.LocalTime.now().getHour();
        }
        Garden.toJson(system.getJournal(), system.getPlot(), system.getKeepsakes(), LocalDate.now(), hour, lang, event, j);
        return j.toString();
    }

    private String journeyJson(int lang) {
        JsonBuilder j = new JsonBuilder();
        Garden.journeyJson(system.getJournal(), system.getPlot(), system.getKeepsakes(), LocalDate.now(), lang, j);
        return j.toString();
    }

    /** Every Garden Memory and kept thought, oldest first (the memory book reads them in order). */
    private String keepsakesJson() {
        JsonBuilder j = new JsonBuilder().beginArray();
        for (int i = 0; i < system.getKeepsakes().size(); i++) {
            system.getKeepsakes().get(i).toJson(j);
        }
        return j.endArray().toString();
    }

    /** /api/reports... - the medical report explainer. */
    private String reports(String[] seg, boolean get, boolean post, boolean delete, Params p, int lang) throws CareEaseException {
        // sample and preview are public (Try it live), so nobody may be signed in yet: ask about AI only when needed
        if (seg.length == 1 && get) {
            JsonBuilder j = new JsonBuilder().beginArray();
            for (int i = 0; i < system.getLabReports().size(); i++) {
                system.getLabReports().newest(i).summaryJson(j);
            }
            return j.endArray().toString();
        }
        if (seg.length == 2 && seg[1].equals("sample")) {
            return new JsonBuilder().beginObject().field("text", DemoData.SAMPLE_LAB_REPORT).endObject().toString();
        }
        if (seg.length == 2 && seg[1].equals("preview") && post) {
            // the "Try it live" stage: same Java reading as /explain, but nothing is saved and no AI is called,
            // so it is instant, works offline and never adds a fake report to the person's own history
            String text = p.getBool("sample") ? DemoData.SAMPLE_LAB_REPORT : p.get("text", "");
            JsonBuilder j = new JsonBuilder();
            CareEaseSystem.previewReport(text, lang).toJson(j, lang, false);
            return j.toString();
        }
        if (seg.length == 2 && seg[1].equals("explain") && post) {
            LabReport r;
            if (p.get("image") != null && !p.get("image").isEmpty()) {
                r = system.explainReportImage(p.get("image"), lang);
            } else {
                r = system.explainReport(p.get("text", ""), p.getBool("sample") ? LabReport.SAMPLE : LabReport.TEXT, lang);
            }
            JsonBuilder j = new JsonBuilder();
            r.toJson(j, lang, system.getAi().isLive());
            return j.toString();
        }
        if (seg.length == 2 && delete) {
            system.deleteReport(parseId(seg[1]));
            return null;
        }
        if (seg.length == 2 && get) {
            JsonBuilder j = new JsonBuilder();
            system.findReport(parseId(seg[1])).toJson(j, lang, system.getAi().isLive());
            return j.toString();
        }
        throw new NotFoundException("Unknown reports request");
    }

    /** /api/emergency... - Emergency Mode: the card (in the person's and the responder's language) and the family alert. */
    private String emergency(String[] seg, boolean post, Params p, int lang) throws CareEaseException {
        String part = seg.length > 1 ? seg[1] : "";
        if (post && part.equals("card")) {
            system.saveEmergencyCard(p.get("preferredLanguage", "en"), p.get("communication", ""), p.get("conditions", ""),
                    p.get("allergies", ""), p.get("bloodType", ""), p.get("notes", ""), p.getBool("shareMedicines"));
        } else if (post && part.equals("symptoms")) {
            system.setSymptoms(p.get("symptoms", ""), LocalDateTime.now());
        } else if (post && part.equals("open")) {
            system.openEmergencyMode();
        } else if (post && part.equals("alert")) {
            system.alertFamilyFromEmergencyMode(LocalDateTime.now());
        } else if (!part.isEmpty()) {
            throw new NotFoundException("Unknown emergency request");
        }
        EmergencyCard card = system.getEmergencyCard();
        int responder = Lang.index(p.get("for", "en"));
        Caregiver contact = system.emergencyContact();
        Medication[] meds = new Medication[50];
        int n = system.medicinesForCard(meds);
        String name = system.getProfile().getDisplayName();
        JsonBuilder j = new JsonBuilder().beginObject().field("emergencyNumber", "999").field("patientName", name);
        j.key("contact");
        if (contact == null) {
            j.nullValue();
        } else {
            contact.toJson(j);
        }
        j.key("stored");
        card.storedJson(j);
        j.key("mine");
        card.cardJson(j, card.getPreferredLanguage(), name, contact, meds, n);
        j.key("responder");
        card.cardJson(j, responder, name, contact, meds, n);
        j.key("symptomOptions").beginArray();
        for (int i = 0; i < Symptom.KEYS.length; i++) {
            j.beginObject().field("key", Symptom.KEYS[i]).field("name", Symptom.name(i, lang))
                    .field("selected", card.hasSymptom(i)).endObject();
        }
        return j.endArray().endObject().toString();
    }

    /** /api/clinics, /api/clinics/{id}/slots, /api/booking - the guided "see a doctor" task. */
    private String clinics(String[] seg, Params p, String langCode) throws CareEaseException {
        if (seg.length == 1) {
            boolean located = p.get("lat") != null && p.get("lon") != null;
            double lat = located ? parseDouble(p.get("lat"), "lat") : CareEaseSystem.DEFAULT_LAT;
            double lon = located ? parseDouble(p.get("lon"), "lon") : CareEaseSystem.DEFAULT_LON;
            Clinic[] found = new Clinic[ClinicDirectory.MAX];
            double[] km = new double[ClinicDirectory.MAX];
            int n = system.clinicsFor(lat, lon, langCode, found, km);
            JsonBuilder j = new JsonBuilder().beginObject().field("usedYourLocation", located)
                    .field("note", "Demo directory: these clinics are fictional examples, not real places.")
                    .key("clinics").beginArray();
            for (int i = 0; i < n; i++) {
                found[i].toJson(j, km[i], langCode);
            }
            return j.endArray().endObject().toString();
        }
        if (seg.length == 3 && seg[2].equals("slots")) {
            Clinic c = system.findClinic(parseId(seg[1]));
            LocalDateTime[] slots = new LocalDateTime[200];
            int n = system.freeSlots(c.getId(), LocalDateTime.now(), slots);
            JsonBuilder j = new JsonBuilder().beginObject().field("clinicId", c.getId()).field("clinicName", c.getName())
                    .key("slots").beginArray();
            for (int i = 0; i < n; i++) {
                j.value(slots[i].toString());
            }
            return j.endArray().endObject().toString();
        }
        throw new NotFoundException("Unknown clinics request");
    }

    private String booking(Params p) throws CareEaseException {
        Appointment a = system.bookAppointment(parseId(p.require("clinicId")), p.require("slot"), p.require("reason"),
                p.getBool("notify"), LocalDateTime.now());
        JsonBuilder j = new JsonBuilder().beginObject().key("appointment");
        a.toJson(j);
        return j.field("caregiversNotified", p.getBool("notify") && system.getCaregivers().size() > 0)
                .field("notifiedNames", system.getCaregivers().names()).endObject().toString();
    }

    /** /api/caregiver... - what the family sees, plus the help button. */
    private String caregiver(String[] seg, boolean get, boolean post, boolean delete, Params p, int lang) throws CareEaseException {
        String part = seg.length > 1 ? seg[1] : "";
        if (part.equals("people") && seg.length == 2 && post) {
            system.addCaregiver(p.get("name", ""), p.get("relation", ""), p.get("phone", ""));
        } else if (part.equals("people") && seg.length == 3 && delete) {
            accounts.removeFamilyLink(account, parseId(seg[2])); // their family link stops working too
            system.removeCaregiver(parseId(seg[2]));
        } else if (part.equals("people") && seg.length == 4 && seg[3].equals("link") && post) {
            accounts.createFamilyLink(account, parseId(seg[2]));
        } else if (part.equals("people") && seg.length == 4 && seg[3].equals("link") && delete) {
            accounts.removeFamilyLink(account, parseId(seg[2]));
        } else if (part.equals("emergency") && post) {
            system.reportEmergency(p.get("note", ""), LocalDateTime.now());
        } else if (part.equals("alerts") && seg.length == 4 && seg[3].equals("seen") && post) {
            system.markAlertSeen(parseId(seg[2]));
        } else if (!part.isEmpty() || !get) {
            throw new NotFoundException("Unknown caregiver request");
        }
        LocalDateTime now = LocalDateTime.now();
        system.checkMissedDoses(now);
        String patient = system.getProfile().getDisplayName();
        JsonBuilder j = new JsonBuilder().beginObject().field("patientName", patient)
                .field("channel", CaregiverAlert.CHANNEL)
                .field("note", "Demo outbox: messages are saved here for the family view. No SMS or WhatsApp is actually sent.")
                .key("caregivers").beginArray();
        for (int i = 0; i < system.getCaregivers().size(); i++) {
            system.getCaregivers().get(i).toJson(j);
        }
        j.endArray().key("doses").beginArray();
        DoseEntry[] doses = system.todaySchedule();
        for (int i = 0; i < doses.length; i++) {
            DoseEntry d = doses[i];
            j.beginObject().field("reminderId", d.getReminder().getId()).field("medicationName", d.getMedication().getName())
                    .field("time", d.getReminder().getTime().toString())
                    .field("caregiverStatus", CareEaseSystem.caregiverStatus(d, now.toLocalTime())).endObject();
        }
        j.endArray().field("unseen", system.getAlerts().unseen()).key("alerts").beginArray();
        int shown = Math.min(30, system.getAlerts().size());
        for (int i = 0; i < shown; i++) {
            system.getAlerts().newest(i).toJson(j, patient, lang);
        }
        return j.endArray().endObject().toString();
    }

    /**
     * /api/family/... - the caregiver site. "code" turns a typed code into the family link; everything else starts
     * with the link: GET shows the family view, POST alerts/{id}/seen ticks an alert, and the carer can look after
     * medicines (POST medicines, DELETE medicines/{id}) and book a clinic visit (GET clinics, GET clinics/{id}/slots,
     * POST booking) with the same rules as the older person's own screens. Each change shows on their activity feed.
     */
    private String family(HttpExchange ex, String[] seg, String method, Params p, LocalDateTime now) throws CareEaseException {
        int lang = Lang.index(p.get("lang", "en"));
        if (seg.length == 1 && seg[0].equals("code") && method.equals("POST")) {
            String link = accounts.linkForCode(p.get("code", ""), device(ex), now);
            return new JsonBuilder().beginObject().field("link", link).endObject().toString();
        }
        careease.account.FamilyAccess fa = accounts.openFamily(seg[0]);
        system = fa.getSystem();
        String carer = fa.getCaregiver().getName();
        if (seg.length == 4 && seg[1].equals("alerts") && seg[3].equals("seen") && method.equals("POST")) {
            system.markAlertSeen(parseId(seg[2]));
        } else if (seg.length >= 2 && seg[1].equals("medicines")) {
            String[] sub = after(seg);
            boolean add = sub.length == 1 && method.equals("POST");
            boolean remove = sub.length == 2 && method.equals("DELETE");
            if (!add && !remove) {
                throw new NotFoundException("Unknown family request");
            }
            String name = remove ? system.findMedication(parseId(sub[1])).getName() : p.get("name", "");
            medications(sub, false, add, remove, p);
            system.recordFamilyChange(carer, (add ? "added the medicine " : "removed the medicine ") + name);
        } else if (seg.length >= 2 && seg[1].equals("clinics") && method.equals("GET")) {
            return clinics(after(seg), p, Lang.CODES[lang]);
        } else if (seg.length == 2 && seg[1].equals("booking") && method.equals("POST")) {
            Appointment a = system.bookAppointment(parseId(p.require("clinicId")), p.require("slot"), p.require("reason"),
                    false, now);
            system.recordFamilyChange(carer, "booked a doctor visit at " + a.getPlace());
        } else if (seg.length != 1 || !method.equals("GET")) {
            throw new NotFoundException("Unknown family request");
        }
        system.checkMissedDoses(now);
        String patient = system.getProfile().getDisplayName();
        JsonBuilder j = new JsonBuilder().beginObject().field("patientName", patient).field("updatedAt", now.withNano(0).toString())
                .key("caregiver");
        fa.getCaregiver().toFamilyJson(j);
        j.key("doses").beginArray();
        DoseEntry[] doses = system.todaySchedule();
        for (int i = 0; i < doses.length; i++) {
            DoseEntry d = doses[i];
            j.beginObject().field("reminderId", d.getReminder().getId()).field("medicationName", d.getMedication().getName())
                    .field("dosage", d.getMedication().getDosage()).field("time", d.getReminder().getTime().toString())
                    .field("caregiverStatus", CareEaseSystem.caregiverStatus(d, now.toLocalTime())).endObject();
        }
        j.endArray().field("unseen", system.getAlerts().unseen()).key("alerts").beginArray();
        int shown = Math.min(30, system.getAlerts().size());
        for (int i = 0; i < shown; i++) {
            system.getAlerts().newest(i).toJson(j, patient, lang);
        }
        j.endArray();
        j.key("medicines").raw(Json.medications(system));
        Appointment[] up = new Appointment[AppointmentBook.MAX];
        int upCount = system.upcomingAppointments(now, up);
        j.key("visits").beginArray();
        for (int i = 0; i < upCount; i++) {
            up[i].toJson(j);
        }
        j.endArray();
        careease.model.Appointment next = system.nextAppointment();
        if (next == null) {
            j.field("nextAppointment", (String) null);
        } else {
            j.key("nextAppointment").beginObject().field("title", next.getTitle()).field("place", next.getPlace())
                    .field("when", next.getWhen().toString()).endObject();
        }
        int[] w = system.weekSummary(now);
        j.key("week").beginObject().field("taken", w[0]).field("planned", w[1]).field("missed", w[2])
                .field("exercise", w[3]).field("exerciseGoal", CareEaseSystem.REHAB_WEEKLY_GOAL)
                .field("wellbeing", w[4]).field("helpCalls", w[5]).endObject();
        return j.endObject().toString();
    }

    /** The path segments after the first one: ["link", "medicines", "3"] becomes ["medicines", "3"]. */
    private static String[] after(String[] seg) {
        String[] out = new String[seg.length - 1];
        for (int i = 1; i < seg.length; i++) {
            out[i - 1] = seg[i];
        }
        return out;
    }

    /** Which device is asking (for counting wrong family codes): the first forwarded address, or the connection. */
    private static String device(HttpExchange ex) {
        String fwd = ex.getRequestHeaders().getFirst("X-Forwarded-For");
        if (fwd != null && !fwd.isEmpty()) {
            return fwd.split(",")[0].trim();
        }
        return ex.getRemoteAddress() == null ? "unknown" : ex.getRemoteAddress().getAddress().getHostAddress();
    }

    private static double parseDouble(String s, String field) throws InvalidInputException {
        try {
            return Double.parseDouble(s);
        } catch (NumberFormatException e) {
            throw new InvalidInputException(field, "\"" + s + "\" is not a number.");
        }
    }

    private static int parseId(String s) throws InvalidInputException {
        try {
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            throw new InvalidInputException("id", "\"" + s + "\" is not a valid id.");
        }
    }

    // ------------------------------------------------------------------ static files (built frontend)

    private void handleStatic(HttpExchange ex) throws IOException {
        String path = ex.getRequestURI().getPath();
        File f = new File(webRoot, path.substring(1)).getCanonicalFile();
        String root = webRoot.getCanonicalPath() + File.separator;
        if (!f.getPath().startsWith(root) || !f.isFile()) {
            f = new File(webRoot, "index.html"); // single-page app: unknown paths show the app
        }
        if (!f.isFile()) {
            sendBytes(ex, 404, "text/plain; charset=utf-8",
                    "Frontend not built. Run: npm --prefix frontend run build  (or use the Vite dev server on port 5173)"
                            .getBytes(StandardCharsets.UTF_8));
            return;
        }
        // Vite gives built files a content hash in their name, so they can be cached for a year
        if (path.startsWith("/assets/")) {
            ex.getResponseHeaders().set("Cache-Control", "public, max-age=31536000, immutable");
        } else if (path.equals("/sw.js")) {
            ex.getResponseHeaders().set("Cache-Control", "no-cache"); // phones pick up a new service worker at once
        }
        sendBytes(ex, 200, contentType(f.getName()), Files.readAllBytes(f.toPath()));
    }

    private static String contentType(String name) {
        if (name.endsWith(".html")) return "text/html; charset=utf-8";
        if (name.endsWith(".css")) return "text/css; charset=utf-8";
        if (name.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".wasm")) return "application/wasm";
        if (name.endsWith(".json") || name.endsWith(".webmanifest")) return "application/json; charset=utf-8";
        if (name.endsWith(".ico")) return "image/x-icon";
        if (name.endsWith(".woff2")) return "font/woff2";
        if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
        if (name.endsWith(".webp")) return "image/webp";
        return "application/octet-stream";
    }

    /** Sends a calendar file; "inline" lets an iPhone offer "Add All" and an Android phone open it in Calendar. */
    private static void sendCalendar(HttpExchange ex, CalendarFile file) throws IOException {
        ex.getResponseHeaders().set("Content-Disposition", "inline; filename=\"careease-reminders.ics\"");
        sendBytes(ex, 200, "text/calendar; charset=utf-8", file.text(CalendarFile.utcNow()).getBytes(StandardCharsets.UTF_8));
    }

    private static void send(HttpExchange ex, int status, String json) throws IOException {
        sendBytes(ex, status, "application/json; charset=utf-8", json == null ? new byte[0] : json.getBytes(StandardCharsets.UTF_8));
    }

    private static void sendBytes(HttpExchange ex, int status, String type, byte[] bytes) throws IOException {
        ex.getResponseHeaders().set("Content-Type", type);
        if (!ex.getResponseHeaders().containsKey("Cache-Control")) {
            ex.getResponseHeaders().set("Cache-Control", "no-store");
        }
        ex.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
        ex.getResponseHeaders().set("Referrer-Policy", "same-origin");
        if (status == 204 || ex.getRequestMethod().equals("HEAD")) {
            ex.sendResponseHeaders(status, -1);
            ex.close();
            return;
        }
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = ex.getResponseBody()) {
            out.write(bytes);
        }
    }
}
