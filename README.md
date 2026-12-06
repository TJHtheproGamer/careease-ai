# CareEase AI — Healthcare accessible to everyone

An AI healthcare companion for elderly people, people with disabilities and anyone facing a language barrier.
Hackathon prototype. Fictional demo data only. CareEase supports, but never replaces, a doctor, pharmacist or physiotherapist.

| Module | Feature | Status |
|---|---|---|
| **MediBridge** | Prescription scanner (photo or text → simple instructions in EN / BM / 中文 / தமிழ், unclear parts flagged) | ✅ |
| | Medication reminders (add, delete, mark taken, add straight from a prescription) | ✅ |
| | Voice assistant ("Show my reminders", "I took my medicine", "Explain my prescription", "My appointment"); answers in the language you spoke | ✅ |
| | **See a doctor (guided task):** say "我不舒服，我想看医生" / "Saya tak sihat" / "I don't feel well" → the app switches to that language and Elderly Mode, asks a red-flag safety question (yes → call 999 / alert family), lists nearby demo clinics (your language first, then distance), offers free half-hour slots, and books only after you say yes. Each step is read aloud and can be answered by voice | ✅ |
| | **Family & caregivers:** family see whether today's doses were taken; a dose 1 hour late, a booked visit or the **Help** button creates an alert in a labelled demo outbox (no real SMS is sent) | ✅ |
| | **Emergency Mode:** a large SOS button (call 999) comes first, then a shortcut to call the emergency contact, the preferred language, tap-to-choose symptoms, and an **emergency communication card** written by Java in English, Malay, Chinese or Tamil for responders. It can be shown full screen or read aloud. It never diagnoses or delays calling 999. Opens from the red Help button, the MediBridge hub, or by saying "救命" / "help me" / "tolong saya" | ✅ |
| | **Report explainer (Medical Report Visualizer):** paste a lab report, take a photo (needs an AI key) or try the sample. Java reads each result line, matches it to a 22-test glossary and compares the value **only with the reference range printed on the report**. Each result becomes a visual card: *What was measured? / What does it mean? / Is it within the lab's reference range?* (with a range bar) */ What should I ask my doctor?* It works in all 4 languages, has an "outside range" filter, copyable questions and read-aloud. It never diagnoses or suggests treatment | ✅ |
| **Term simplifier** | Type a medical word or sentence and get a plain explanation with a real photo for each word (52 terms × 4 languages), read aloud. The Java translation engine and clinic phrasebook stay in the backend | ✅ |
| **Mind & Motion** | RehabVision: camera pose tracking (MediaPipe in the browser), 10 sitting and standing exercises with moving picture cards, Java rep counter with posture tips, adjustable targets, clearly labelled simulated demo without a camera · **Healthy Kitchen**: 30 Malaysian home recipes (Malay, Chinese and Indian, e.g. lighter nasi lemak, asam pedas, chicken rice, yong tau foo, bubur lambuk, sambar) in 4 languages with real food photos, each with a Java health check: nutrition per serving, carb portions, salt against the day's limit, the KKM Healthy Plate ("suku-suku separuh") with one tip, and notes for the person's own medicines (warfarin and greens, some antibiotics and milk, potassium, regular meals on insulin); "good for you" from their health notes, allergy warnings, a step-by-step cook-along with timers, and a picture for every ingredient and step (chosen by Java) · **Check my meal:** take a photo (the AI only names the foods it sees, labelled "AI guess, tap to fix") or tap the foods; Java gives 1-5 stars, the plate next to the Healthy Plate, six health numbers (energy, salt, sugar, protein, fibre, oil) for usual portions, what went well and up to 3 tips for next time, and keeps a history | ✅ |
| | **Digital twin:** a rounded 2D figure mirrors the person live, next to an animated *target movement*; it shows knee, hip and shoulder angles, body lean, reps, a movement status (Good / Needs adjustment + tip) and a "your movement vs target" comparison. Includes a new chair-supported squat; the good-form share is saved with each practice | ✅ |
| | **Brain games:** four picture games that train memory and focus (Remember the pictures, Odd one out, Count, What comes next); 5 questions a game, 3 levels that follow the last score, stars, a daily streak; no pig pictures | ✅ |
| | **MindGarden (cozy wellbeing game, opened from the Home feeling check-in):** a living animated garden with 5 levels that grow only from activities; **Milo**, a companion with 5 moods (happy, sad, calm, excited, sleeping) and many lines, optional AI replies; daily check-in with 5 emotion cards (stressed/sad days offer breathing, Rainy Thoughts or a gentle challenge, plus support contacts); **Breathe with Milo** with a glowing flower (4s/4s by default, adjustable, pause/stop); **Rainy Thoughts** (keep as a memory cloud, reflect with gentle questions, or let it drift away unsaved); seeds, water drops and flower tokens to plant, water and unlock 8 plants; a weekly decoration; a Garden Memories book; a My Journey page with charts. No streaks, no leaderboards, nothing lost on missed days | ✅ |
| **Accessibility** | Elderly Mode, high contrast, Voice Mode (read aloud + voice commands), 4 languages | ✅ |

## Run it

Needs a JDK 21+ and Node.js 20+. No Maven, no database. RehabVision's camera mode downloads the MediaPipe pose model (about 6 MB) from Google the first time, so it needs internet once; the simulated demo works offline.

```powershell
.\run.ps1            # Java backend (8081) + React dev server -> open http://localhost:5173
.\run.ps1 -OnePort   # build React once, Java serves everything on http://localhost:8081
.\run.ps1 -Demo      # same, but every new account starts with the fictional demo data (Mdm. Lim)
.\run.ps1 -Test      # 391 plain-Java self-tests
```

By hand: `javac -encoding UTF-8 -d backend/out (all .java files in backend/src)` then
`java -cp backend/out careease.Main --home backend` (add `--demo` so new accounts start with the demo data).

## Publish it as a website

The whole app is one Docker image: Java serves the API **and** the built React site on one port
(`Dockerfile`, multi-stage: build React → compile Java and run the 391 self-tests → small Java 21 runtime).

**Free on Render (about 10 minutes):**
1. Put this folder on GitHub (a new repository; `config.txt`, `data/`, `accounts/` and the demo folders are git-ignored, so no keys, passwords or health data go up).
2. On [render.com](https://render.com) sign in with GitHub → **New → Blueprint** → choose the repository. Render reads `render.yaml`.
3. Leave `GEMINI_API_KEY` empty, or add a key (see the note below), then **Apply**. The first build takes about 5 minutes.
4. Open the `https://careease-ai-….onrender.com` address. Share `/try` for the live demo or `/try?demo=1` for the hands-free one.

Any host that runs a Docker image works the same way (Railway, Fly.io, Google Cloud Run, Azure): it sets `PORT`, and
the image listens on `0.0.0.0`. To try the image locally: `docker build -t careease .` then `docker run -p 8080:8080 careease`.

**Good to know for a public site**
- Every visitor **signs in or creates an account**; each account only sees its own data. On Render's free plan the files
  live inside the container, so **accounts are cleared on each restart or redeploy**. The sign-in page says so and asks
  people not to keep real health information there.
- **Try it live** saves nothing and never calls AI, so it is fast and costs nothing.
- AI keys come from the host's secret settings (`GEMINI_API_KEY`, or `AI_API_URL` / `AI_API_KEY` / `AI_MODEL`), never from the repository.
  On a public site anyone can use that key, so set a spending limit with the provider first, or leave it empty.
- Render's free plan sleeps after about 15 minutes without visitors; the first visit after that takes 30–60 seconds. Open the
  site a minute before you present.
- Locally nothing changed: the server still listens only on this computer (`127.0.0.1`) unless `--host 0.0.0.0` is given.

## Stage demo: Try it live, Impact, Demo mode

Three public screens built for the pitch, dark by default (a **Light** button switches them) and in 4 languages:

- **Landing hero** (`/`): one headline, **Try it live** and **Watch the 60-second demo**.
- **Try it live** (`/try`): paste a lab report or tap **Try an example**. Ease's orb and three steps
  ("Reading your report → Finding key values → Explaining in simple words") run while Java reads it, then a score ring fills
  and changes colour, values count up and result cards arrive one by one. **Explain it in EN / BM / 中文 / தமிழ்** re-explains
  every result from Java in one tap. It uses `POST /api/reports/preview`: the same Java reading as the real explainer, but
  **nothing is saved and no AI is called**, so it is instant, works offline and never adds a fake report to the user's records.
- **Impact** (`/impact`): the person's real numbers next to a projection for 100 – 1,000,000 people, worked out by Java
  (`impact/ImpactMetric` → `TimeSavedMetric`, `ReportsMetric`, `RemindersMetric`). Every projected number is labelled
  *Projected estimate, not measured results* and prints its assumption.
- **Demo mode** (`/try?demo=1`, or the coral button): runs the whole sequence hands-free; **Stop** ends it at any time.

### 60-second demo script

| Time | On screen | Say |
|---|---|---|
| 0:00 | Landing hero, slow colour mesh | "Lab reports are written for doctors, not patients. CareEase explains them in your language." |
| 0:08 | Click **Watch the 60-second demo** | "Here's a real blood test." |
| 0:10 | The example report types itself into the box | "No typing, no AI key needed: this part is pure Java." |
| 0:12 | Orb, wave and the three steps tick off | "Ease reads every line and compares each value only with the lab's own printed range." |
| 0:15 | **Wow:** ring fills to 7 / 11 and turns amber, "7 of 11 results" highlights, dots burst | "Seven are fine, four are worth asking the doctor about. No diagnosis, ever." |
| 0:20 | Cards slide in, values count up, markers slide into place | "Each result: what it is, where it sits in the range, what to ask." |
| 0:30 | Language switches to BM → 中文 → தமிழ் | "One tap, and the whole explanation is in Malay, Chinese or Tamil." |
| 0:45 | Impact page, slider climbs to 1,000,000 | "For a million people that is about 2.3 million hours a year: a projected estimate, with our assumptions shown." |
| 0:55 | **Start using CareEase** | "CareEase: healthcare in words everyone understands." |

## Accounts: sign in and create account

Every app screen needs an account (`/signin`, `/signup`); the landing page, **Try it live** and **Impact** stay public.
Java does all of it (`account/AccountService`):
- `accounts.txt` keeps `id|username|iterations|salt|hash|createdOn`. The password itself is **never stored**, only a
  PBKDF2-SHA256 hash (100,000 rounds, random 16-byte salt), compared in constant time.
- Rules: username 3–30 of `a-z 0-9 . _ -` (saved in lower case, unique); password 8–100 characters, not the username,
  not a common password. Wrong username and wrong password give the same message.
- 5 wrong passwords lock that username for 5 minutes (`TooManyAttemptsException`, HTTP 429).
- Signing in gives a random 32-byte session token in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` over HTTPS) for
  30 days, renewed by each visit. `sessions.txt` keeps only a SHA-256 fingerprint of each token, so a restart does not
  sign anyone out (on Render's free plan the disk itself is wiped).
- **Easy for older people, with no screen changes:** sign-in forgives a space in the username ("Mei Ling" finds
  `meiling` / `mei.ling`), a space the keyboard adds, Caps Lock left on and a phone's capital first letter. The page
  remembers the last username on that device, puts the cursor in the right box, and Enter moves to the password.
  Medicine times can be typed as `8am`, `8.30 pm`, `830`; a double tap cannot add the same medicine twice; the voice
  assistant understands "I ate my pills", "dah makan ubat", "I fell", and a question such as "have I taken my
  medicine?" never ticks off a dose. Elderly Mode also reads aloud more slowly.
- Each account has its own folder `accounts/u{id}/` with all the usual text files, so people never see each other's data.
- No email, so there is no password reset yet.

## Made for older adults (no screen changes)

- **One senior-friendly AI prompt** (`ai/SeniorStyle.SYSTEM_PROMPT`) sits in front of every AI text feature except
  translation: short sentences, words a 12-year-old knows, jargon explained in brackets, one step at a time, a clear
  next step, and "call 999" first for red flags. Prescription, report and word explanations end with a calm
  "not a diagnosis" line in the person's language, added by Java so it is never missing.
- **Voice assistant**: fixes common slips ("medecine remider"), answers an unclear sentence with one gentle question,
  opens Emergency for stroke signs, fainting, falls, chest pain and sudden confusion (4 languages), and adds a calm
  safety line for dizziness. "I forgot if I took my pills" lists what is ticked today and says not to double up; a
  question never ticks off a dose. "What is amlodipine for?" and "check my medicines" use `rx/MedicineGuide`
  (about 80 generic and brand names) and `MedicineWarning` → `DuplicateWarning`, `InteractionWarning`.
- **Listening** waits 10 s for the first word, allows 3.5 s pauses, stops at 45 s.
- **Quiet retries**: reading data is retried twice when the server is waking up; saves are never repeated.
- **Drafts**: report, prescription and MindGarden text is kept on the device while typing and wiped on sign-out.

## Caregiver site (family view)

A son, daughter or carer can follow along on their own phone, without an account.

1. The older person opens **MediBridge → Family & caregivers**, adds the carer and taps **Share with family**.
2. CareEase makes a private link and an 8-character code (like `K7PM-2QXA`). **Copy link** or **WhatsApp** sends both.
3. The carer opens the link, or goes to `/family` and types the code (small letters, spaces and dashes are fine).
4. They see today's medicines (taken / missed / later), alerts they can tick as seen and upcoming doctor visits.
   They can also **add or remove a medicine** and **book a doctor visit** (why → which clinic → which time) for the older person.
   Every change shows up in the older person's activity as "Daniel (family) added the medicine ...".
5. **Turn off** stops the link at once; **New link** replaces it. Five wrong codes from one device lock it out for a while.

Only SHA-256 hashes of links and codes are kept in `accounts/family_links.txt` (`FamilyLinkBook`).

## Pop-up reminders (Web Push, free, no SMS fees)

Home shows **Today's to-do**: today's medicines and doctor visits as one timeline. Under it, one tap on
**Turn on pop-up reminders** asks the browser for permission and subscribes it to Web Push. From then on Java's
`ReminderScheduler` checks every minute and pops up each medicine time, and a day and an hour before each doctor visit,
even when CareEase is closed. Nothing is added by hand, and changes to medicines or visits take effect straight away.

- The times come from the same `CalendarItem` hierarchy (`MedicineTime`, `DoctorVisit`) in each device's own time zone.
  Medicines already ticked as taken don't pop up. Tapping a pop-up opens the dashboard or the appointments page.
- The `careease.push` package is plain Java: `WebPushCrypto` does the RFC 8291 encryption (ECDH P-256, HKDF, AES-128-GCM)
  and the VAPID ES256 signature (RFC 8292). `Base64Url` is hand-written. `PushBook` keeps devices in
  `push_subscriptions.txt`. A self-test checks the encryption byte for byte against the RFC's own worked example.
- The browser side is `frontend/public/sw.js` (the service worker that shows the pop-up) and `PhoneReminders.tsx`.
- **iPhone:** pop-ups need iOS 16.4+ and CareEase added to the Home Screen (Share → Add to Home Screen); the card explains this.
- **Server keys:** set `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` (make a pair with
  `java -cp backend/out careease.Main --vapid-keys`). Without them, keys are created in the accounts folder, and on Render's
  free plan they are lost when the disk is wiped, so phones must tap the button again. `VAPID_SUBJECT` is optional.
- **Render free plan:** the server sleeps after about 15 minutes without visitors, and no pop-ups are sent while it sleeps.
  Keep it awake with a free uptime pinger (for example every 10 minutes), or use a paid always-on plan.
- The calendar file (`/api/calendar.ics`) is still offered under "Other way", and family carers get it on the family site
  (`/api/family/{link}/calendar.ics`), with each alert named after the person they look after.

## New account vs demo data

A new account starts as a **real user**: the first visit opens a 3-step welcome
(language, text size and dark mode → name → what is stored, the AI switch and "I agree"). Java saves the consent date in
`profile.txt`; until it exists the app keeps showing the welcome. Nothing fictional is added: no medicines, history, caregiver, emergency-card
details or starter garden. The garden starts empty at level 1. The only built-in list is the clinic directory, whose
entries are marked "(demo)". With `-Demo` / `--demo` accounts live in `backend/demo-accounts/` instead and each new
account starts with the fictional profile *Mdm. Lim* (sample medicines, history, a caregiver and a starter garden).
The two folders never mix. The older single-user folder `backend/data/` is no longer read.

## AI: live vs off

Copy `backend/config.example.txt` to `backend/config.txt` and add a Gemini key (reads photos) or an
OpenAI-compatible key such as ILMU. `config.txt` is in `.gitignore`. Without a key the header shows an amber
**"AI off"** badge ("Demo mode" for the demo profile) and every AI section says so. Simple instructions never depend on AI:
they come from Java rules, so they work offline and can never contain a dose that was not on the prescription.
The person can also turn AI help off in the welcome or on **Profile → Privacy**; Java stores the choice
(`ai=` in `profile.txt`) and then never calls the AI service, even with a key.

| Feature | Who does the work |
|---|---|
| Reading a prescription **photo** | AI vision model, called from Java (`ai/AiService`) — needs a key |
| Splitting medicines, frequency, dose, meal timing, duration, flags | Java rules (`rx/PrescriptionParser`, `rx/DoseRule` subclasses) |
| Simple instructions in 4 languages | Java phrase templates (`rx/PhraseBook`) |
| Friendly AI explanation | AI, called from Java, clearly labelled — needs a key |
| Understanding voice commands, detecting the spoken language | Java (`assistant/VoiceAssistant` + `VoiceCommand` subclasses, `model/Lang.detect`) |
| Spoken yes / no / "the second one" during booking | Java (`care/VoiceAnswer`) |
| Sorting clinics, free slots, booking rules, missed-dose and emergency alerts | Java (`core/CareEaseSystem`, `care/SlotPlanner`, `care/CaregiverAlert` subclasses) |
| Translating a doctor/patient sentence | Java phrasebook first (`translate/PhrasebookTranslator`), then AI if a key is set (`AiTranslator`); otherwise marked *Not translated*, never guessed |
| Consultation summary | Java rules (`translate/summary/SummaryRule` subclasses) quoting the exact words; optional AI summary, labelled |
| Term simplifier | Java glossary (`translate/Glossary`); AI only for words not in it, labelled |
| Term and food photos | Real photos from Wikimedia Commons (CC0, public domain or CC BY), saved in `frontend/public/photos`; the photographer and licence are listed under "Photo credits" on each page |
| Finding body points in the camera picture | The browser (MediaPipe Pose) - input only, like speech-to-text. Video never leaves the device |
| Joint angles, rep counting, partial/too-fast reps, feedback | Java (`rehab/Pose`, `rehab/Exercise` subclasses, `rehab/RepCounter`), about 10 frames a second |
| Digital twin: every joint angle, body lean, movement criteria, target posture | Java (`rehab/JointAngles`, `Exercise.checkForm()` / `referenceTarget()` overridden per exercise, `rehab/FormCheck`); the browser only draws the figures |
| Emergency card and spoken message in 4 languages | Java (`care/EmergencyCard`, `care/Symptom`) from what the person stored, their medicine list and their first caregiver |
| Reading lab result lines, reference ranges, outside-range checks, test meanings, doctor questions in 4 languages | Java (`report/LabReportParser`, `report/ReferenceRange` subclasses, `report/LabGlossary`, `report/LabReport`); photo text read by AI from Java (key needed); optional AI summary, labelled |
| MindGarden rewards, plant growth, levels, unlocks, weekly decoration, journey charts | Java (`garden/Garden`, `garden/Plant` subclasses, `garden/GardenLevel`, `store/GardenPlot`) |
| Milo's mood and words, Rainy Thoughts questions, crisis wording check | Java (`garden/Milo`, `garden/ThoughtTheme` subclasses, `garden/ThoughtReflector`); an extra AI reply only with a key, labelled "AI" |
| Brain game questions, fair answers, levels, stars, streak | Java (`brain/BrainGame` subclasses, `brain/BrainSession`, `brain/BrainScore`, `brain/Dice` - own random numbers, `store/BrainLog`) |
| Meal check: plate shares, stars, health numbers, praise and tips | Java (`food/MealCheck`, `food/MealFoods`, `food/MealMeasure` and `food/MealNote` subclasses, `store/MealCheckLog`); the AI only names foods from Java's fixed list |
| Recipe step pictures and timer minutes, ingredient pictures | Java (`food/StepReader`, `food/FoodPictures`) |
| Garden drawing, animations, breathing timer, optional chimes | The browser (SVG + framer-motion, Web Audio) — display only |
| Speech-to-text / text-to-speech | The browser (Web Speech API) — input/output only |
| "How urgent is it?" triage in the Ease chat | Java fixed safety rules (`care/Triage`, `care/TriageLevel` → `EmergencyLevel`, `SeeDoctorLevel`, `WatchLevel`); no AI, never a diagnosis |
| Share my location in Emergency Mode | The browser (geolocation) — shown, copied or shared by the person, never stored |

## How the course requirements are met

| Requirement | Where |
|---|---|
| **Java backend for all logic** | `backend/src/careease/**`. The React screens only display JSON from Java and send form data back |
| **Frontend ↔ backend connection** | React `fetch('/api/...')` with form-encoded bodies → `server/WebServer` (JDK `com.sun.net.httpserver`) → `core/CareEaseSystem` → JSON built by `util/JsonBuilder`. In development Vite forwards `/api` to port 8081; with `-OnePort` Java also serves the built React files |
| **GUI** | React + TypeScript + Tailwind (`frontend/`) |
| **No Java Collections** | Plain arrays + counters everywhere: `MedicationBook.meds` + `count`, `Medication.reminders` + `reminderCount`, `ActivityLog.items`, `PrescriptionArchive.items`, `PrescriptionParser.Result.items` + `itemCount`, `ConsultationBook.items`, `Consultation.utterances` + `count`, `RehabLog.items`, `GardenJournal.items`, `GardenPlot.plants`, `KeepsakeBox.items`, `ClinicDirectory.items`, `CaregiverBook.items`, `AlertLog.items`, `EmergencyCard.symptoms` (boolean[]), `LabReport.results` + `count`, `LabReportArchive.items`, `BrainLog.items`, `MealCheckLog.items`, `MealCheck.foods` + `count`, clinics sorted by insertion sort into a `Clinic[]`, `Pose.x/y/v`, `Params.keys/values`. Only `java.util.regex` is used, for text matching |
| **Inheritance & polymorphism** | `DoseRule` → `OnceDaily`, `TwiceDaily`, `ThreeTimesDaily`, `FourTimesDaily`, `AtBedtime`, `AsNeeded` (each overrides `pattern()`, `slots()`, `labels()`, some `simplify()`) · `VoiceCommand` → 9 commands incl. `BookVisitCommand`, `EmergencyCommand` (`run()`) · `TextFileStore` → `MedicationBook`, `ActivityLog`, `AppointmentBook`, `PrescriptionArchive`, `ConsultationBook`, `RehabLog`, `MealPlan`, `GardenJournal`, `GardenPlot`, `KeepsakeBox`, `ClinicDirectory`, `CaregiverBook`, `AlertLog`, `EmergencyCardFile`, `LabReportArchive`, `AccountBook`, `SessionTable`, `FamilyLinkBook`, `BrainLog`, `MealCheckLog`, `PushBook` · `BrainGame` → `RememberPictures`, `OddOneOut`, `CountPictures`, `WhatComesNext` (`makeRound()`) · `MealNote` → `HalfVeg`, `NotFried`, `Water`, `WholeGrain`, `HasFruit`, `AddVeg`, `LessFried`, `LessSugar`, `LessRice`, `AddProtein`, `LessSalt`, `AddFruit`, `TryWholeGrain` (`appliesTo()`, `text()`) · `MealMeasure` → `Energy`, `Salt`, `Sugar`, `Protein`, `Fibre`, `Oil` (`value()`, `level()`, `bar()`) · `CaregiverAlert` → `EmergencyAlert`, `MissedDoseAlert`, `AppointmentAlert` (`type()`, `severity()`, `message()` in 4 languages; rebuilt from the file by a factory) · `Translator` → `PhrasebookTranslator`, `AiTranslator` (`translate()`) · `SummaryRule` → `WarningRule`, `TestRule`, `FollowUpRule`, `MedicineRule`, `LifestyleRule`, `PatientQuestionRule`, `PatientReportRule`, `DoctorNoteRule` (`matches()`, `title()`, `tip()`) · `Exercise` → `SitToStand`, `SeatedKneeExtension`, `SeatedMarch`, `ArmRaise`, `SideArmRaise`, `SideStretch`, `MarchingKneeLift`, `HamstringCurl`, `SideLegRaise`, `ChairSquat` (`measure()`, `checkForm()`, `referenceTarget()`, `benefit()`, `minRange()`, thresholds) · `WellbeingEntry` → `CheckIn`, `BreathingSession`, `ThoughtSession`, `ChallengeDone` (`type()`, `activityTitle()`, `extraFields()`; rebuilt from the file by a factory) · `FoodTag` → `SoftFood`, `LowSalt`, `LowSugar`, `HighFibre`, `Protein`, `HeartFriendly` (`suits()` the person's health notes) · `MealSlot` → `Breakfast`, `Lunch`, `Dinner`, `Snack` · `Plant` → `Flower`, `Tree` (`dropsToBloom()`, `slots()`) · `Keepsake` → `GardenMemory`, `MemoryCloud` · `ThoughtTheme` → `SelfCriticismTheme`, `WorryTheme`, `LonelinessTheme`, `TirednessTheme`, `GeneralTheme` (`words()`, `text()`) · `ReferenceRange` → `BetweenRange`, `UpperLimit`, `LowerLimit` (`classify()`, `text()`, `low()`/`high()`) · `TriageLevel` → `EmergencyLevel`, `SeeDoctorLevel`, `WatchLevel` (`rank()`, `colour()`, `title()`, `action()`) · `ImpactMetric` → `TimeSavedMetric`, `ReportsMetric`, `RemindersMetric` (`perPersonPerYear()`, `assumption()`, `yours()`) · `AiProvider` → `GeminiProvider`, `OpenAiCompatibleProvider` · `MedicineWarning` → `DuplicateWarning`, `InteractionWarning` · `CalendarItem` → `MedicineTime`, `DoctorVisit` (`title()`, `start()`, `daily()`, `alertsBefore()`) · `CareEaseException` → 11 subclasses |
| **Custom exceptions** | `CareEaseException` → `InvalidInputException`, `NotFoundException`, `DataFileException`, `AIServiceException`, `UnreadablePrescriptionException`, `UnreadableReportException`, `UnknownCommandException`, `NotEnoughResourcesException` (e.g. watering with no drops), `AuthException` (not signed in / wrong password, 401), `TooManyAttemptsException` (429), `NoFoodFoundException` (a meal photo with no known food, 422). Each carries an HTTP status; the screen shows the message next to the right field |
| **File I/O** | One folder per account, `backend/accounts/u{id}/*.txt` (`profile`, `medications`, `reminders`, `activities`, `appointments`, `prescriptions`, `consultations`, `rehab_sessions`, `mindgarden`, `garden`, `keepsakes`, `clinics`, `caregivers`, `caregiver_alerts`, `emergency_card`, `lab_reports`, `meal_plan`, `meal_checks`, `brain_games`), plus `accounts.txt`, `sessions.txt`, `family_links.txt` and `push_subscriptions.txt`, all through `store/TextFileStore`; reloaded on start (`SelfTest` checks the reload) |
| **No `java.util` at all** | Not even outside the Collections Framework: no `Random` (own `brain/Dice`), no `Arrays`, no `Scanner`. Only `java.util.regex` for text matching |

## Users, screens and business rules

**User:** a patient (often elderly), on one device. **Screens:** Landing, Dashboard, MediBridge, Prescription Scanner,
My Medicines, Voice Assistant, See a doctor, Family & caregivers, Help dialog, Emergency Mode, Report explainer, Term simplifier, Mind & Motion, RehabVision, Brain games, MindGarden, Healthy Kitchen (Check meal, Recipes), Accessibility, Welcome (3 steps), Profile & records, Try it live, Impact.

**Rules (Java):** medicine name required; 1–6 reminder times in HH:mm, no duplicates; at most 50 medicines;
doses are stored as written and never calculated; a dose is TAKEN (marked today), DUE (time passed) or UPCOMING;
prescription lines with `[unclear]`, no frequency, no dose, or "as needed" without a maximum are flagged and never guessed;
"as needed" medicines get no fixed reminders; photos must be JPG/PNG/WebP under 8 MB;
a translated sentence is 1–500 characters, said by DOCTOR or PATIENT, at most 100 per visit; a sentence no translator knows is saved as *Not translated*;
the summary only quotes what was said (the doctor's questions are left out);
a rep = leave rest, reach the target angle, return to rest; turning back early is a partial rep; under 1.2 s gets a slow-down tip; 1-30 target reps; the target angle must stay in the exercise's safe range and 25° from rest; a practice with 0 reps is not saved;
a booking needs a known clinic and reason and a time that is one of the clinic's free slots (30-minute slots, at least 1 hour ahead, next 3 open days, closed Sunday, Saturday mornings only where open) and no other appointment within an hour; family are told only if the box is ticked;
a caregiver needs a 1-40 character name and a phone of 7-15 digits, at most 5 people; a dose not taken 1 hour after its time makes one missed-dose alert per day;
emergency card: a supported language, one of 4 ways to communicate, a listed blood type or none, each text up to 200 characters, symptoms only from the fixed list; the first caregiver is the emergency contact;
lab report: 1-5000 characters, at most 60 results, a line counts only if it names a known test, prints a range or has an H/L flag; a value is BELOW / WITHIN / ABOVE only by the printed range (else by the report's own H/L flag, else "no range"); no own "normal" values, no diagnosis, no treatment; at most 30 reports kept;
digital twin: squat knee under 80° = too deep, hip under 60° = leaning too far, knees more than 25° apart = uneven; arm raise arms more than 35° apart or body leaning over 20° = adjust; good-form share = good frames / visible frames;
MindGarden: one check-in a day (saving again updates it, +1 seed the first time); breathing 1-30 breaths, 2-8 s in, 2-10 s out, +2 drops for the first 3 sessions a day; Rainy Thoughts +1 flower token for the first 2 a day, a drifted thought's words are never saved; one positive challenge a day (+1 drop); a flower needs 3 drops to bloom (12 spots), a tree 5 (3 spots); new kinds cost tokens and need a level; garden levels at 3, 7, 12 and 20 rewarded activities; 5 activities in a week give one decoration; memories up to 200 characters; words like self-harm or suicide (4 languages) show Befrienders, Talian HEAL 15555 and 999. Nothing is ever taken away for missed days.
Brain games: 5 questions a game; a game is one of 4 known kinds; an answer must be one of the choices on screen; 4-5 right moves up a level (max 3), 2 or fewer moves down (min 1); stars 3 / 2 / 1 for 5 / 3-4 / 1-2 right; the streak counts days in a row with a game.
Meal check: 1-12 known foods, repeats count once; plate = grains, protein, vegetables and fruit (drinks and extras are not on the plate); start at 5 stars, -2 if vegetables and fruit are under a quarter of the plate (-1 under 40%), -1 if grains are over half, -1 with no protein, -1 per fried food (at most -2), -1 for anything sweet, -1 for 2 or more salty foods, never below 1; salt is compared with 2000 mg sodium a day, sugar with 10 teaspoons a day, about 700 kcal, 20 g protein and 8 g fibre a meal; all praise is shown, tips at most 3; at most 200 checks kept, each can be removed. General guidance only, never a diet made for the person.

## Demo script (about 5 minutes, for the video)

Start with `.\run.ps1 -Demo` and create an account: it starts with the fictional profile and its sample data.

1. **Landing → "Start in Elderly Mode"**: bigger text and buttons everywhere. Switch the language to 中文 or தமிழ் in the Accessibility panel; the whole app follows.
2. **Dashboard**: today's doses come from `medications.txt`. Tick one as taken, restart the Java server, and it is still ticked (file I/O).
3. **MediBridge → Prescription scanner → "Try a sample"**: each medicine becomes a simple instruction in the chosen language. Atorvastatin `[unclear]` is **flagged, not guessed**; Paracetamol "when needed" is flagged for having no maximum. "Add to my reminders" creates reminders.
4. **Voice assistant**: say or type "I took my medicine" → Java marks the next dose; "When is my appointment?" → the seeded clinic visit.
   **The WOW moment:** tap **中文** and say (or tap) "我不舒服，我想看医生". Java detects Mandarin and answers in Mandarin; the app switches to Chinese + Elderly Mode and opens **See a doctor**. Answer the safety question "没有" (no), pick clinic 1, pick a time, tick "tell my family" and confirm "好". Then open **Family & caregivers**: the appointment alert to Mei Ling is in the demo outbox. Press the red **Help** button to show call-999 and the confirmed family alert.
5. **Term simplifier**: type "kencing manis" or tap a word such as HbA1c to see it explained in plain words.
6. **Mind & Motion → RehabVision**: camera mode (side-on, sit to stand) or **Simulated demo** if there is no camera. The rep counter, partial reps and "slow down" tips come from Java ~10 times a second. Finish and save.
   **Digital twin:** choose **Chair-supported squat** → Simulated demo → Start. The green figure mirrors the movement next to the blue target figure, with knee/hip angles, reps and status. Every third simulated rep leans too far, so the status turns to **Needs adjustment** with a tip.
7. **Emergency Mode:** press the red **Help** button → **Open Emergency Mode**. 999 is the first, biggest button. Tap "Chest pain" and "Dizzy": the card updates in English for the paramedic; press **Speak to responders**, switch the card to Bahasa Melayu, and **Show big card**.
8. **Report explainer:** MediBridge → **Report explainer** → **Try a sample report**. 11 results become visual cards; 4 are outside the report's range (haemoglobin low, glucose and HbA1c high, and total cholesterol above `< 5.2` even though the lab printed no flag). Tap **Outside range**, then **Copy my questions**, then switch the language to 中文 and the cards follow.
9. **Healthy Kitchen → Check meal**: tap fried rice, fried chicken, vegetables and sweet tea → **Check my meal**: 1 star, the plate next to the best plate, salt over a day's limit, 9 teaspoons of sugar, and 3 tips. **Recipes**: open a dish to see ingredient and step pictures, then **Start cooking**. **Brain games**: play Odd one out.
10. **MindGarden** (Home → feeling check-in → breathing link; add `?time=day` or `?time=night` to fix the sky): Milo greets you. **Activities → Check-in → Stressed**: Milo looks worried, +1 seed, three gentle options. **Rainy Thoughts**: write "I'm worried about my exam" → **Reflect** (gentle questions) → **Let it drift** (+1 token). **Breathe with Milo** with 3 breaths (+2 drops, level up). Back in the garden, tap the tulip to water it: it blooms and Milo celebrates. **Memories**: add one. **My Journey**: the charts.
11. **Show the code**: `CareEaseSystem` (business rules), a `TextFileStore` subclass, one inheritance hierarchy (e.g. `Exercise` → 10 exercises), a custom exception being shown under a form field, and `.\run.ps1 -Test` (391 checks).

**How the two halves connect (for the report):** every screen calls `fetch('/api/...')` with a form-encoded body
(`frontend/src/lib/api.ts`). `server/WebServer` (JDK `HttpServer`) reads it with `util/Params`, calls one method on
`core/CareEaseSystem`, which applies the rules, saves the text file and returns objects that write themselves as JSON
(`util/JsonBuilder`). A `CareEaseException` becomes a JSON error with its HTTP status and the form field it belongs to.
The browser supplies only input/output: camera body points, speech-to-text, text-to-speech and timers.

## Project layout

```
backend/
  src/careease/
    Main.java            start-up (port, data folder)
    server/              WebServer (routes) + Json (formatting)
    core/                CareEaseSystem (business rules), DoseEntry, DemoData
    model/               Medication, Reminder, Activity, Appointment, Profile, Lang
    rx/                  PrescriptionParser, DoseRule + 6 subclasses, PhraseBook, Slot, MealTiming
    assistant/           VoiceAssistant, VoiceCommand + 9 commands
    translate/           Phrasebook, Glossary, Translator + 2 subclasses, Consultation, Utterance
      summary/           ConsultationSummarizer, SummaryRule + 8 subclasses
    rehab/               Pose, Exercise + 4 subclasses, RepCounter, RehabSession, JointAngles, FormCheck
    care/                Clinic, SlotPlanner, Caregiver, CaregiverAlert + 3 subclasses, EmergencyCard, Symptom
    report/              LabReportParser, LabReport, LabResult, LabGlossary, ReferenceRange + 3 subclasses
    garden/              Garden, Milo, Emotion, WellbeingEntry + 4 subclasses, Plant + 2, PlantKind, GardenLevel,
                         Decoration, Keepsake + 2, ThoughtTheme + 5, ThoughtReflector, PositiveChallenge, GardenEvent
    store/               TextFileStore + 16 stores (text files)
    ai/                  AiService, AiProvider + Gemini / OpenAI-compatible
    exception/           CareEaseException + 10 subclasses
    util/                TextFile, JsonBuilder, Params   (adapted from MediVerse)
  test/careease/SelfTest.java
  config.example.txt
frontend/src/            pages, components, i18n (EN/BM/中文/தமிழ்), lib/api.ts
```

**MindGarden and the spec:** the spec asked for Spring Boot and PostgreSQL; the course needs plain Java with text files, so the same rules run in `garden/` and save to `garden.txt`, `keepsakes.txt` and `mindgarden.txt`. The day streak was removed so missed days never feel like a failure.
