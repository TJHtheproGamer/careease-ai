import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Check, Phone, RotateCcw, Siren, Stethoscope } from 'lucide-react'
import { api, ApiError, type TriageResult, type TriageSymptom } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { UX_TEXT } from '../i18n/ux'
import { AiBadge, Button, Skeleton, StatusPill, type StatusLevel } from './ui'

const LEVEL: Record<TriageResult['level'], StatusLevel> = { EMERGENCY: 'urgent', SEE_DOCTOR: 'watch', WATCH: 'ok' }
const DAYS = [0, 1, 3, 7]

/**
 * "How urgent is it?" inside the chat: tap what you feel, when it started and whether it is getting worse.
 * Java's fixed safety rules answer with a level, the reasons and how it was decided. Never a diagnosis.
 */
export function TriageFlow({ onDone }: { onDone?: (r: TriageResult) => void }) {
  const { prefs, speak } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const [symptoms, setSymptoms] = useState<TriageSymptom[] | null>(null)
  const [chosen, setChosen] = useState<string[]>([])
  const [days, setDays] = useState<number | null>(null)
  const [worse, setWorse] = useState<boolean | null>(null)
  const [result, setResult] = useState<TriageResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.triageSymptoms(prefs.language).then(setSymptoms).catch((e) => setError(e instanceof ApiError ? e.message : String(e)))
  }, [prefs.language])

  const toggle = (k: string) => setChosen((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]))
  const redChosen = !!symptoms?.some((s) => s.redFlag && chosen.includes(s.key))

  const check = async () => {
    setBusy(true)
    setError(null)
    try {
      const r = await api.triage(chosen, days ?? 0, !!worse, prefs.language)
      setResult(r)
      onDone?.(r)
      if (prefs.voiceMode) speak(`${r.title}. ${r.action}`)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setChosen([]); setDays(null); setWorse(null); setResult(null)
  }

  if (!symptoms) return error ? <p className="text-danger">{error}</p> : <Skeleton className="h-40" />

  if (result) {
    const level = LEVEL[result.level]
    const frame = level === 'urgent' ? 'border-danger/40' : level === 'watch' ? 'border-warn/40' : 'border-ok/40'
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx('rounded-3xl border-2 bg-surface p-5', frame)}>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill level={level} label={result.title} className="!text-base" />
          <AiBadge ai={false} />
        </div>
        <p className="mt-3 text-lg font-bold leading-snug">{result.action}</p>

        <h4 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-muted">{u.why}</h4>
        <ul className="mt-2 flex flex-col gap-1.5">
          {result.reasons.map((r) => <li key={r} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-brand" aria-hidden />{r}</li>)}
        </ul>
        <details className="mt-3 rounded-2xl bg-surface-2 px-4 py-2.5 text-sm">
          <summary className="min-h-8 cursor-pointer font-bold">{u.howDecided}</summary>
          <p className="mt-1 text-muted">{result.basedOn}</p>
        </details>

        <div className="mt-4 flex flex-wrap gap-2">
          {result.level === 'EMERGENCY' ? (
            <>
              <a href="tel:999" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-danger px-5 font-extrabold text-white"><Phone className="size-5" aria-hidden /> {u.call999}</a>
              <Link to="/emergency" className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-danger/40 px-4 font-bold text-danger"><Siren className="size-5" aria-hidden /> Emergency Mode</Link>
            </>
          ) : (
            <Link to="/medibridge/book?reason=UNWELL" className={clsx('inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 font-extrabold',
              result.level === 'SEE_DOCTOR' ? 'bg-brand text-white' : 'border border-line bg-surface text-brand')}>
              <Stethoscope className="size-5" aria-hidden /> {u.bookDoctor}
            </Link>
          )}
          <Button variant="ghost" onClick={reset} icon={<RotateCcw className="size-4" />}>{u.startAgain}</Button>
        </div>
      </motion.div>
    )
  }

  const chip = (s: TriageSymptom) => (
    <button key={s.key} onClick={() => toggle(s.key)} aria-pressed={chosen.includes(s.key)}
      className={clsx('min-h-11 rounded-full border-2 px-3.5 text-sm font-bold transition-colors',
        chosen.includes(s.key)
          ? s.redFlag ? 'border-danger bg-danger-soft text-danger' : 'border-brand bg-brand-soft text-brand'
          : 'border-line bg-surface hover:border-muted')}>
      {chosen.includes(s.key) && <Check className="-ml-0.5 mr-1 inline size-4" aria-hidden />}{s.name}
    </button>
  )

  return (
    <div className="rounded-3xl border border-line bg-surface p-5">
      <p className="font-bold">{u.triageAsk}</p>
      <p className="mt-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-danger"><Siren className="size-3.5" aria-hidden /> {u.warningSigns}</p>
      <div className="mt-2 flex flex-wrap gap-2">{symptoms.filter((s) => s.redFlag).map(chip)}</div>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-wide text-muted">{u.otherFeelings}</p>
      <div className="mt-2 flex flex-wrap gap-2">{symptoms.filter((s) => !s.redFlag).map(chip)}</div>

      <AnimatePresence>
        {redChosen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-danger-soft p-3 font-bold text-danger" role="alert">
            <Siren className="size-5" aria-hidden /> <span className="flex-1">{u.redFlagNow}</span>
            <a href="tel:999" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-danger px-4 text-white"><Phone className="size-4" aria-hidden /> 999</a>
          </motion.div>
        )}
      </AnimatePresence>

      {chosen.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="mt-5 font-bold">{u.whenStarted}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[u.today, u.yesterday, u.days23, u.week].map((label, i) => (
              <button key={label} onClick={() => setDays(DAYS[i])} aria-pressed={days === DAYS[i]}
                className={clsx('min-h-11 rounded-2xl border-2 px-2 text-sm font-bold', days === DAYS[i] ? 'border-brand bg-brand-soft text-brand' : 'border-line')}>{label}</button>
            ))}
          </div>
          <p className="mt-4 font-bold">{u.gettingWorse}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-xs">
            {[true, false].map((v) => (
              <button key={String(v)} onClick={() => setWorse(v)} aria-pressed={worse === v}
                className={clsx('min-h-11 rounded-2xl border-2 font-bold', worse === v ? 'border-brand bg-brand-soft text-brand' : 'border-line')}>{v ? u.yes : u.no}</button>
            ))}
          </div>
          {error && <p className="mt-3 font-semibold text-danger">{error}</p>}
          <Button size="lg" className="mt-5 w-full sm:w-auto" disabled={days === null || worse === null} loading={busy} onClick={check}>{u.check}</Button>
        </motion.div>
      )}
    </div>
  )
}
