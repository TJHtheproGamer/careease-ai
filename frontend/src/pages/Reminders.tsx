import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Plus, Trash2, X } from 'lucide-react'
import { api, ApiError, formatTime, type ScheduleItem } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'
import { DoseRow } from '../components/DoseRow'

const inputCls = 'w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'

function AddMedicationForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { t } = usePreferences()
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [instructions, setInstructions] = useState('')
  const [times, setTimes] = useState([{ time: '08:00', label: '' }])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    setFormError(null)
    try {
      await api.addMedication({ name, dosage, instructions, reminders: times.map((x) => ({ time: x.time, label: x.label })) })
      onDone()
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields)
      else setFormError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={submit}
      className="overflow-hidden"
    >
      <Card className="mb-6 flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('addMedicine')}</h2>
          <button type="button" onClick={onCancel} className="grid size-10 place-items-center rounded-lg hover:bg-surface-2" aria-label={t('cancel')}>
            <X className="size-5" />
          </button>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">{t('medicineName')}</span>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Metformin" required maxLength={80} />
          {errors.name && <span className="text-sm text-danger">{errors.name}</span>}
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">{t('dosage')}</span>
            <input className={inputCls} value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder={t('phDosage')} maxLength={60} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">{t('instructions')}</span>
            <input className={inputCls} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder={t('phInstructions')} maxLength={300} />
          </label>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 font-semibold">{t('reminderTimes')}</legend>
          {times.map((row, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="time"
                required
                className={inputCls + ' max-w-40'}
                value={row.time}
                onChange={(e) => setTimes(times.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))}
                aria-label={`${t('reminderTimes')} ${i + 1}`}
              />
              <input
                className={inputCls}
                placeholder={t('phLabel')}
                value={row.label}
                maxLength={40}
                onChange={(e) => setTimes(times.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
              />
              {times.length > 1 && (
                <button type="button" onClick={() => setTimes(times.filter((_, j) => j !== i))} className="grid size-12 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface-2" aria-label={t('delete')}>
                  <Trash2 className="size-5" />
                </button>
              )}
            </div>
          ))}
          {errors.reminders && <span className="text-sm text-danger">{errors.reminders}</span>}
          {times.length < 6 && (
            <button type="button" onClick={() => setTimes([...times, { time: '20:00', label: '' }])} className="inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold text-brand hover:bg-brand-soft">
              <Plus className="size-4" /> {t('addTime')}
            </button>
          )}
        </fieldset>
        {formError && <ErrorNote message={formError} />}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
          <Button type="submit" loading={saving}>{t('save')}</Button>
        </div>
      </Card>
    </motion.form>
  )
}

export default function Reminders() {
  const { t } = usePreferences()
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
        back="/medibridge"
        icon={<Bell className="size-6" />}
        title={t('myMedicines')}
        subtitle={t('remindersIntro')}
        actions={!adding && <Button icon={<Plus className="size-5" />} onClick={() => setAdding(true)}>{t('addMedicine')}</Button>}
      />

      <AnimatePresence>
        {adding && <AddMedicationForm onCancel={() => setAdding(false)} onDone={() => { setAdding(false); refresh() }} />}
      </AnimatePresence>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="mb-4 text-lg font-bold">{t('todaysMedicine')}</h2>
          {schedule.error && <ErrorNote message={schedule.error} onRetry={schedule.reload} />}
          {schedule.loading && !schedule.data ? (
            <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : schedule.data?.length === 0 ? (
            <p className="rounded-xl bg-surface-2 p-6 text-center text-muted">{t('noDoses')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {schedule.data?.map((d) => <DoseRow key={d.reminderId} dose={d} onChange={updateDose} />)}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-3 text-lg font-bold">{t('myMedicines')}</h2>
            <ul className="flex flex-col divide-y divide-line">
              {meds.data?.map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{m.name} {m.dosage && <span className="font-normal text-muted">· {m.dosage}</span>}</div>
                    {m.instructions && <div className="text-sm text-muted">{m.instructions}</div>}
                    <div className="mt-1 text-xs font-medium text-brand">{m.reminders.map((r) => formatTime(r.time)).join(' · ')}</div>
                  </div>
                  <button onClick={() => remove(m.id, m.name)} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger" aria-label={`${t('delete')} ${m.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <SafetyNote>{t('safetyNote')}</SafetyNote>
        </div>
      </div>
    </>
  )
}
