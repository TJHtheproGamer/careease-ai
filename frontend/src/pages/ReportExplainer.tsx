import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  ArrowDown, ArrowUp, Camera, Check, CheckCircle2, ClipboardCopy, FileText, FlaskConical, HelpCircle, Lightbulb,
  Minus, Ruler, Sparkles, Trash2, Wand2,
} from 'lucide-react'
import { api, ApiError, type LabReport, type LabReportSummary, type LabResult, type LabStatus } from '../lib/api'
import { shrinkImage } from '../lib/image'
import { useDraft } from '../lib/useDraft'
import { useSystemStatus } from '../lib/SystemStatus'
import { usePreferences } from '../context/Preferences'
import { REPORT_TEXT } from '../i18n/report'
import { LOCALE } from '../i18n/care'
import { AiBadge, Badge, Button, Card, CareNote, EaseAvatar, ErrorNote, PageHeader, SafetyNote, SpeakButton, StatusPill } from '../components/ui'
import { UX_TEXT } from '../i18n/ux'
import { AnimatePresence } from 'framer-motion'

const TONE: Record<LabStatus, 'ok' | 'warn' | 'danger' | 'neutral'> = { WITHIN: 'ok', BELOW: 'warn', ABOVE: 'danger', NO_RANGE: 'neutral' }
const MARKER: Record<LabStatus, string> = { WITHIN: 'bg-ok', BELOW: 'bg-warn', ABOVE: 'bg-danger', NO_RANGE: 'bg-muted' }
const STATUS_ICON: Record<LabStatus, typeof Check> = { WITHIN: CheckCircle2, BELOW: ArrowDown, ABOVE: ArrowUp, NO_RANGE: Minus }

/** A bar showing the report's range (green) and where the value sits. Purely a drawing of numbers Java sent. */
function RangeGauge({ r }: { r: LabResult }) {
  if (!r.range) return null
  const { low, high } = r.range
  let min: number, max: number
  if (low != null && high != null) {
    const pad = (high - low) * 0.6
    min = Math.max(0, Math.min(low - pad, r.value - pad * 0.2))
    max = Math.max(high + pad, r.value + pad * 0.2)
  } else if (high != null) {
    min = 0
    max = Math.max(high * 1.6, r.value * 1.15)
  } else {
    min = 0
    max = Math.max((low ?? 0) * 2, r.value * 1.15)
  }
  const pos = (v: number) => `${((v - min) / (max - min)) * 100}%`
  const zoneL = low ?? min, zoneH = high ?? max
  return (
    <div className="mt-3" aria-hidden>
      <div className="relative h-3 rounded-full bg-surface-2">
        <div className="absolute inset-y-0 rounded-full bg-ok/30" style={{ left: pos(zoneL), width: `calc(${pos(zoneH)} - ${pos(zoneL)})` }} />
        <motion.div initial={{ left: pos(min) }} animate={{ left: pos(r.value) }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}
          className={clsx('absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow', MARKER[r.status])} />
      </div>
      <div className="relative mt-1 h-4 text-[0.7rem] tabular-nums text-muted">
        {low != null && <span className="absolute -translate-x-1/2" style={{ left: pos(low) }}>{low}</span>}
        {high != null && <span className="absolute -translate-x-1/2" style={{ left: pos(high) }}>{high}</span>}
      </div>
    </div>
  )
}

function Quadrant({ icon, title, children, className }: { icon: React.ReactNode; title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx('rounded-xl bg-surface-2/70 p-3', className)}>
      <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">{icon} {title}</p>
      {children}
    </div>
  )
}

/** The visual card for one result: what was measured, what it means, is it in range, what to ask. */
function ResultCard({ r, i }: { r: LabResult; i: number }) {
  const { prefs } = usePreferences()
  const rt = REPORT_TEXT[prefs.language]
  const Icon = STATUS_ICON[r.status]
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}>
      <Card className={clsx('h-full overflow-hidden border-l-4', r.status === 'WITHIN' ? 'border-l-ok' : r.status === 'NO_RANGE' ? 'border-l-line' : r.status === 'ABOVE' ? 'border-l-danger' : 'border-l-warn')}>
        <div className="flex items-start justify-between gap-3 px-4 pt-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold leading-tight">{r.name}</h3>
            {!r.known && <p className="text-xs text-muted">{rt.unknownTest}</p>}
          </div>
          <Badge tone={TONE[r.status]} className="shrink-0 text-sm"><Icon className="size-3.5" aria-hidden /> {rt.status[r.status]}</Badge>
        </div>
        <div className="grid gap-2 p-4 sm:grid-cols-2">
          <Quadrant icon={<FlaskConical className="size-3.5" />} title={rt.measured}>
            <p className="text-sm">{r.known ? r.name : r.nameAsWritten}</p>
            <p className="mt-1.5 break-words rounded-md bg-surface px-2 py-1 font-mono text-[0.7rem] text-muted" title={rt.original}>{r.line}</p>
          </Quadrant>
          <Quadrant icon={<Lightbulb className="size-3.5" />} title={rt.meaning}>
            <p className="text-sm leading-relaxed">{r.meaning}</p>
          </Quadrant>
          <Quadrant icon={<Ruler className="size-3.5" />} title={rt.inRange}>
            <p className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tabular-nums">{r.valueText}</span>
              <span className="text-sm text-muted">{r.unit}</span>
            </p>
            <p className="text-xs text-muted">{rt.range}: {r.range ? `${r.range.text} ${r.unit}` : rt.noRange}</p>
            <RangeGauge r={r} />
            <p className={clsx('mt-1 text-sm font-semibold', r.status === 'WITHIN' ? 'text-ok' : r.status === 'NO_RANGE' ? 'text-muted' : r.status === 'ABOVE' ? 'text-danger' : 'text-warn')}>{r.statusText}</p>
            {r.outsideNote && <p className="mt-1 text-xs leading-relaxed text-muted">{r.outsideNote}</p>}
          </Quadrant>
          <Quadrant icon={<HelpCircle className="size-3.5" />} title={rt.ask}>
            {r.question ? (
              <p className="text-sm font-medium leading-relaxed">“{r.question}”</p>
            ) : (
              <p className="flex items-center gap-1.5 text-sm text-ok"><CheckCircle2 className="size-4" /> {r.statusText}</p>
            )}
          </Quadrant>
        </div>
      </Card>
    </motion.div>
  )
}

/**
 * Medical Report Explainer / Visualizer. The Java backend reads each result line, matches it to its glossary,
 * compares it only with the range printed on the report and writes the explanation and doctor questions.
 * This page turns that into visual cards. It never diagnoses or suggests treatment.
 */
export default function ReportExplainer() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const rt = REPORT_TEXT[lang]
  const status = useSystemStatus()
  const [text, setText, clearDraft] = useDraft('report') // kept on this device until it is explained
  const [report, setReport] = useState<LabReport | null>(null)
  const [history, setHistory] = useState<LabReportSummary[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [onlyOutside, setOnlyOutside] = useState(false)
  const [copied, setCopied] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const loadHistory = () => api.reports().then(setHistory).catch(() => {})
  useEffect(() => { loadHistory() }, [])
  // switching language re-asks Java for the same report in the new language
  useEffect(() => {
    if (report) api.report(report.id, lang).then(setReport).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  const run = async (action: () => Promise<LabReport>) => {
    setBusy(true)
    setError(null)
    try {
      const started = Date.now()
      const r = await action()
      // let the three reading steps play out (about two seconds) so the person sees what is being done
      const wait = prefs.reduceMotion ? 0 : Math.max(0, 2200 - (Date.now() - started))
      await new Promise((ok) => setTimeout(ok, wait))
      setReport(r)
      clearDraft()
      setOnlyOutside(false)
      loadHistory()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const trySample = async () => {
    const s = await api.sampleReport()
    setText(s.text)
    run(() => api.explainReport(s.text, lang, true))
  }

  const onPhoto = async (file?: File) => {
    if (!file) return
    run(async () => api.explainReportPhoto(await shrinkImage(file), lang))
  }

  const shown = useMemo(() => (report ? report.results.filter((r) => !onlyOutside || r.status === 'BELOW' || r.status === 'ABOVE') : []), [report, onlyOutside])
  const questions = useMemo(() => (report ? [...report.results.map((r) => r.question).filter((q): q is string => !!q), ...report.generalQuestions] : []), [report])
  const spoken = report ? report.results.map((r) => `${r.name}: ${r.valueText} ${r.unit}. ${r.statusText}.`).join(' ') : ''

  const copy = async () => {
    await navigator.clipboard?.writeText(questions.map((q, i) => `${i + 1}. ${q}`).join('\n')).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <PageHeader back="/medibridge" icon={<FileText className="size-6" />} title={rt.title} subtitle={rt.intro}
        actions={report ? <Button variant="secondary" icon={<Wand2 className="size-4" />} onClick={() => { setReport(null); setText('') }}>{rt.newReport}</Button> : undefined} />

      {error && <ErrorNote message={error} />}

      <AnimatePresence>{busy && <ReadingReveal />}</AnimatePresence>

      {!report && !busy && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="space-y-4 p-5">
            <div className="grid gap-2 sm:grid-cols-2">
              <Button size="lg" icon={<Sparkles className="size-5" />} onClick={trySample} loading={busy}>{rt.sample}</Button>
              <Button size="lg" variant="secondary" icon={<Camera className="size-5" />} onClick={() => fileRef.current?.click()} disabled={busy || status?.demoMode}>{rt.photo}</Button>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </div>
            {status?.demoMode && <p className="text-sm text-warn">{rt.photoNeedsAi}</p>}
            <label className="block">
              <span className="text-sm font-semibold">{rt.paste}</span>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder={rt.pasteHint}
                className="mt-1 w-full rounded-xl border border-line bg-surface p-3 font-mono text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <Button size="lg" className="w-full" icon={<FlaskConical className="size-5" />} loading={busy} disabled={!text.trim()}
              onClick={() => run(() => api.explainReport(text, lang))}>{busy ? rt.reading : rt.explain}</Button>
            <SafetyNote>{rt.safety}</SafetyNote>
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 font-bold">{rt.history}</h2>
            {history.length === 0 ? <p className="text-sm text-muted">{rt.noHistory}</p> : (
              <ul className="divide-y divide-line">
                {history.map((h) => (
                  <li key={h.id} className="flex items-center gap-2 py-2">
                    <button className="min-w-0 flex-1 text-left" onClick={() => run(() => api.report(h.id, lang))}>
                      <p className="text-sm font-semibold">{new Date(h.createdAt).toLocaleString(LOCALE[lang], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                      <p className="text-xs text-muted">{h.count} {rt.results} · {h.outsideCount} {rt.outside}</p>
                    </button>
                    <button aria-label={rt.delete} onClick={() => api.deleteReport(h.id).then(loadHistory)}
                      className="grid size-9 place-items-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger"><Trash2 className="size-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {report && (
        <>
          {/* Summary: a ring of results within the lab's own range, plus one dot per result */}
          <Card className="flex flex-wrap items-center gap-5 p-5">
            <RangeRing within={report.results.filter((r) => r.status === 'WITHIN').length} total={report.count} />
            <div className="flex flex-col gap-2">
              <p className="flex items-baseline gap-2"><span className="text-3xl font-extrabold tabular-nums">{report.count}</span><span className="text-muted">{rt.results}</span></p>
              {report.outsideCount > 0
                ? <StatusPill level="watch" label={`${report.outsideCount} ${rt.outside}`} />
                : <StatusPill level="ok" label={rt.allWithin} />}
            </div>
            <div className="flex flex-1 flex-wrap gap-1.5" aria-hidden>
              {report.results.map((r, i) => (
                <span key={i} title={r.name} className={clsx('size-3.5 rounded-full', MARKER[r.status])} />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex rounded-xl bg-surface-2 p-1" role="radiogroup">
                {[false, true].map((o) => (
                  <button key={String(o)} role="radio" aria-checked={onlyOutside === o} onClick={() => setOnlyOutside(o)}
                    className={clsx('min-h-9 rounded-lg px-3 text-sm font-semibold', onlyOutside === o ? 'bg-surface text-brand shadow-sm' : 'text-muted')}>
                    {o ? rt.filterOutside : rt.filterAll}
                  </button>
                ))}
              </div>
              <SpeakButton text={spoken} label={rt.readAloud} />
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            {shown.map((r, i) => <ResultCard key={`${report.id}-${r.line}`} r={r} i={i} />)}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Card className="p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-bold"><HelpCircle className="size-5 text-brand" /> {rt.ask}</h2>
                <Button variant="secondary" icon={copied ? <Check className="size-4" /> : <ClipboardCopy className="size-4" />} onClick={copy}>
                  {copied ? rt.copied : rt.copyQuestions}
                </Button>
              </div>
              <ol className="list-decimal space-y-2 pl-5">
                {questions.map((q, i) => (
                  <li key={i} className={clsx('leading-relaxed', i >= questions.length - report.generalQuestions.length && 'text-muted')}>{q}</li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-muted">{rt.generalQuestions}: {report.generalQuestions.length}</p>
            </Card>
            <Card className="p-5">
              <h2 className="mb-2 flex items-center gap-2 font-bold"><Sparkles className="size-5 text-accent" /> {rt.aiTitle}
              </h2>
              <div className="mb-2"><AiBadge ai={!!report.aiExplanation} withNote /></div>
              <p className={clsx('leading-relaxed', !report.aiExplanation && 'text-sm text-muted')}>{report.aiExplanation ?? rt.aiNone}</p>
            </Card>
          </div>
          <SafetyNote>{rt.safety}</SafetyNote>
          <CareNote />
        </>
      )}
    </div>
  )
}

/** The "wow" moment: a report sheet being read, with the three real steps Java does ticking off one by one. */
function ReadingReveal() {
  const { prefs } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const [done, setDone] = useState(0)
  useEffect(() => {
    const ids = [700, 1400, 2100].map((ms, i) => window.setTimeout(() => setDone(i + 1), ms))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [])
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" aria-live="polite">
      <Card className="flex flex-col items-center gap-6 p-8 md:flex-row md:items-center md:gap-10">
        <div className="relative h-48 w-40 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface-2 p-4" aria-hidden>
          {[80, 60, 90, 50, 75, 65, 85].map((w, i) => (
            <div key={i} className={clsx('mb-3 h-2.5 rounded-full', i < done * 2 + 1 ? 'bg-brand/40' : 'bg-line')} style={{ width: `${w}%` }} />
          ))}
          <div className="scan-line absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-brand/25 to-transparent" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <EaseAvatar size={44} thinking />
            <h2 className="text-xl font-extrabold">{u.reading}…</h2>
          </div>
          <ol className="mt-5 flex flex-col gap-3">
            {u.readSteps.map((step, i) => (
              <li key={step} className="flex items-center gap-3">
                <span className={clsx('grid size-8 shrink-0 place-items-center rounded-full border-2 transition-colors',
                  i < done ? 'border-ok bg-ok text-white' : i === done ? 'border-brand' : 'border-line')}>
                  {i < done ? <Check className="size-4" aria-hidden /> : i === done ? <span className="size-2.5 animate-pulse rounded-full bg-brand" /> : null}
                </span>
                <span className={clsx('font-semibold', i > done && 'text-muted')}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Card>
    </motion.div>
  )
}

/** Animated ring: how many results sit inside the lab's own printed range. */
function RangeRing({ within, total }: { within: number; total: number }) {
  const r = 34
  const c = 2 * Math.PI * r
  const pct = total ? within / total : 0
  return (
    <div className="relative size-24 shrink-0">
      <svg viewBox="0 0 80 80" className="size-24 -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--warn-soft)" strokeWidth="9" />
        <motion.circle cx="40" cy="40" r={r} fill="none" stroke="var(--ok)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ duration: 1.4, ease: 'easeOut', delay: 0.2 }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <span className="text-xl font-extrabold tabular-nums leading-none">{within}/{total}<span className="block text-[0.65rem] font-bold text-ok">✓</span></span>
      </div>
    </div>
  )
}
