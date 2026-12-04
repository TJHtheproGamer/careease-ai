import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { AlarmClock, Bell, Check, Clock, Moon, Pill, Plus, Sun, Sunrise, Sunset, Tablets, Trash2, UtensilsCrossed, X } from 'lucide-react'
import { api, ApiError, formatTime, type Lang, type ScheduleItem } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { Button, Card, ErrorNote, PageHeader, Skeleton } from '../components/ui'
import { DoseRow } from '../components/DoseRow'
import { PhoneReminders } from '../components/PhoneReminders'

const inputCls = 'w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'

const FORM = {
  en: { dose: 'How much', dosePh: 'e.g. 1 tablet', food: 'Food', before: 'Before food', after: 'After food', other: 'Other…', time: 'What time', otherTime: 'Other time', pickTime: 'Pick at least one time' },
  ms: { dose: 'Berapa banyak', dosePh: 'cth. 1 biji', food: 'Makanan', before: 'Sebelum makan', after: 'Selepas makan', other: 'Lain…', time: 'Pukul berapa', otherTime: 'Masa lain', pickTime: 'Pilih sekurang-kurangnya satu masa' },
  zh: { dose: '吃多少', dosePh: '例如：1粒', food: '饭前饭后', before: '饭前', after: '饭后', other: '其他…', time: '几点吃', otherTime: '其他时间', pickTime: '请至少选一个时间' },
  ta: { dose: 'எவ்வளவு', dosePh: 'எ.கா. 1 மாத்திரை', food: 'உணவு', before: 'உணவுக்கு முன்', after: 'உணவுக்குப் பின்', other: 'மற்றவை…', time: 'எந்த நேரம்', otherTime: 'வேறு நேரம்', pickTime: 'குறைந்தது ஒரு நேரத்தைத் தேர்ந்தெடுக்கவும்' },
} as const

/** The four usual times as picture buttons: sunrise, sun, sunset, moon. */
const PRESET_TIMES = { morning: '08:00', afternoon: '13:00', evening: '18:00', night: '21:00' } as const

/** One step of the form: a coloured round picture with a short label, and the answer underneath. */
function Step({ Icon, colour, label, children }: { Icon: typeof Pill; colour: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="flex items-center gap-2.5 text-lg font-extrabold leading-tight">
        <span className="grid size-10 shrink-0 place-items-center rounded-full text-white" style={{ background: colour }}><Icon className="size-5" aria-hidden /></span>
        {label}
      </p>
      {children}
    </div>
  )
}

function AddMedicationForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { t, prefs } = usePreferences()
  const x = FORM[prefs.language]
  const parts = PARTS[prefs.language]
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [instructions, setInstructions] = useState('')
  const [picked, setPicked] = useState<string[]>(['morning'])
  const [extra, setExtra] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const reminders = [
    ...PART_ART.filter((p) => picked.includes(p.key)).map((p) => ({ time: PRESET_TIMES[p.key], label: parts[p.key] })),
    ...extra.map((time) => ({ time, label: '' })),
  ]

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (reminders.length === 0) { setErrors({ reminders: x.pickTime }); return }
    setSaving(true)
    setErrors({})
    setFormError(null)
    try {
      await api.addMedication({ name, dosage, instructions, reminders })
      onDone()
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields)
      else setFormError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const togglePart = (key: string) => setPicked(picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key])
  const foodChips = [x.before, x.after]

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={submit}
      className="overflow-hidden"
    >
      <Card className="mb-6 flex flex-col gap-5 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white shadow-card"><Plus className="size-7" strokeWidth={3} aria-hidden /></span>
          <h2 className="flex-1 text-xl font-extrabold">{t('addMedicine')}</h2>
          <button type="button" onClick={onCancel} className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2 hover:brightness-95" aria-label={t('cancel')}>
            <X className="size-6" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
        <Step Icon={Pill} colour="#0e7c6b" label={t('medicineName')}>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Metformin" required maxLength={80} aria-label={t('medicineName')} />
          {errors.name && <span className="text-base text-danger">{errors.name}</span>}
        </Step>

        <Step Icon={Tablets} colour="#2563eb" label={x.dose}>
          <input className={inputCls} value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder={x.dosePh} maxLength={60} aria-label={x.dose} />
        </Step>
        </div>

        <Step Icon={UtensilsCrossed} colour="#d97706" label={x.food}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {foodChips.map((c) => {
              const on = instructions === c
              return (
                <button key={c} type="button" aria-pressed={on} onClick={() => setInstructions(on ? '' : c)}
                  className={clsx('inline-flex min-h-14 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-lg font-bold leading-tight [overflow-wrap:anywhere]',
                    on ? 'border-[#d97706] bg-[#d97706] text-white' : 'border-[#d97706]/40 bg-[#d97706]/10')}>
                  {on && <Check className="size-5 shrink-0" strokeWidth={3} aria-hidden />}{c}
                </button>
              )
            })}
            <input className={inputCls + ' col-span-2 min-h-14 sm:col-span-1'} value={foodChips.includes(instructions as never) ? '' : instructions}
              onChange={(e) => setInstructions(e.target.value)} placeholder={x.other} maxLength={300} aria-label={t('instructions')} />
          </div>
        </Step>

        <Step Icon={AlarmClock} colour="#7c3aed" label={x.time}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PART_ART.map(({ key, Icon, colour }) => {
              const on = picked.includes(key)
              return (
                <button key={key} type="button" aria-pressed={on} onClick={() => togglePart(key)}
                  className="relative flex min-h-28 flex-col items-center justify-center gap-1 rounded-3xl border-2 p-2.5 text-center transition-colors"
                  style={on ? { background: colour, borderColor: colour, color: '#fff' } : { background: `${colour}1a`, borderColor: `${colour}40` }}>
                  {on && <Check className="absolute right-2 top-2 size-5" strokeWidth={3} aria-hidden />}
                  <span className="grid size-12 place-items-center rounded-full" style={on ? { background: '#ffffff33' } : { background: colour, color: '#fff' }}>
                    <Icon className="size-7" aria-hidden />
                  </span>
                  <span className="text-lg font-extrabold leading-tight [overflow-wrap:anywhere]">{parts[key]}</span>
                  <span className="text-base font-semibold opacity-80">{formatTime(PRESET_TIMES[key])}</span>
                </button>
              )
            })}
          </div>
          {extra.map((time, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="time" required className={inputCls + ' max-w-48'} value={time}
                onChange={(e) => setExtra(extra.map((v, j) => (j === i ? e.target.value : v)))} aria-label={`${x.otherTime} ${i + 1}`} />
              <button type="button" onClick={() => setExtra(extra.filter((_, j) => j !== i))} className="grid size-12 shrink-0 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger" aria-label={t('delete')}>
                <Trash2 className="size-5" />
              </button>
            </div>
          ))}
          {extra.length < 2 && (
            <button type="button" onClick={() => setExtra([...extra, '10:00'])} className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full border-2 border-dashed border-line px-4 text-base font-bold text-muted hover:border-brand hover:text-brand">
              <Clock className="size-5" aria-hidden /> {x.otherTime}
            </button>
          )}
          {errors.reminders && <span className="text-base font-semibold text-danger">{errors.reminders}</span>}
        </Step>

        {formError && <ErrorNote message={formError} />}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button type="submit" size="lg" loading={saving} icon={<Check className="size-6" strokeWidth={3} />}>{t('save')}</Button>
          <Button type="button" size="lg" variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
        </div>
      </Card>
    </motion.form>
  )
}

const PARTS = {
  en: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night', taken: 'taken' },
  ms: { morning: 'Pagi', afternoon: 'Tengah hari', evening: 'Petang', night: 'Malam', taken: 'diambil' },
  zh: { morning: '早上', afternoon: '中午', evening: '傍晚', night: '晚上', taken: '已吃' },
  ta: { morning: 'காலை', afternoon: 'மதியம்', evening: 'மாலை', night: 'இரவு', taken: 'எடுத்தது' },
} as const

/** The time of day as a picture: sunrise, sun, sunset or moon, each in its own colour. */
const PART_ART = [
  { key: 'morning', Icon: Sunrise, colour: '#f59e0b', until: 11 },
  { key: 'afternoon', Icon: Sun, colour: '#f97316', until: 16 },
  { key: 'evening', Icon: Sunset, colour: '#e05d44', until: 20 },
  { key: 'night', Icon: Moon, colour: '#6366f1', until: 24 },
] as const
const partOf = (time: string) => PART_ART.find((p) => Number(time.slice(0, 2)) < p.until) ?? PART_ART[3]

/** Today's doses grouped under a sun / moon picture, with a row of pills showing how many are taken. */
function TodayByPartOfDay({ doses, lang, onChange }: { doses: ScheduleItem[]; lang: Lang; onChange: (d: ScheduleItem) => void }) {
  const x = PARTS[lang]
  const done = doses.filter((d) => d.status === 'TAKEN').length
  return (
    <div className="flex flex-col gap-5">
      {/* progress as pictures: one pill per dose, ticked when taken */}
      <div className="flex flex-wrap items-center gap-1.5" aria-label={`${done} / ${doses.length} ${x.taken}`}>
        {doses.map((d) => (
          <span key={d.reminderId} aria-hidden className={clsx('grid size-8 place-items-center rounded-full', d.status === 'TAKEN' ? 'bg-ok text-white' : 'bg-surface-2 text-muted')}>
            {d.status === 'TAKEN' ? <Check className="size-4" strokeWidth={3} /> : <Pill className="size-4 -rotate-45" />}
          </span>
        ))}
        <span className="ml-1 text-lg font-extrabold tabular-nums">{done}/{doses.length}</span>
      </div>
      {PART_ART.map(({ key, Icon, colour }) => {
        const list = doses.filter((d) => partOf(d.time).key === key)
        if (list.length === 0) return null
        return (
          <section key={key} aria-label={x[key]}>
            <h3 className="mb-2 flex items-center gap-2.5 text-lg font-extrabold">
              <span className="grid size-10 place-items-center rounded-full text-white" style={{ background: colour }}><Icon className="size-5" aria-hidden /></span>
              {x[key]}
            </h3>
            <ul className="flex flex-col gap-2">{list.map((d) => <DoseRow key={d.reminderId} dose={d} onChange={onChange} />)}</ul>
          </section>
        )
      })}
    </div>
  )
}

export default function Reminders() {
  const { t, prefs } = usePreferences()
  const schedule = useAsync(api.todaySchedule)
  const meds = useAsync(api.medications)
  const [adding, setAdding] = useState(false)

  const refresh = () => {
    schedule.reload()
    meds.reload()
  }

  const updateDose = (d: ScheduleItem) =>
    schedule.setData((schedule.data ?? []).map((x) => (x.reminderId === d.reminderId ? d : x)))

  const remove = async (id: number, name: string) => {
    if (!window.confirm(`${t('delete')} ${name}?`)) return
    await api.deleteMedication(id)
    refresh()
  }

  return (
    <>
      <PageHeader
        back="/dashboard"
        icon={<Bell className="size-6" />}
        title={t('myMedicines')}
        actions={!adding && <Button icon={<Plus className="size-5" />} onClick={() => setAdding(true)}>{t('addMedicine')}</Button>}
      />

      <AnimatePresence>
        {adding && <AddMedicationForm onCancel={() => setAdding(false)} onDone={() => { setAdding(false); refresh() }} />}
      </AnimatePresence>

      {schedule.error && <ErrorNote message={schedule.error} onRetry={schedule.reload} />}

      {schedule.loading && !schedule.data ? (
        <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : schedule.data?.length === 0 && !adding ? (
        // nothing yet: one big picture and one big button
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <span className="grid size-24 place-items-center rounded-full bg-brand-soft text-brand"><Pill className="size-12 -rotate-45" aria-hidden /></span>
          <p className="text-xl font-extrabold">{t('noDoses')}</p>
          <Button size="lg" icon={<Plus className="size-6" />} onClick={() => setAdding(true)}>{t('addMedicine')}</Button>
        </Card>
      ) : (schedule.data?.length ?? 0) > 0 && (
        <div className={clsx('grid gap-6', (meds.data?.length ?? 0) > 0 && 'lg:grid-cols-5')}>
          <Card className="p-5 lg:col-span-3">
            <h2 className="mb-4 text-xl font-extrabold">{t('todaysMedicine')}</h2>
            <TodayByPartOfDay doses={schedule.data ?? []} lang={prefs.language} onChange={updateDose} />
            <PhoneReminders href="/api/calendar.ics" lang={prefs.language} className="mt-5" />
          </Card>

          {(meds.data?.length ?? 0) > 0 && (
            <Card className="p-5 lg:col-span-2">
              <h2 className="mb-3 text-xl font-extrabold">{t('myMedicines')}</h2>
              <ul className="flex flex-col gap-2">
                {meds.data?.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white"><Pill className="size-5 -rotate-45" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold leading-tight [overflow-wrap:anywhere]">{m.name}</p>
                      {/* each reminder time as a small sun / moon picture with the time */}
                      <p className="mt-1 flex flex-wrap gap-1.5">
                        {m.reminders.map((r) => {
                          const { Icon, colour } = partOf(r.time)
                          return (
                            <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-sm font-semibold">
                              <Icon className="size-4" style={{ color: colour }} aria-hidden /> {formatTime(r.time)}
                            </span>
                          )
                        })}
                      </p>
                    </div>
                    <button onClick={() => remove(m.id, m.name)} className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger" aria-label={`${t('delete')} ${m.name}`}>
                      <Trash2 className="size-5" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </>
  )
}
