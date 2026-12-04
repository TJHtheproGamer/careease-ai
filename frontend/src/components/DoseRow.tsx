import { useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { Check, Pill, Volume2 } from 'lucide-react'
import { api, formatTime, type ScheduleItem } from '../lib/api'
import { usePreferences } from '../context/Preferences'

/**
 * One dose in today's schedule as a big picture card: a pill picture (a green tick once taken), the medicine name in
 * large type, the time, and one large button to tick it off. A round speaker reads the whole dose out.
 */
export function DoseRow({ dose, onChange }: { dose: ScheduleItem; onChange: (d: ScheduleItem) => void }) {
  const { t, speak, prefs } = usePreferences()
  const [busy, setBusy] = useState(false)
  const taken = dose.status === 'TAKEN'
  const due = dose.status === 'DUE'

  const toggle = async () => {
    setBusy(true)
    try {
      const updated = await api.markTaken(dose.reminderId, !taken)
      onChange(updated)
      if (!taken && prefs.voiceMode) speak(`${dose.medicationName}: ${t('taken')}`)
    } finally {
      setBusy(false)
    }
  }

  const spoken = [formatTime(dose.time), dose.medicationName, dose.dosage, dose.instructions].filter(Boolean).join('. ')

  return (
    <motion.li layout className={clsx('flex flex-wrap items-center gap-3 rounded-3xl border-2 p-3 transition-colors sm:flex-nowrap',
      taken ? 'border-ok/40 bg-ok-soft' : due ? 'border-warn/60 bg-warn-soft' : 'border-line bg-surface')}>
      <span className={clsx('relative grid size-14 shrink-0 place-items-center rounded-full text-white shadow-card', taken ? 'bg-ok' : 'bg-brand')}>
        {due && !taken && <span className="absolute inset-0 animate-ping rounded-full bg-warn/40" aria-hidden />}
        {taken ? <Check className="relative size-8" strokeWidth={3} aria-hidden /> : <Pill className="relative size-7 -rotate-45" aria-hidden />}
      </span>
      <div className="min-w-0 flex-1">
        <p className={clsx('text-lg font-extrabold leading-tight [overflow-wrap:anywhere]', taken && 'text-muted line-through decoration-2')}>{dose.medicationName}</p>
        <p className="text-base font-semibold text-muted">
          {formatTime(dose.time)}{dose.dosage && <span className="font-normal"> · {dose.dosage}</span>}
        </p>
      </div>
      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
        <button type="button" onClick={() => speak(spoken)} aria-label={`${t('readAloud')}: ${dose.medicationName}`} title={t('readAloud')}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-soft text-accent hover:brightness-95">
          <Volume2 className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={toggle} disabled={busy} aria-pressed={taken}
          aria-label={taken ? `${t('undo')}: ${dose.medicationName}` : `${t('markTaken')}: ${dose.medicationName}`}
          className={clsx('inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl px-4 text-base font-bold transition-colors disabled:opacity-60',
            taken ? 'border-2 border-ok/40 text-ok hover:bg-surface' : 'bg-brand text-white shadow-card hover:bg-brand-strong')}>
          <Check className="size-5" strokeWidth={3} aria-hidden /> {taken ? t('taken') : t('markTaken')}
        </button>
      </div>
    </motion.li>
  )
}
