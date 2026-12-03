import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { PhoneReminders } from '../components/PhoneReminders'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  AlertOctagon, ArrowLeft, BellRing, CalendarCheck, CalendarPlus, Check, CheckCircle2, ChevronDown, Clock, Dumbbell, HeartHandshake,
  KeyRound, MapPin, Pill, Plus, RefreshCw, ShieldCheck, Stethoscope, Trash2, XCircle,
} from 'lucide-react'
import { api, ApiError, formatTime, type CaregiverAlert, type Clinic, type FamilyView, type Lang, type VisitReason } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { FAMILY_TEXT } from '../i18n/family'
import { LANGUAGES } from '../i18n/strings'
import { Badge, Button, Card, Skeleton } from '../components/ui'

const STATUS_STYLE = {
  TAKEN: { tone: 'ok', icon: CheckCircle2 },
  MISSED: { tone: 'danger', icon: XCircle },
  DUE: { tone: 'warn', icon: Clock },
  UPCOMING: { tone: 'neutral', icon: Clock },
} as const

const ALERT_ICON: Record<CaregiverAlert['type'], typeof BellRing> = {
  EMERGENCY: AlertOctagon, MISSED_DOSE: Pill, APPOINTMENT: CalendarCheck,
}

/** This device remembers the family link it opened, so the caregiver can come back without the code. */
const SAVED_LINK = 'careease.familyLink'

/**
 * The caregiver site. Family members open it with the private link (or the 8-letter code) the older person
 * shared from their Family page. No account or password. Everything comes from Java; family can see today, tick
 * alerts, add or remove medicines and book a doctor visit (each change shows on the older person's activity feed),
 * and the older person can turn the link off at any time.
 */
export default function FamilySite() {
  const { link } = useParams()
  return link ? <FamilyDashboard link={link} /> : <EnterCode />
}

function Shell({ children, onRefresh, busy }: { children: React.ReactNode; onRefresh?: () => void; busy?: boolean }) {
  const { prefs, update } = usePreferences()
  const f = FAMILY_TEXT[prefs.language]
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 md:px-8">
          <span className="flex items-center gap-2.5 font-bold">
            <span className="bg-hero grid size-9 place-items-center rounded-xl text-white"><HeartHandshake className="size-5" aria-hidden /></span>
            <span className="whitespace-nowrap text-lg">{f.siteTitle}</span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            {onRefresh && (
              <Button variant="ghost" onClick={onRefresh} disabled={busy} aria-label={f.refresh}
                icon={<RefreshCw className={clsx('size-5', busy && 'animate-spin')} aria-hidden />}>
                <span className="hidden sm:inline">{f.refresh}</span>
              </Button>
            )}
            <select value={prefs.language} onChange={(e) => update({ language: e.target.value as Lang })} aria-label="Language"
              className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-bold">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
            </select>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">{children}</main>
    </div>
  )
}

function EnterCode() {
  const { prefs } = usePreferences()
  const f = FAMILY_TEXT[prefs.language]
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // a caregiver who opened a link on this phone before goes straight back to it
  useEffect(() => {
    const saved = localStorage.getItem(SAVED_LINK)
    if (saved) navigate(`/family/${saved}`, { replace: true })
  }, [navigate])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { link } = await api.familyCode(code)
      navigate(`/family/${link}`, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md pt-6">
        <Card className="p-6 md:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><KeyRound className="size-6" aria-hidden /></span>
          <h1 className="font-display mt-4 text-3xl font-extrabold">{f.enterTitle}</h1>
          <p className="mt-2 text-muted">{f.enterSub}</p>
          <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
            <label className="font-bold" htmlFor="family-code">{f.codeLabel}</label>
            <input id="family-code" value={code} onChange={(e) => setCode(e.target.value)} autoFocus autoCapitalize="characters"
              autoComplete="one-time-code" spellCheck={false} maxLength={12} placeholder="K7PM-2QXA" aria-invalid={!!error}
              className={clsx('min-h-16 rounded-2xl border bg-surface px-4 text-center font-mono text-2xl tracking-[0.2em] uppercase outline-none focus:ring-2 focus:ring-brand/25',
                error ? 'border-danger' : 'border-line focus:border-brand')} />
            {error && <p className="font-semibold text-danger" role="alert">{error}</p>}
            <Button type="submit" size="lg" loading={busy} disabled={code.replace(/[^a-z0-9]/gi, '').length < 8}>{f.open}</Button>
          </form>
          <p className="mt-4 text-sm text-muted">{f.haveLink}</p>
        </Card>
      </motion.div>
    </Shell>
  )
}

/** Words for the carer's own tools: adding medicines and booking a visit. */
const CARER: Record<Lang, {
  medicines: string; addMed: string; name: string; dosage: string; times: string; addTime: string; save: string; cancel: string
  removeAsk: string; allMeds: string; noMedsYet: string; visits: string; noVisits: string; book: string
  why: string; where: string; whenQ: string; confirm: string; booked: string; added: string; removed: string
  attention: string; week: string; back: string; speaks: string
}> = {
  en: {
    medicines: 'Medicines', addMed: 'Add a medicine', name: 'Medicine name', dosage: 'Dose, e.g. 1 tablet', times: 'Times to take it',
    addTime: 'Another time', save: 'Save medicine', cancel: 'Cancel', removeAsk: 'Tap again to remove', allMeds: 'All medicines',
    noMedsYet: 'No medicines yet.', visits: 'Doctor visits', noVisits: 'No visits booked.', book: 'Book a doctor visit',
    why: 'Why the visit?', where: 'Which clinic?', whenQ: 'Which time?', confirm: 'Book this visit',
    booked: 'Visit booked. It is now on their to-do.', added: 'Medicine added. They will be reminded at those times.',
    removed: 'Medicine removed.', attention: 'Needs your attention', week: 'Last 7 days', back: 'Back', speaks: 'Speaks their language',
  },
  ms: {
    medicines: 'Ubat', addMed: 'Tambah ubat', name: 'Nama ubat', dosage: 'Dos, cth. 1 biji', times: 'Masa makan ubat',
    addTime: 'Masa lain', save: 'Simpan ubat', cancel: 'Batal', removeAsk: 'Tekan lagi untuk buang', allMeds: 'Semua ubat',
    noMedsYet: 'Belum ada ubat.', visits: 'Lawatan doktor', noVisits: 'Tiada lawatan ditempah.', book: 'Tempah lawatan doktor',
    why: 'Sebab lawatan?', where: 'Klinik mana?', whenQ: 'Pukul berapa?', confirm: 'Tempah lawatan ini',
    booked: 'Lawatan ditempah. Kini ada dalam senarai tugas mereka.', added: 'Ubat ditambah. Mereka akan diingatkan pada masa itu.',
    removed: 'Ubat dibuang.', attention: 'Perlu perhatian anda', week: '7 hari lepas', back: 'Kembali', speaks: 'Bertutur bahasa mereka',
  },
  zh: {
    medicines: '药物', addMed: '添加药物', name: '药名', dosage: '剂量，例如 1 粒', times: '吃药时间',
    addTime: '再加一个时间', save: '保存药物', cancel: '取消', removeAsk: '再点一次删除', allMeds: '全部药物',
    noMedsYet: '还没有药物。', visits: '看医生', noVisits: '还没有预约。', book: '预约看医生',
    why: '为什么看医生？', where: '哪间诊所？', whenQ: '什么时间？', confirm: '确认预约',
    booked: '已预约，已加入对方今天的待办。', added: '药物已添加，到时间会提醒对方。',
    removed: '药物已删除。', attention: '需要您留意', week: '过去7天', back: '返回', speaks: '会说对方的语言',
  },
  ta: {
    medicines: 'மருந்துகள்', addMed: 'மருந்து சேர்', name: 'மருந்தின் பெயர்', dosage: 'அளவு, எ.கா. 1 மாத்திரை', times: 'எடுக்க வேண்டிய நேரங்கள்',
    addTime: 'இன்னொரு நேரம்', save: 'மருந்தைச் சேமி', cancel: 'ரத்து', removeAsk: 'நீக்க மீண்டும் தட்டவும்', allMeds: 'எல்லா மருந்துகளும்',
    noMedsYet: 'இன்னும் மருந்துகள் இல்லை.', visits: 'மருத்துவர் சந்திப்புகள்', noVisits: 'சந்திப்பு எதுவும் இல்லை.', book: 'மருத்துவர் சந்திப்பு பதிவு',
    why: 'சந்திப்புக்குக் காரணம்?', where: 'எந்த மருத்துவமனை?', whenQ: 'எந்த நேரம்?', confirm: 'இந்தச் சந்திப்பைப் பதிவு செய்',
    booked: 'சந்திப்பு பதிவானது. அவர்களின் இன்றைய பட்டியலில் உள்ளது.', added: 'மருந்து சேர்க்கப்பட்டது. அந்த நேரங்களில் நினைவூட்டப்படும்.',
    removed: 'மருந்து நீக்கப்பட்டது.', attention: 'உங்கள் கவனம் தேவை', week: 'கடந்த 7 நாட்கள்', back: 'பின்', speaks: 'அவர்களின் மொழி பேசுவார்கள்',
  },
}
const REASONS: VisitReason[] = ['UNWELL', 'FOLLOW_UP', 'REFILL', 'OTHER']

function FamilyDashboard({ link }: { link: string }) {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const f = FAMILY_TEXT[lang]
  const c = CARE_TEXT[lang]
  const x = CARER[lang]
  const [view, setView] = useState<FamilyView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const load = useCallback(async (action?: () => Promise<FamilyView>, done?: string) => {
    setBusy(true)
    try {
      setView(await (action ?? (() => api.familyView(link, lang)))())
      setError(null)
      localStorage.setItem(SAVED_LINK, link)
      if (done) { setToast(done); window.setTimeout(() => setToast(null), 3500) }
      return true
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        localStorage.removeItem(SAVED_LINK)
        setView(null)
        setError(f.inactive)
      } else if (action) {
        setToast(e instanceof ApiError ? e.message : String(e))
      } else {
        setError(e instanceof ApiError ? e.message : String(e))
      }
      return false
    } finally {
      setBusy(false)
    }
  }, [link, lang, f.inactive])

  useEffect(() => { load() }, [load])
  // keep it fresh while it is open (every minute, only when the page is on screen)
  useEffect(() => {
    const id = window.setInterval(() => { if (document.visibilityState === 'visible') load() }, 60000)
    return () => window.clearInterval(id)
  }, [load])

  const when = (iso: string) => new Date(iso).toLocaleString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

  if (!view) {
    return (
      <Shell onRefresh={() => load()} busy={busy}>
        {error ? (
          <Card className="mx-auto max-w-md p-6 text-center">
            <p className="text-lg font-semibold">{error}</p>
            <Link to="/family" className="mt-4 inline-flex min-h-11 items-center font-bold text-brand hover:underline">{f.enterTitle}</Link>
          </Card>
        ) : <Skeleton className="h-72" />}
      </Shell>
    )
  }

  const w = view.week
  const unseen = view.alerts.filter((a) => !a.seen)

  return (
    <Shell onRefresh={() => load()} busy={busy}>
      <div className="mx-auto flex max-w-2xl flex-col gap-4 sm:gap-5">
        {/* who and how they are, in one look */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{f.hello(view.caregiver.name, view.patientName)}</h1>
          <p className={clsx('mt-3 flex items-center gap-2 rounded-2xl px-4 py-3 text-lg font-bold',
            unseen.length > 0 ? 'bg-danger-soft text-danger' : 'bg-ok-soft text-ok')} role="status">
            {unseen.length > 0 ? <BellRing className="size-5 shrink-0" aria-hidden /> : <CheckCircle2 className="size-5 shrink-0" aria-hidden />}
            {unseen.length > 0 ? f.needsLook(unseen.length) : f.allGood}
          </p>
          {/* the week as three small numbers */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Stat icon={Pill} value={w.planned > 0 ? `${w.taken}/${w.planned}` : String(w.taken)} label={f.dosesTaken} tone="text-brand" />
            <Stat icon={XCircle} value={String(w.missed)} label={f.missed} tone={w.missed > 0 ? 'text-danger' : 'text-ok'} />
            <Stat icon={Dumbbell} value={`${w.exercise}/${w.exerciseGoal}`} label={f.exercise} tone="text-accent" />
          </div>
        </motion.section>

        {toast && <p role="status" className="rounded-2xl bg-brand-soft px-4 py-3 font-bold text-brand">{toast}</p>}

        {/* alerts that still need a look (seen ones are hidden to keep it short) */}
        {unseen.length > 0 && (
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><BellRing className="size-5 text-danger" aria-hidden /> {x.attention}</h2>
            <ul className="flex flex-col gap-2">
              {unseen.map((a) => {
                const Icon = ALERT_ICON[a.type]
                return (
                  <li key={a.id} className={clsx('flex items-start gap-3 rounded-2xl p-3', a.severity === 'HIGH' ? 'bg-danger-soft/60' : 'bg-surface-2')}>
                    <Icon className={clsx('mt-0.5 size-5 shrink-0', a.severity === 'HIGH' ? 'text-danger' : 'text-brand')} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{a.message}</p>
                      <p className="mt-0.5 text-xs text-muted">{when(a.time)}</p>
                    </div>
                    <Button variant="secondary" className="shrink-0 text-sm" disabled={busy}
                      icon={<Check className="size-4" aria-hidden />} onClick={() => load(() => api.familySeen(link, a.id, lang))}>{c.seen}</Button>
                  </li>
                )
              })}
            </ul>
          </Card>
        )}

        <MedicinesCard view={view} link={link} lang={lang} busy={busy} load={load} />
        <VisitsCard view={view} link={link} lang={lang} busy={busy} load={load} when={when} />

        <PhoneReminders href={`/api/family/${link}/calendar.ics`} lang={lang} forName={view.patientName} />
        <p className="flex items-start gap-2 text-sm text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> {f.sharedBy(view.patientName)} {f.viewOnly}</p>
        <p className="text-xs text-muted">{f.updated} {when(view.updatedAt)}</p>
      </div>
    </Shell>
  )
}

function Stat({ icon: Icon, value, label, tone }: { icon: typeof Pill; value: string; label: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-2.5 shadow-card">
      <p className="flex items-center justify-center gap-1.5 text-xl font-extrabold tabular-nums"><Icon className={clsx('size-4', tone)} aria-hidden />{value}</p>
      <p className="text-xs font-semibold leading-tight text-muted">{label}</p>
    </div>
  )
}

type Loader = (action?: () => Promise<FamilyView>, done?: string) => Promise<boolean>

/** Today's doses with their status, the full medicine list, and a short form to add one. */
function MedicinesCard({ view, link, lang, busy, load }: { view: FamilyView; link: string; lang: Lang; busy: boolean; load: Loader }) {
  const c = CARE_TEXT[lang]
  const x = CARER[lang]
  const [adding, setAdding] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [armed, setArmed] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', dosage: '', times: ['08:00'] })

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const ok = await load(() => api.familyAddMedicine(link, {
      name: form.name.trim(), dosage: form.dosage.trim(), reminders: form.times.filter(Boolean).map((time) => ({ time })),
    }, lang), x.added)
    if (ok) { setAdding(false); setForm({ name: '', dosage: '', times: ['08:00'] }) }
  }

  const remove = (id: number) => {
    if (armed !== id) { setArmed(id); return }
    setArmed(null)
    load(() => api.familyRemoveMedicine(link, id, lang), x.removed)
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="tone-mint grid size-9 place-items-center rounded-xl"><Pill className="size-5" aria-hidden /></span>
        <h2 className="flex-1 text-lg font-extrabold">{x.medicines}</h2>
        {view.medicines.length > 0 && (
          <button type="button" onClick={() => setShowAll((s) => !s)} aria-expanded={showAll}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-bold text-brand hover:bg-brand-soft">
            {x.allMeds} <ChevronDown className={clsx('size-4 transition-transform', showAll && 'rotate-180')} aria-hidden />
          </button>
        )}
      </div>

      {/* today, with whether each dose was taken */}
      {view.doses.length === 0 ? <p className="text-muted">{c.noMeds}</p> : (
        <ul className="divide-y divide-line">
          {view.doses.map((d) => {
            const st = STATUS_STYLE[d.caregiverStatus]
            const Icon = st.icon
            return (
              <li key={d.reminderId} className="flex items-center gap-3 py-2.5">
                <span className="w-16 shrink-0 self-start pt-0.5 text-sm font-bold tabular-nums text-muted">{formatTime(d.time)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{d.medicationName}{d.dosage && <span className="font-normal text-muted"> · {d.dosage}</span>}</span>
                  <Badge tone={st.tone} className="mt-1"><Icon className="size-3.5" aria-hidden /> {c.status[d.caregiverStatus]}</Badge>
                </span>
              </li>
            )
          })}
        </ul>
      )}

      {/* the whole list, where a medicine can be removed (two taps, so nothing goes by accident) */}
      {showAll && (
        <ul className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
          {view.medicines.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{m.name}{m.dosage && <span className="font-normal text-muted"> · {m.dosage}</span>}</span>
                <span className="text-sm text-muted">{m.reminders.map((r) => formatTime(r.time)).join(' · ')}</span>
              </span>
              <button type="button" onClick={() => remove(m.id)} disabled={busy}
                className={clsx('inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-bold',
                  armed === m.id ? 'bg-danger text-white' : 'text-muted hover:bg-danger-soft hover:text-danger')}>
                <Trash2 className="size-4" aria-hidden /> {armed === m.id ? x.removeAsk : ''}
              </button>
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <form onSubmit={save} className="mt-4 flex flex-col gap-3 rounded-2xl border border-brand/30 bg-brand-soft/30 p-3 sm:p-4">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={x.name} aria-label={x.name}
            maxLength={60} autoFocus className={INPUT} />
          <input value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder={x.dosage} aria-label={x.dosage}
            maxLength={60} className={INPUT} />
          <div>
            <p className="mb-1.5 text-sm font-bold">{x.times}</p>
            <div className="flex flex-wrap items-center gap-2">
              {form.times.map((t, i) => (
                <input key={i} type="time" value={t} aria-label={`${x.times} ${i + 1}`}
                  onChange={(e) => setForm({ ...form, times: form.times.map((v, k) => (k === i ? e.target.value : v)) })}
                  className={clsx(INPUT, 'w-32')} />
              ))}
              {form.times.length < 4 && (
                <button type="button" onClick={() => setForm({ ...form, times: [...form.times, '20:00'] })}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-bold text-brand hover:bg-brand-soft">
                  <Plus className="size-4" aria-hidden /> {x.addTime}
                </button>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" loading={busy} disabled={!form.name.trim() || !form.times.some(Boolean)}>{x.save}</Button>
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>{x.cancel}</Button>
          </div>
        </form>
      ) : (
        <Button variant="secondary" className="mt-4 w-full" icon={<Plus className="size-5" aria-hidden />} onClick={() => setAdding(true)}>{x.addMed}</Button>
      )}
    </Card>
  )
}

const INPUT = 'min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'

/** Coming visits, and a short booking: why, which clinic, which time, then confirm. */
function VisitsCard({ view, link, lang, busy, load, when }: {
  view: FamilyView; link: string; lang: Lang; busy: boolean; load: Loader; when: (iso: string) => string
}) {
  const c = CARE_TEXT[lang]
  const x = CARER[lang]
  const [step, setStep] = useState<'none' | 'why' | 'where' | 'when'>('none')
  const [reason, setReason] = useState<VisitReason>('FOLLOW_UP')
  const [clinics, setClinics] = useState<Clinic[] | null>(null)
  const [clinic, setClinic] = useState<Clinic | null>(null)
  const [slots, setSlots] = useState<string[] | null>(null)
  const [slot, setSlot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const start = () => { setStep('why'); setClinic(null); setSlot(null); setError(null) }
  const pickReason = async (r: VisitReason) => {
    setReason(r); setStep('where')
    if (!clinics) {
      try { setClinics((await api.familyClinics(link, lang)).clinics.slice(0, 5)) } catch (e) { setError(e instanceof ApiError ? e.message : String(e)) }
    }
  }
  const pickClinic = async (cl: Clinic) => {
    setClinic(cl); setSlots(null); setSlot(null); setStep('when')
    try { setSlots((await api.familySlots(link, cl.id)).slots.slice(0, 12)) } catch (e) { setError(e instanceof ApiError ? e.message : String(e)) }
  }
  const book = async () => {
    if (!clinic || !slot) return
    const ok = await load(() => api.familyBook(link, clinic.id, slot, reason, lang), x.booked)
    if (ok) setStep('none')
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="tone-amber grid size-9 place-items-center rounded-xl"><Stethoscope className="size-5" aria-hidden /></span>
        <h2 className="flex-1 text-lg font-extrabold">{x.visits}</h2>
      </div>

      {view.visits.length === 0 ? <p className="text-muted">{x.noVisits}</p> : (
        <ul className="flex flex-col gap-2">
          {view.visits.map((v) => (
            <li key={v.id} className="rounded-2xl bg-surface-2 px-3 py-2.5">
              <p className="font-bold text-brand">{when(v.when)}</p>
              <p className="truncate font-semibold">{v.title}</p>
              {v.place && <p className="flex items-center gap-1.5 truncate text-sm text-muted"><MapPin className="size-3.5 shrink-0" aria-hidden /> {v.place}</p>}
            </li>
          ))}
        </ul>
      )}

      {step === 'none' ? (
        <Button variant="secondary" className="mt-4 w-full" icon={<CalendarPlus className="size-5" aria-hidden />} onClick={start}>{x.book}</Button>
      ) : (
        <div className="mt-4 rounded-2xl border border-brand/30 bg-brand-soft/30 p-3 sm:p-4">
          <div className="mb-3 flex items-center gap-2">
            <p className="flex-1 font-extrabold">{step === 'why' ? x.why : step === 'where' ? x.where : x.whenQ}</p>
            <button type="button" onClick={() => setStep(step === 'when' ? 'where' : step === 'where' ? 'why' : 'none')}
              className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-bold text-muted hover:text-ink">
              <ArrowLeft className="size-4" aria-hidden /> {step === 'why' ? x.cancel : x.back}
            </button>
          </div>
          {error && <p className="mb-2 text-sm font-semibold text-danger" role="alert">{error}</p>}

          {step === 'why' && (
            <div className="grid grid-cols-2 gap-2">
              {REASONS.map((r) => <Choice key={r} onClick={() => pickReason(r)}>{c.reasons[r]}</Choice>)}
            </div>
          )}

          {step === 'where' && (!clinics ? <Skeleton className="h-32" /> : (
            <div className="flex flex-col gap-2">
              {clinics.map((cl) => (
                <Choice key={cl.id} onClick={() => pickClinic(cl)}>
                  <span className="block font-bold">{cl.name}</span>
                  <span className="block text-sm font-normal text-muted">
                    {cl.distanceKm.toFixed(1)} km · {cl.hours}{cl.speaksYourLanguage ? ` · ${x.speaks}` : ''}
                  </span>
                </Choice>
              ))}
            </div>
          ))}

          {step === 'when' && (!slots ? <Skeleton className="h-24" /> : (
            <>
              <p className="mb-2 text-sm font-semibold text-muted">{clinic?.name}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((s) => (
                  <button key={s} type="button" onClick={() => setSlot(s)}
                    className={clsx('min-h-12 rounded-xl border px-2 text-sm font-bold',
                      slot === s ? 'border-brand bg-brand text-white' : 'border-line bg-surface hover:border-brand/50')}>
                    {when(s)}
                  </button>
                ))}
              </div>
              <Button className="mt-3 w-full" loading={busy} disabled={!slot} icon={<Check className="size-5" aria-hidden />} onClick={book}>{x.confirm}</Button>
            </>
          ))}
        </div>
      )}
    </Card>
  )
}

function Choice({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className="min-h-14 rounded-2xl border border-line bg-surface px-3 py-2 text-left font-bold shadow-card transition-colors hover:border-brand/60 hover:bg-brand-soft/40">
      {children}
    </button>
  )
}
