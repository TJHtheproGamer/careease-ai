import { useState, type FormEvent } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { AlertOctagon, BellRing, CalendarCheck, Check, CheckCircle2, Clock, Pill, Trash2, UserPlus, Users, XCircle } from 'lucide-react'
import { api, ApiError, formatTime, type CaregiverAlert, type CaregiverView } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { Badge, Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'

const STATUS_STYLE = {
  TAKEN: { tone: 'ok', icon: CheckCircle2 },
  MISSED: { tone: 'danger', icon: XCircle },
  DUE: { tone: 'warn', icon: Clock },
  UPCOMING: { tone: 'neutral', icon: Clock },
} as const

const ALERT_ICON: Record<CaregiverAlert['type'], typeof BellRing> = {
  EMERGENCY: AlertOctagon, MISSED_DOSE: Pill, APPOINTMENT: CalendarCheck,
}

/** The family view: medicine acknowledgements for today, the alert outbox, and who the family members are. */
export default function Caregiver() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const c = CARE_TEXT[lang]
  const view = useAsync(() => api.caregiverView(lang), [lang])
  const [form, setForm] = useState({ name: '', relation: '', phone: '' })
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<CaregiverView>) => {
    setBusy(true)
    setFormError(null)
    try {
      view.setData(await action())
      return true
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong.')
      return false
    } finally {
      setBusy(false)
    }
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (await run(() => api.addCaregiver(form, lang))) setForm({ name: '', relation: '', phone: '' })
  }

  const when = (iso: string) => new Date(iso).toLocaleString(LOCALE[lang], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const v = view.data

  return (
    <>
      <PageHeader back="/medibridge" icon={<Users className="size-6" />} title={c.familyTitle} subtitle={c.familyIntro} />
      {view.error && <ErrorNote message={view.error} onRetry={view.reload} />}
      {!v && !view.error && <Skeleton className="h-64" />}
      {v && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="flex flex-col gap-6 lg:col-span-3">
            <Card className="p-5">
              <h2 className="mb-1 text-lg font-bold">{c.todayMeds} · {v.patientName}</h2>
              <p className="mb-3 text-sm text-muted">{c.missedRule}</p>
              {v.doses.length === 0 && <p className="text-muted">{c.noMeds}</p>}
              <ul className="divide-y divide-line">
                {v.doses.map((d) => {
                  const st = STATUS_STYLE[d.caregiverStatus]
                  const Icon = st.icon
                  return (
                    <li key={d.reminderId} className="flex items-center gap-3 py-3">
                      <span className="w-20 shrink-0 font-semibold tabular-nums">{formatTime(d.time)}</span>
                      <span className="min-w-0 flex-1 truncate font-medium">{d.medicationName}</span>
                      <Badge tone={st.tone}><Icon className="size-3.5" aria-hidden /> {c.status[d.caregiverStatus]}</Badge>
                    </li>
                  )
                })}
              </ul>
            </Card>

            <Card className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <BellRing className="size-5 text-brand" aria-hidden />
                <h2 className="text-lg font-bold">{c.alerts}</h2>
                {v.unseen > 0 && <Badge tone="danger">{v.unseen} {c.unseen}</Badge>}
              </div>
              {v.alerts.length === 0 && <p className="text-muted">{c.noAlerts}</p>}
              <ul className="flex flex-col gap-2">
                {v.alerts.map((a) => {
                  const Icon = ALERT_ICON[a.type]
                  return (
                    <motion.li key={a.id} layout className={clsx('flex gap-3 rounded-xl border p-3',
                      a.seen ? 'border-line opacity-70' : a.severity === 'HIGH' ? 'border-danger/40 bg-danger-soft/50' : 'border-brand/30 bg-brand-soft/40')}>
                      <Icon className={clsx('mt-0.5 size-5 shrink-0', a.severity === 'HIGH' ? 'text-danger' : 'text-brand')} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{a.message}</p>
                        <p className="mt-1 text-xs text-muted">{when(a.time)} · {c.sentTo}: {a.recipients || '—'}</p>
                      </div>
                      {a.seen ? (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-muted"><Check className="size-4" /> {c.seen}</span>
                      ) : (
                        <Button variant="ghost" className="shrink-0 text-sm" disabled={busy} onClick={() => run(() => api.markAlertSeen(a.id, lang))}>{c.markSeen}</Button>
                      )}
                    </motion.li>
                  )
                })}
              </ul>
            </Card>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card className="p-5">
              <h2 className="mb-3 text-lg font-bold">{c.people}</h2>
              <ul className="mb-4 flex flex-col gap-2">
                {v.caregivers.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-xl bg-surface-2 px-3 py-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand">{p.name.charAt(0)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{p.name}</p>
                      <p className="truncate text-sm text-muted">{[p.relation, p.phone].filter(Boolean).join(' · ')}</p>
                    </div>
                    <button aria-label={`${c.remove} ${p.name}`} disabled={busy} onClick={() => run(() => api.removeCaregiver(p.id, lang))}
                      className="grid size-10 place-items-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <form onSubmit={add} className="flex flex-col gap-2 border-t border-line pt-4">
                {(['name', 'relation', 'phone'] as const).map((k) => (
                  <label key={k} className="flex flex-col gap-1 text-sm font-semibold">
                    {c[k]}
                    <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} inputMode={k === 'phone' ? 'tel' : undefined}
                      className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                ))}
                {formError && <p className="text-sm text-danger" role="alert">{formError}</p>}
                <Button type="submit" loading={busy} icon={<UserPlus className="size-5" />} disabled={!form.name.trim()}>{c.addPerson}</Button>
              </form>
            </Card>
            <SafetyNote>{c.outboxNote}</SafetyNote>
          </div>
        </div>
      )}
    </>
  )
}
