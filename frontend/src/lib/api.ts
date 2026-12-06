// Typed client for the Java backend (plain Java, com.sun.net.httpserver). Vite proxies /api to http://localhost:8081.

export type Lang = 'en' | 'ms' | 'zh' | 'ta'

export interface Preferences {
  elderlyMode: boolean
  highContrast: boolean
  voiceMode: boolean
  reduceMotion: boolean
  language: Lang
  darkMode: boolean
  /** privacy: false means nothing is ever sent to an AI service */
  aiAllowed: boolean
}

export type DoseStatus = 'TAKEN' | 'DUE' | 'UPCOMING'

export interface ScheduleItem {
  reminderId: number
  medicationId: number
  medicationName: string
  dosage: string | null
  instructions: string | null
  time: string // "08:30:00"
  label: string | null
  status: DoseStatus
}

export interface Reminder { id: number; time: string; label: string | null; takenToday: boolean }

export interface Medication {
  id: number
  name: string
  dosage: string | null
  instructions: string | null
  reminders: Reminder[]
}

export type ActivityType = 'MEDICATION' | 'PRESCRIPTION' | 'TRANSLATION' | 'REHAB' | 'WELLBEING' | 'ACCESSIBILITY' | 'ASSISTANT' | 'CARE' | 'REPORT' | 'FOOD' | 'BRAIN'

export interface Activity { id: number; type: ActivityType; title: string; occurredAt: string }

export interface Dashboard {
  displayName: string
  todaysDoses: ScheduleItem[]
  recentActivity: Activity[]
  progress: {
    dosesTaken: number
    dosesToday: number
    rehabSessionsThisWeek: number
    rehabWeeklyGoal: number
    wellbeingActivitiesThisWeek: number
    wellbeingWeeklyGoal: number
  }
}

export interface SystemStatus {
  status: string
  aiProvider: 'GEMINI' | 'OPENAI_COMPATIBLE' | 'DEMO'
  aiModel: string | null
  /** true when no AI key is set (AI features fall back to Java rules) */
  demoMode: boolean
  /** 'real': the person's own data; 'demo': the fictional demo profile started with --demo */
  mode: 'real' | 'demo'
  /** a real user who has not entered a name yet sees the welcome set-up */
  needsSetup: boolean
  aiAllowed: boolean
  aiKeySet: boolean
  /** false until the person signs in; the app screens then send them to /signin */
  signedIn: boolean
  username?: string
  /** true on hosting that wipes its disk on restart (Render free plan), so accounts may disappear */
  storageMayReset: boolean
}

export interface AuthState { signedIn: boolean; username?: string; createdOn?: string; storageMayReset: boolean }

export type TriageLevelKey = 'EMERGENCY' | 'SEE_DOCTOR' | 'WATCH'
export interface TriageSymptom { key: string; name: string; redFlag: boolean }
export interface TriageResult {
  level: TriageLevelKey; colour: 'RED' | 'AMBER' | 'GREEN'; title: string; action: string; basedOn: string
  reasons: string[]; symptoms: string[]
}

export interface NewMedication {
  name: string
  dosage?: string
  instructions?: string
  source?: 'MANUAL' | 'PRESCRIPTION'
  reminders: { time: string; label?: string }[]
}

export interface RxFlag { code: 'UNREADABLE' | 'NO_FREQUENCY' | 'NO_DOSE' | 'NO_MAX'; message: string }

export interface RxItem {
  name: string
  strength: string | null
  form: string | null
  dose: string | null
  frequencyCode: string | null
  frequency: string | null
  mealTiming: 'NONE' | 'AFTER' | 'BEFORE' | 'WITH' | 'EMPTY_STOMACH'
  durationDays: number
  originalText: string
  simplified: string | null
  simplifiedEnglish: string | null
  flags: RxFlag[]
  suggestedReminders: { time: string; label: string }[]
}

export interface Prescription {
  id: number
  createdAt: string
  source: 'PHOTO' | 'TEXT' | 'SAMPLE'
  originalText: string
  otherText: string
  unclearCount: number
  aiExplanation: string | null
  aiExplanationLanguage: string | null
  aiLive: boolean
  confirmNote: string
  items: RxItem[]
}

export interface PrescriptionSummary {
  id: number
  createdAt: string
  source: string
  itemCount: number
  unclearCount: number
  firstMedicine: string | null
}

export interface AssistantReply {
  heard: string
  intent: string
  reply: string
  navigate: string | null
  action: 'elderlyOn' | 'elderlyOff' | 'ACCESSIBLE_BOOKING' | 'EMERGENCY_MODE' | null
  /** The language the person spoke (the reply is in it). */
  language: Lang | null
}

export interface Appointment { id: number; title: string; place: string; when: string; notes: string; clinicId?: number }

export type VisitReason = 'UNWELL' | 'FOLLOW_UP' | 'REFILL' | 'OTHER'
export interface Clinic {
  id: number; name: string; kind: 'CLINIC' | 'HOSPITAL'; address: string; phone: string
  distanceKm: number; speaksYourLanguage: boolean; languages: Lang[]; wheelchair: boolean; hours: string; openSaturday: boolean
}
export interface ClinicList { usedYourLocation: boolean; note: string; clinics: Clinic[] }
export interface Booking { appointment: Appointment; caregiversNotified: boolean; notifiedNames: string }
export interface Caregiver {
  id: number; name: string; relation: string; phone: string
  /** private family link and code, only on the older person's own Family page; null when turned off */
  link?: string | null; code?: string | null
}
/** What the caregiver site shows (opened with a family link): today, alerts, medicines and coming visits. */
export interface FamilyView {
  patientName: string; updatedAt: string
  caregiver: { id: number; name: string; relation: string }
  doses: { reminderId: number; medicationName: string; dosage: string; time: string; caregiverStatus: 'TAKEN' | 'MISSED' | 'DUE' | 'UPCOMING' }[]
  unseen: number; alerts: CaregiverAlert[]
  nextAppointment: { title: string; place: string; when: string } | null
  medicines: Medication[]; visits: Appointment[]
  week: { taken: number; planned: number; missed: number; exercise: number; exerciseGoal: number; wellbeing: number; helpCalls: number }
}
export interface CaregiverAlert {
  id: number; type: 'EMERGENCY' | 'MISSED_DOSE' | 'APPOINTMENT'; severity: 'HIGH' | 'MEDIUM' | 'INFO'
  time: string; message: string; recipients: string; channel: string; seen: boolean
}
export interface CaregiverView {
  patientName: string; channel: string; note: string; caregivers: Caregiver[]
  doses: { reminderId: number; medicationName: string; time: string; caregiverStatus: 'TAKEN' | 'MISSED' | 'DUE' | 'UPCOMING' }[]
  unseen: number; alerts: CaregiverAlert[]
}
export interface EmergencyCardView {
  language: Lang; title: string; disclaimer: string; message: string
  rows: { key: string; label: string; value: string; empty: boolean }[]
}
export interface EmergencyStored {
  preferredLanguage: Lang; communication: string; conditions: string; allergies: string; bloodType: string
  notes: string; shareMedicines: boolean; symptoms: string[]; symptomsAt: string | null
}
export interface EmergencyView {
  emergencyNumber: string; patientName: string; contact: Caregiver | null; stored: EmergencyStored
  mine: EmergencyCardView; responder: EmergencyCardView; symptomOptions: { key: string; name: string; selected: boolean }[]
}
export type LabStatus = 'BELOW' | 'WITHIN' | 'ABOVE' | 'NO_RANGE'
export interface LabResult {
  line: string; nameAsWritten: string; testKey: string | null; name: string; known: boolean
  value: number; valueText: string; unit: string; status: LabStatus; statusText: string; reportFlag: 'H' | 'L' | null
  meaning: string; outsideNote: string | null; question: string | null
  range: { text: string; low: number | null; high: number | null } | null
}
export interface LabReport {
  id: number; createdAt: string; source: 'SAMPLE' | 'TEXT' | 'PHOTO'; originalText: string
  count: number; outsideCount: number; unknownCount: number; aiLive: boolean
  aiExplanation: string | null; aiExplanationLanguage: string | null
  results: LabResult[]; generalQuestions: string[]
}
export interface ImpactMetric {
  key: 'HOURS' | 'REPORTS' | 'REMINDERS'; title: string; unit: string; perPersonPerYear: number; projected: number
  assumption: string; yours: number; yoursLabel: string
}
export interface ImpactView { people: number; minPeople: number; maxPeople: number; estimate: string; metrics: ImpactMetric[] }
export interface LabReportSummary { id: number; createdAt: string; source: string; count: number; outsideCount: number }
export interface VoiceAnswer { answer: 'YES' | 'NO' | 'NUMBER' | 'NONE'; number: number }

export class ApiError extends Error {
  status: number
  fields?: Record<string, string>
  constructor(status: number, message: string, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

/** Pop-up reminders: the server's public VAPID key, how many devices this account has, and how many a test reached. */
export interface PushStatus { publicKey: string; devices: number; sent?: number }

type FormValue = string | number | boolean | null | undefined

/**
 * Every request goes to the Java backend. Data is sent as an HTML form body
 * (application/x-www-form-urlencoded), which the Java Params class reads without any library.
 */
async function request<T>(path: string, method = 'GET', form?: Record<string, FormValue>): Promise<T> {
  let body: URLSearchParams | undefined
  if (form) {
    body = new URLSearchParams()
    for (const [k, v] of Object.entries(form)) {
      if (v !== undefined && v !== null) body.append(k, String(v))
    }
  }
  let res: Response | undefined
  // Reading is safe to repeat: when the connection blips or a sleeping server is waking up (502/503/504),
  // try again quietly twice before showing anything. Saving is never repeated, so nothing happens twice.
  const tries = method === 'GET' ? 3 : 1
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      res = await fetch(`/api${path}`, { method, body })
      if (attempt < tries && (res.status === 502 || res.status === 503 || res.status === 504)) {
        await new Promise((r) => setTimeout(r, 1200 * attempt))
        continue
      }
      break
    } catch {
      if (attempt === tries) throw new ApiError(0, 'Cannot reach the CareEase server. Is the Java backend running?')
      await new Promise((r) => setTimeout(r, 1200 * attempt))
    }
  }
  if (!res) throw new ApiError(0, 'Cannot reach the CareEase server. Is the Java backend running?')
  if (res.status === 204) return undefined as T
  // signed out (or the session ended): let the app know so it can show the sign-in page
  if (res.status === 401 && !path.startsWith('/auth/') && !path.startsWith('/family/')) window.dispatchEvent(new Event('careease:signed-out'))
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(res.status, data?.message ?? `Request failed (${res.status})`, data?.fields ?? undefined)
  }
  return data as T
}

const medicationForm = (m: NewMedication) => {
  const form: Record<string, FormValue> = { name: m.name, dosage: m.dosage, instructions: m.instructions, source: m.source }
  m.reminders.forEach((r, i) => {
    form[`time${i}`] = r.time
    form[`label${i}`] = r.label
  })
  return form
}

export const api = {
  status: () => request<SystemStatus>('/system/status'),
  signUp: (username: string, password: string) => request<AuthState>('/auth/signup', 'POST', { username, password }),
  signIn: (username: string, password: string) => request<AuthState>('/auth/signin', 'POST', { username, password }),
  signOut: () => request<AuthState>('/auth/signout', 'POST', {}),
  me: () => request<AuthState>('/auth/me'),
  rename: (displayName: string) => request<{ id: number; displayName: string; consentedOn: string }>('/users', 'POST', { displayName }),
  profile: () => request<{ id: number; displayName: string; consentedOn: string }>('/users'),
  setUp: (displayName: string) => request<{ id: number; displayName: string; consentedOn: string }>('/users', 'POST', { displayName, consent: true }),
  triageSymptoms: (lang: Lang) => request<TriageSymptom[]>(`/triage?lang=${lang}`),
  triage: (symptoms: string[], days: number, worse: boolean, lang: Lang) =>
    request<TriageResult>('/triage', 'POST', { symptoms: symptoms.join(','), days, worse, lang }),
  dashboard: () => request<Dashboard>('/dashboard'),
  preferences: () => request<Preferences>('/accessibility'),
  savePreferences: (p: Preferences) => request<Preferences>('/accessibility', 'POST', { ...p }),
  medications: () => request<Medication[]>('/medications'),
  addMedication: (m: NewMedication) => request<Medication>('/medications', 'POST', medicationForm(m)),
  deleteMedication: (id: number) => request<void>(`/medications/${id}`, 'DELETE'),
  todaySchedule: () => request<ScheduleItem[]>('/medications/schedule/today'),
  markTaken: (reminderId: number, taken: boolean) =>
    request<ScheduleItem>(`/medications/reminders/${reminderId}/taken`, taken ? 'POST' : 'DELETE'),

  samplePrescription: () => request<{ text: string }>('/prescriptions/sample'),
  scanText: (text: string, lang: Lang, sample = false) =>
    request<Prescription>('/prescriptions/scan', 'POST', { text, lang, sample }),
  scanImage: (image: string, lang: Lang) => request<Prescription>('/prescriptions/scan', 'POST', { image, lang }),
  prescription: (id: number, lang: Lang) => request<Prescription>(`/prescriptions/${id}?lang=${lang}`),
  prescriptions: () => request<PrescriptionSummary[]>('/prescriptions'),

  kitchen: (lang: Lang, people: number) => request<Kitchen>(`/food/recipes?lang=${lang}&people=${people}`),
  mealPlan: () => request<MealPlanView>('/food/plan'),
  planMeal: (day: number, slot: MealSlotKey, recipe: string) => request<MealPlanView>('/food/plan', 'POST', { day, slot, recipe }),
  removeMeal: (day: number, slot: MealSlotKey) => request<MealPlanView>(`/food/plan/${day}/${slot}`, 'DELETE'),
  clearMealPlan: () => request<MealPlanView>('/food/plan', 'DELETE'),
  autoPlanMeals: () => request<MealPlanView>('/food/plan/auto', 'POST', {}),
  shoppingList: (lang: Lang, people: number) => request<ShoppingListView>(`/food/shopping?lang=${lang}&people=${people}`),
  cooked: (recipe: string) => request<{ cookedThisWeek: number }>('/food/cooked', 'POST', { recipe }),
  mealFoods: (lang: Lang) => request<MealHome>(`/food/meals?lang=${lang}`),
  mealPhoto: (image: string) => request<{ ai: boolean; foods: string[] }>('/food/meal/photo', 'POST', { image }),
  checkMeal: (foods: string[], lang: Lang) => request<MealResult>('/food/meal', 'POST', { foods: foods.join(','), lang }),
  deleteMealCheck: (id: number, lang: Lang) => request<MealHome>(`/food/meals/${id}?lang=${lang}`, 'DELETE'),
  pushKey: () => request<PushStatus>('/push/key'),
  pushSubscribe: (sub: { endpoint: string; p256dh: string; auth: string; zone: string }, lang: Lang) =>
    request<PushStatus>(`/push/subscribe?lang=${lang}`, 'POST', sub),
  pushUnsubscribe: (endpoint: string) => request<PushStatus>('/push/unsubscribe', 'POST', { endpoint }),
  pushTest: (lang: Lang) => request<PushStatus>(`/push/test?lang=${lang}`, 'POST', {}),
  assistant: (text: string, lang: Lang) => request<AssistantReply>('/assistant', 'POST', { text, lang }),
  nextAppointment: () => request<Appointment | null>('/appointments'),
  upcomingAppointments: () => request<Appointment[]>('/appointments/upcoming'),
  todaysAppointments: () => request<Appointment[]>('/appointments/upcoming?fromToday=1'),

  clinics: (lang: Lang, lat?: number, lon?: number) =>
    request<ClinicList>(`/clinics?lang=${lang}` + (lat !== undefined && lon !== undefined ? `&lat=${lat}&lon=${lon}` : '')),
  slots: (clinicId: number) => request<{ clinicId: number; clinicName: string; slots: string[] }>(`/clinics/${clinicId}/slots`),
  book: (clinicId: number, slot: string, reason: VisitReason, notify: boolean) =>
    request<Booking>('/booking', 'POST', { clinicId, slot, reason, notify }),
  voiceAnswer: (text: string, number: boolean) => request<VoiceAnswer>('/booking/answer', 'POST', { text, number }),
  emergencyView: (lang: Lang, responder: Lang) => request<EmergencyView>(`/emergency?lang=${lang}&for=${responder}`),
  openEmergency: (lang: Lang, responder: Lang) => request<EmergencyView>('/emergency/open', 'POST', { lang, for: responder }),
  setSymptoms: (keys: string[], lang: Lang, responder: Lang) =>
    request<EmergencyView>('/emergency/symptoms', 'POST', { symptoms: keys.join(','), lang, for: responder }),
  saveEmergencyCard: (c: Omit<EmergencyStored, 'symptoms' | 'symptomsAt'>, lang: Lang, responder: Lang) =>
    request<EmergencyView>('/emergency/card', 'POST', { ...c, lang, for: responder }),
  emergencyAlert: (lang: Lang, responder: Lang) => request<EmergencyView>('/emergency/alert', 'POST', { lang, for: responder }),
  sampleReport: () => request<{ text: string }>('/reports/sample'),
  previewReport: (text: string, lang: Lang, sample = false) => request<LabReport>('/reports/preview', 'POST', { text, lang, sample }),
  impact: (people: number, lang: Lang) => request<ImpactView>(`/impact?people=${people}&lang=${lang}`),
  explainReport: (text: string, lang: Lang, sample = false) => request<LabReport>('/reports/explain', 'POST', { text, lang, sample }),
  explainReportPhoto: (image: string, lang: Lang) => request<LabReport>('/reports/explain', 'POST', { image, lang }),
  report: (id: number, lang: Lang) => request<LabReport>(`/reports/${id}?lang=${lang}`),
  reports: () => request<LabReportSummary[]>('/reports'),
  deleteReport: (id: number) => request<void>(`/reports/${id}`, 'DELETE'),
  caregiverView: (lang: Lang) => request<CaregiverView>(`/caregiver?lang=${lang}`),
  addCaregiver: (c: { name: string; relation: string; phone: string }, lang: Lang) =>
    request<CaregiverView>('/caregiver/people', 'POST', { ...c, lang }),
  removeCaregiver: (id: number, lang: Lang) => request<CaregiverView>(`/caregiver/people/${id}?lang=${lang}`, 'DELETE'),
  emergency: (note: string, lang: Lang) => request<CaregiverView>('/caregiver/emergency', 'POST', { note, lang }),
  markAlertSeen: (id: number, lang: Lang) => request<CaregiverView>(`/caregiver/alerts/${id}/seen`, 'POST', { lang }),
  createFamilyLink: (id: number, lang: Lang) => request<CaregiverView>(`/caregiver/people/${id}/link`, 'POST', { lang }),
  removeFamilyLink: (id: number, lang: Lang) => request<CaregiverView>(`/caregiver/people/${id}/link?lang=${lang}`, 'DELETE'),
  // the caregiver site (no sign-in; the private link is the key)
  familyView: (link: string, lang: Lang) => request<FamilyView>(`/family/${encodeURIComponent(link)}?lang=${lang}`),
  familySeen: (link: string, id: number, lang: Lang) =>
    request<FamilyView>(`/family/${encodeURIComponent(link)}/alerts/${id}/seen`, 'POST', { lang }),
  familyCode: (code: string) => request<{ link: string }>('/family/code', 'POST', { code }),
  // a family carer looking after medicines and doctor visits (same Java rules as the older person's own screens)
  familyAddMedicine: (link: string, m: NewMedication, lang: Lang) =>
    request<FamilyView>(`/family/${encodeURIComponent(link)}/medicines?lang=${lang}`, 'POST', medicationForm(m)),
  familyRemoveMedicine: (link: string, id: number, lang: Lang) =>
    request<FamilyView>(`/family/${encodeURIComponent(link)}/medicines/${id}?lang=${lang}`, 'DELETE'),
  familyClinics: (link: string, lang: Lang) => request<ClinicList>(`/family/${encodeURIComponent(link)}/clinics?lang=${lang}`),
  familySlots: (link: string, clinicId: number) =>
    request<{ clinicId: number; clinicName: string; slots: string[] }>(`/family/${encodeURIComponent(link)}/clinics/${clinicId}/slots`),
  familyBook: (link: string, clinicId: number, slot: string, reason: VisitReason, lang: Lang) =>
    request<FamilyView>(`/family/${encodeURIComponent(link)}/booking?lang=${lang}`, 'POST', { clinicId, slot, reason }),

  phrases: () => request<{ phrases: Phrase[]; demoScript: string[] }>('/translate/phrases'),
  explainTerms: (text: string, lang: Lang) => request<TermLookup>('/translate/terms/explain', 'POST', { text, lang }),
  glossary: (lang: Lang) => request<Term[]>(`/translate/terms?lang=${lang}`),
  visits: () => request<VisitSummary[]>('/consultations'),
  visit: (id: number) => request<Visit>(`/consultations/${id}`),
  startVisit: (doctorLang: Lang, patientLang: Lang) => request<Visit>('/consultations', 'POST', { doctorLang, patientLang }),
  deleteVisit: (id: number) => request<void>(`/consultations/${id}`, 'DELETE'),
  say: (id: number, speaker: Speaker, text: string) =>
    request<Utterance>(`/consultations/${id}/utterances`, 'POST', { speaker, text }),
  undo: (id: number) => request<void>(`/consultations/${id}/utterances/last`, 'DELETE'),
  visitSummary: (id: number, lang: Lang) => request<VisitReport>(`/consultations/${id}/summary?lang=${lang}`),
  writeAiSummary: (id: number, lang: Lang) => request<VisitReport>(`/consultations/${id}/summary/ai`, 'POST', { lang }),

  exercises: (lang: Lang) => request<Exercise[]>(`/rehab/exercises?lang=${lang}`),
  rehabSessions: (lang: Lang) => request<RehabHistory>(`/rehab/sessions?lang=${lang}`),
  startRehab: (s: { exercise: string; targetReps: number; targetAngle: number; aspect: number; simulated: boolean; lang: Lang }) =>
    request<RepState>('/rehab/start', 'POST', s),
  rehabFrame: (p: string, t: number, lang: Lang) => request<RepState>('/rehab/frame', 'POST', { p, t: Math.round(t), lang }),
  finishRehab: (lang: Lang) => request<RehabSessionRecord | null>('/rehab/finish', 'POST', { lang }),

  brainGames: (lang: Lang) => request<BrainHome>(`/brain?lang=${lang}`),
  startBrain: (game: string, lang: Lang) => request<BrainPlay>('/brain/start', 'POST', { game, lang }),
  answerBrain: (choice: number, lang: Lang) => request<BrainAnswer>('/brain/answer', 'POST', { choice, lang }),
  garden: (lang: Lang, hour: number) => request<GardenState>(`/garden?lang=${lang}&hour=${hour}`),
  gardenCheckIn: (emotion: Emotion, note: string, lang: Lang) => request<GardenState>('/garden/checkin', 'POST', { emotion, note, lang }),
  gardenBreathe: (inhale: number, exhale: number, cycles: number, lang: Lang) =>
    request<GardenState>('/garden/breathing', 'POST', { inhale, exhale, cycles, lang }),
  reflectThought: (text: string, lang: Lang) => request<ThoughtReflection>('/garden/thought/reflect', 'POST', { text, lang }),
  finishThought: (text: string, choice: 'KEEP' | 'DRIFT', reflected: boolean, lang: Lang) =>
    request<GardenState>('/garden/thought', 'POST', { text, choice, reflected, lang }),
  gardenChallenge: (lang: Lang) => request<GardenState>('/garden/challenge', 'POST', { lang }),
  plantSeed: (kind: string, lang: Lang) => request<GardenState>('/garden/plant', 'POST', { kind, lang }),
  waterPlant: (plant: number, lang: Lang) => request<GardenState>('/garden/water', 'POST', { plant, lang }),
  unlockPlant: (kind: string, lang: Lang) => request<GardenState>('/garden/unlock', 'POST', { kind, lang }),
  showDecoration: (key: string, shown: boolean, lang: Lang) => request<GardenState>('/garden/decoration', 'POST', { key, shown, lang }),
  addMemory: (text: string, shape: MemoryShape, lang: Lang) => request<GardenState>('/garden/memories', 'POST', { text, shape, lang }),
  keepsakes: () => request<Keepsake[]>('/garden/keepsakes'),
  deleteKeepsake: (id: number) => request<Keepsake[]>(`/garden/keepsakes/${id}`, 'DELETE'),
  journey: (lang: Lang) => request<Journey>(`/garden/journey?lang=${lang}`),
  deleteGardenEntry: (id: number, lang: Lang) => request<Journey>(`/garden/entries/${id}?lang=${lang}`, 'DELETE'),
}

export interface Exercise {
  key: string; name: string; howTo: string; benefit: string; position: 'SEATED' | 'STANDING' | 'EITHER'; view: 'FRONT' | 'SIDE'
  joint: string; defaultRest: number; defaultTarget: number; minTarget: number; maxTarget: number; increases: boolean
}
// ---- Healthy Kitchen
export type MealSlotKey = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK'
export interface FoodTag { key: string; label: string; why: string; suits: boolean }
export interface MealSlotInfo { key: MealSlotKey; name: string; time: string; tip: string }
export interface RecipeIngredient { key: string; picture: string; name: string; amount: string; unit: string; allergen: boolean }
export interface Recipe {
  key: string; emoji: string; slot: MealSlotKey; minutes: number; serves: number; name: string
  tags: string[]; goodFor: string[]; allergyWarnings: string[]; ingredients: RecipeIngredient[]; steps: string[]
  /** per step, read in Java: a picture of the action and the timer minutes (0 = no timer) */
  stepPictures: string[]; stepMinutes: number[]
  /** per serving, worked out in Java from food tables */
  nutrition: {
    kcal: number; protein: number; fat: number; carbs: number; carbPortions: number; fibre: number
    sodiumMg: number; saltLevel: 'LOW' | 'MEDIUM' | 'HIGH'; saltPercentOfDay: number; potassiumMg: number
  }
  /** the Malaysian Healthy Plate (suku-suku separuh), for meals only */
  plate?: { grain: number; protein: number; vegFruit: number; tip: 'BALANCED' | 'ADD_VEG' | 'LESS_RICE' | 'ADD_PROTEIN'; tipText: string }
  /** notes for the person's own medicines (warfarin and greens, antibiotics and milk...) */
  medicineNotes: string[]
}
export interface Kitchen { healthNotes: boolean; allergyNotes: boolean; medicines: number; tags: FoodTag[]; slots: MealSlotInfo[]; recipes: Recipe[] }
export interface MealPlanView { filled: number; cookedThisWeek: number; days: (string | null)[][] }
export interface ShoppingListView {
  plannedMeals: number; people: number
  sections: { key: string; name: string; items: { key: string; name: string; amount: string; unit: string; meals: number }[] }[]
}

export interface RepState {
  exercise: string; phase: 'REST' | 'MOVING' | 'TARGET'; reps: number; targetReps: number; fastReps: number
  partialReps: number; goalReached: boolean; angle: number | null; progress: number; best: number | null
  rest: number; target: number; feedbackCode: string; feedback: string; visibleShare: number
  formStatus: 'GOOD' | 'NEEDS_ADJUSTMENT' | 'NOT_VISIBLE'; formCode: string; formTip: string; goodFormPercent: number
  joints: JointSet | null
  reference: { main: string; rest: { knee: number; hip: number; shoulder: number }; target: { knee: number; hip: number; shoulder: number } }
}
export interface JointSet {
  knee: number | null; hip: number | null; shoulder: number | null; leftKnee: number | null; rightKnee: number | null
  leftHip: number | null; rightHip: number | null; leftShoulder: number | null; rightShoulder: number | null; trunkLean: number | null
}
export interface RehabSessionRecord {
  id: number; exercise: string; exerciseName: string; startedAt: string; seconds: number; reps: number
  targetReps: number; fastReps: number; partialReps: number; bestAngle: number | null; source: 'CAMERA' | 'SIMULATED'
  goodFormPercent: number | null
}
export type MealPart = 'GRAIN' | 'PROTEIN' | 'VEG' | 'FRUIT' | 'DRINK' | 'EXTRA'
export interface MealFood { key: string; picture: string; name: string; part: MealPart; fried: boolean; salty: boolean; sugary: boolean; wholeGrain: boolean; kcal: number }
export interface SavedMealCheck { id: number; time: string; stars: number; pictures: string[] }
export interface MealHome { catalog: MealFood[]; history: SavedMealCheck[] }
export type MealMeasureKey = 'ENERGY' | 'SALT' | 'SUGAR' | 'PROTEIN' | 'FIBRE' | 'OIL'
export interface MealMeasureView { key: MealMeasureKey; picture: string; value: number; unit: string; level: 'GOOD' | 'OK' | 'HIGH' | 'LOW'; bar: number; detail: string }
export interface MealNoteView { key: string; picture: string; text: string }
export interface MealResult { stars: number; plate: { grain: number; protein: number; vegFruit: number }; foods: MealFood[]; health: MealMeasureView[]; good: MealNoteView[]; tips: MealNoteView[] }
export interface BrainGameInfo { key: 'REMEMBER' | 'ODD' | 'COUNT' | 'NEXT'; name: string; skill: string; level: number; best: number; lastStars: number }
export interface BrainHome { gamesToday: number; streak: number; games: BrainGameInfo[] }
export interface BrainRound { kind: 'REMEMBER' | 'ODD' | 'COUNT' | 'NEXT'; target: string; showSeconds: number; pictures: string[]; choices: string[] }
export interface BrainPlay { game: string; name: string; level: number; index: number; total: number; correct: number; round: BrainRound }
export interface BrainAnswer {
  correct: boolean; answer: number; finished: boolean; next?: BrainPlay
  score?: { id: number; game: string; level: number; correct: number; total: number; stars: number }; nextLevel?: number
}
export interface RehabHistory { thisWeek: number; weeklyGoal: number; sessions: RehabSessionRecord[] }

export type Emotion = 'HAPPY' | 'CALM' | 'OKAY' | 'STRESSED' | 'SAD'
export type MiloLook = 'HAPPY' | 'SAD' | 'CALM' | 'EXCITED' | 'SLEEPING'
export type MemoryShape = 'STONE' | 'FLOWER' | 'LANTERN'
export type PlantStage = 'SEED' | 'SPROUT' | 'GROWING' | 'BLOOM'
export interface GardenEntry {
  id: number; type: 'CHECKIN' | 'BREATHING' | 'THOUGHT' | 'CHALLENGE'; time: string; rewarded: boolean
  emotion?: Emotion; emotionName?: string; note?: string
  inhale?: number; exhale?: number; cycles?: number; seconds?: number
  choice?: 'KEEP' | 'DRIFT'; reflected?: boolean; theme?: string; challenge?: string
}
export interface GardenPlant {
  id: number; type: 'FLOWER' | 'TREE'; kind: string; name: string; slot: number; water: number; dropsToBloom: number
  stage: PlantStage; stageName: string; bloomedOn: string | null
}
export interface PlantKindInfo { key: string; name: string; tree: boolean; tokenCost: number; minLevel: number; unlocked: boolean; levelReached: boolean }
export interface Keepsake { id: number; type: 'MEMORY' | 'CLOUD'; shape: MemoryShape | 'CLOUD'; text: string; time: string }
export interface GardenEvent {
  moment: string; look: MiloLook; line: string; ai: boolean; seeds: number; drops: number; tokens: number
  decoration: string | null; decorationName: string | null; bloomedPlant: number; plantedPlant: number
  newLevel: number; newLevelName: string | null; support: boolean
}
export interface GardenState {
  level: number; levelName: string; growth: number; levelStartsAt: number; nextLevelAt: number
  seeds: number; drops: number; tokens: number; blooms: number
  plants: GardenPlant[]; kinds: PlantKindInfo[]; freeFlowerSlots: boolean; freeTreeSlots: boolean
  decorations: { key: string; name: string; shown: boolean }[]
  keepsakes: Keepsake[]
  today: {
    checkIn: GardenEntry | null; needsSupport: boolean; breathingRewardsLeft: number; thoughtRewardsLeft: number
    challenge: string; challengeDone: boolean
  }
  week: { done: number; goal: number; rewarded: boolean }
  emotions: { key: Emotion; name: string }[]
  milo: { moment: string; look: MiloLook; line: string }
  event: GardenEvent | null
}
export interface ThoughtReflection {
  crisis: boolean; theme: string; acknowledge: string; questions: string[]; balancedView: string | null; ai: string | null
}
export interface Journey {
  days: { date: string; emotion: Emotion | null; emotionName: string | null; activities: number }[]
  feelings: { key: Emotion; name: string; count: number }[]
  totals: {
    checkIns: number; breathing: number; breathingMinutes: number; thoughts: number; challenges: number; memories: number
    clouds: number; blooms: number; plants: number; level: number; levelName: string; growth: number; nextLevelAt: number
  }
  thisWeek: { activities: number; checkIns: number; breathing: number; thoughts: number; challenges: number }
  entries: GardenEntry[]
}

export type Speaker = 'DOCTOR' | 'PATIENT'
export type TranslationMethod = 'PHRASEBOOK' | 'AI' | 'SAME' | 'NONE'
export interface Phrase { id: string; side: Speaker; en: string; ms: string; zh: string; ta: string }
export interface Term { term: string; plain: string }
export interface TermLookup { terms: Term[]; aiExplanation: string | null; aiLive: boolean }
export interface Utterance {
  id: number; speaker: Speaker; fromLang: Lang; toLang: Lang
  original: string; translated: string | null; method: TranslationMethod; time: string
}
export interface VisitSummary {
  id: number; startedAt: string; title: string; doctorLang: Lang; patientLang: Lang; utteranceCount: number; preview: string | null
}
export interface Visit extends Omit<VisitSummary, 'preview'> { utterances: Utterance[] }
export interface VisitReport {
  consultationId: number; title: string; startedAt: string; utteranceCount: number; untranslatedCount: number
  sections: { key: string; title: string; tip: string; items: { speaker: Speaker; text: string; original: string | null; method: TranslationMethod }[] }[]
  terms: Term[]; aiLive: boolean; aiSummary: string | null
}

/** "08:30:00" -> "8:30 AM" */
export function formatTime(t: string): string {
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`
}
