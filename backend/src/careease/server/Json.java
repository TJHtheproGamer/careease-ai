package careease.server;

import careease.core.CareEaseSystem;
import careease.core.DoseEntry;
import careease.model.Activity;
import careease.model.Lang;
import careease.rx.Prescription;
import careease.store.ActivityLog;
import careease.store.MedicationBook;
import careease.store.PrescriptionArchive;
import careease.util.JsonBuilder;

import java.time.LocalDate;

/** Turns CareEase objects into the JSON the frontend reads. Pure formatting: no business rules here. */
final class Json {
    private Json() {
    }

    /** Status before anyone signs in: is the server up, is AI set up, may accounts reset on this hosting. */
    static String publicStatus(careease.ai.AiService ai, boolean demo) {
        ai.reload();
        return new JsonBuilder().beginObject()
                .field("status", "ok")
                .field("backend", "Java " + System.getProperty("java.version") + " (com.sun.net.httpserver, text files)")
                .field("aiProvider", ai.providerName())
                .field("aiModel", ai.modelName())
                .field("demoMode", !ai.isLive())
                .field("mode", demo ? "demo" : "real")
                .field("signedIn", false)
                .field("needsSetup", false)
                .field("aiAllowed", true)
                .field("aiKeySet", !ai.providerName().equals("DEMO"))
                .field("storageMayReset", careease.account.AccountService.storageMayReset())
                .endObject().toString();
    }

    static String status(CareEaseSystem s, String username) {
        s.getAi().reload();
        boolean demo = !s.getAi().isLive();
        String aiState = demo ? "demo" : "live";
        return new JsonBuilder().beginObject()
                .field("status", "ok")
                .field("backend", "Java " + System.getProperty("java.version") + " (com.sun.net.httpserver, text files)")
                .field("aiProvider", s.getAi().providerName())
                .field("aiModel", s.getAi().modelName())
                .field("demoMode", demo)
                .field("mode", s.isDemo() ? "demo" : "real")
                .field("needsSetup", s.needsSetup())
                .field("aiAllowed", s.getAi().isAllowed())
                .field("aiKeySet", !s.getAi().providerName().equals("DEMO"))
                .field("signedIn", true)
                .field("username", username)
                .field("storageMayReset", careease.account.AccountService.storageMayReset())
                .key("features").beginObject()
                .field("prescriptionOcr", aiState)
                .field("prescriptionRules", "java")
                .field("aiExplanation", aiState)
                .field("voiceCommands", "java")
                .field("speech", "browser")
                .endObject()
                .endObject().toString();
    }

    static String schedule(DoseEntry[] doses) {
        JsonBuilder j = new JsonBuilder().beginArray();
        for (int i = 0; i < doses.length; i++) {
            doses[i].toJson(j);
        }
        return j.endArray().toString();
    }

    static String medications(CareEaseSystem s) {
        MedicationBook book = s.getMedications();
        LocalDate today = LocalDate.now();
        JsonBuilder j = new JsonBuilder().beginArray();
        for (int i = 0; i < book.size(); i++) {
            book.get(i).toJson(j, today);
        }
        return j.endArray().toString();
    }

    static String activities(CareEaseSystem s, int limit) {
        JsonBuilder j = new JsonBuilder();
        writeActivities(j, s.getActivities(), limit);
        return j.toString();
    }

    private static void writeActivities(JsonBuilder j, ActivityLog log, int limit) {
        j.beginArray();
        for (int i = 0; i < log.size() && i < limit; i++) {
            log.newest(i).toJson(j);
        }
        j.endArray();
    }

    static String dashboard(CareEaseSystem s) {
        DoseEntry[] doses = s.todaySchedule();
        int taken = 0;
        for (int i = 0; i < doses.length; i++) {
            if (doses[i].isTaken()) {
                taken++;
            }
        }
        JsonBuilder j = new JsonBuilder().beginObject()
                .field("displayName", s.getProfile().getDisplayName())
                .key("todaysDoses").raw(schedule(doses))
                .key("recentActivity");
        writeActivities(j, s.getActivities(), 5);
        j.key("progress").beginObject()
                .field("dosesTaken", taken)
                .field("dosesToday", doses.length)
                .field("rehabSessionsThisWeek", s.countThisWeek(Activity.REHAB))
                .field("rehabWeeklyGoal", CareEaseSystem.REHAB_WEEKLY_GOAL)
                .field("wellbeingActivitiesThisWeek", s.countThisWeek(Activity.WELLBEING))
                .field("wellbeingWeeklyGoal", CareEaseSystem.WELLBEING_WEEKLY_GOAL)
                .endObject();
        return j.endObject().toString();
    }

    static String languages() {
        String[] nativeNames = {"English", "Bahasa Melayu", "中文", "தமிழ்"};
        String[] speech = {"en-US", "ms-MY", "zh-CN", "ta-IN"};
        JsonBuilder j = new JsonBuilder().beginArray();
        for (int i = 0; i < Lang.CODES.length; i++) {
            j.beginObject().field("code", Lang.CODES[i]).field("englishName", Lang.ENGLISH_NAMES[i])
                    .field("nativeName", nativeNames[i]).field("speechTag", speech[i]).endObject();
        }
        return j.endArray().toString();
    }

    static String prescription(Prescription p, int lang, boolean aiLive) {
        JsonBuilder j = new JsonBuilder();
        p.toJson(j, lang, aiLive);
        return j.toString();
    }

    static String prescriptionList(CareEaseSystem s, int lang) {
        PrescriptionArchive archive = s.getPrescriptions();
        JsonBuilder j = new JsonBuilder().beginArray();
        for (int i = 0; i < archive.size() && i < 10; i++) {
            Prescription p = archive.newest(i);
            j.beginObject().field("id", p.getId()).field("createdAt", p.getCreatedAt().toString())
                    .field("source", p.getSource()).field("itemCount", p.getItemCount())
                    .field("unclearCount", p.unclearCount())
                    .field("firstMedicine", p.getItemCount() > 0 ? p.getItem(0).getName() : null).endObject();
        }
        return j.endArray().toString();
    }
}
