import { useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { Check, Clock, Pill } from 'lucide-react'
import { api, formatTime, type ScheduleItem } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { Badge, SpeakButton } from './ui'

/** One dose in today's schedule, with a large "taken" button. */
export function DoseRow({ dose, onChange }: { dose: ScheduleItem; onChange: (d: ScheduleItem) => void }) {
  const { t, speak, prefs } = usePreferences()
  const [busy, setBusy] = useState(false)
  const taken = dose.status === 'TAKEN'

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
    <motion.li layout className={clsx('flex flex-wrap items-center gap-3 rounded-xl sm:flex-nowrap border p-3 transition-colors',
      taken ? 'border-transparent bg-ok-soft' : dose.status === 'DUE' ? 'border-warn/40 bg-warn-soft' : 'border-line bg-surface')}>
      <div className={clsx('grid size-11 shrink-0 place-items-center rounded-xl', taken ? 'bg-ok text-white' : 'bg-brand-soft text-brand')}>
        {taken ? <Check className="size-5" aria-hidden /> : <Pill className="size-5" aria-hidden />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={clsx('font-semibold', taken && 'text-muted line-through decoration-2')}>{dose.medicationName}</span>
          {dose.dosage && <span className="text-sm text-muted">{dose.dosage}</span>}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{formatTime(dose.time)}</span>
          {dose.label && <span>· {dose.label}</span>}
          {dose.status === 'DUE' && <Badge tone="warn">{t('due')}</Badge>}
        </div>
      </div>
      <div className="flex w-full items-center justify-end gap-1 sm:w-auto">
      <SpeakButton text={spoken} />
      <button
        onClick={toggle}
        disabled={busy}
        aria-pressed={taken}
        className={clsx('min-h-11 shrink-0 rounded-xl px-3.5 text-sm font-semibold transition-colors disabled:opacity-60',
          taken ? 'text-ok hover:bg-surface' : 'bg-brand text-white hover:bg-brand-strong')}
      >
        {taken ? t('undo') : t('markTaken')}
      </button>
      </div>
    </motion.li>
  )
}
