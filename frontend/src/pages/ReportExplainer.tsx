import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  ArrowDown, ArrowUp, Camera, Check, ClipboardCopy, FileText, FlaskConical,
  Minus, Sparkles, Stethoscope, Volume2, Trash2, Wand2,
} from 'lucide-react'
import { api, ApiError, type LabReport, type LabReportSummary, type LabResult, type LabStatus } from '../lib/api'
import { shrinkImage } from '../lib/image'
import { useDraft } from '../lib/useDraft'
import { useSystemStatus } from '../lib/SystemStatus'
import { usePreferences } from '../context/Preferences'
import { REPORT_TEXT } from '../i18n/report'
import { LOCALE } from '../i18n/care'
import { AiBadge, Button, Card, CareNote, EaseAvatar, ErrorNote, PageHeader, SpeakButton } from '../components/ui'
import { UX_TEXT } from '../i18n/ux'
import { AnimatePresence } from 'framer-motion'

const STATUS_ICON: Record<LabStatus, typeof Check> = { WITHIN: Check, BELOW: ArrowDown, ABOVE: ArrowUp, NO_RANGE: Minus }
/** Solid colours for the round status pictures (green in range, amber low, red high, grey no range). */
const STATUS_COLOUR: Record<LabStatus, string> = { WITHIN: '#16a34a', BELOW: '#d97706', ABOVE: '#dc2626', NO_RANGE: '#94a3b8' }
/** One or two short words per status, so they always fit beside the picture. */
const SHORT = {
  en: { WITHIN: 'In range', BELOW: 'Low', ABOVE: 'High', NO_RANGE: 'No range', ask: 'Ask your doctor' },
  ms: { WITHIN: 'Dalam julat', BELOW: 'Rendah', ABOVE: 'Tinggi', NO_RANGE: 'Tiada julat', ask: 'Tanya doktor anda' },
  zh: { WITHIN: '在范围内', BELOW: '偏低', ABOVE: '偏高', NO_RANGE: '无范围', ask: '问问您的医生' },
  ta: { WITHIN: 'வரம்பில்', BELOW: 'குறைவு', ABOVE: 'அதிகம்', NO_RANGE: 'வரம்பு இல்லை', ask: 'மருத்துவரிடம் கேளுங்கள்' },
} as const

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
    <div className="mt-1" aria-hidden>
      <div className="relative h-4 overflow-hidden rounded-full bg-[#d97706]/35">
        <div className="absolute inset-y-0 right-0 bg-[#dc2626]/35" style={{ left: pos(zoneH) }} />
        <div className="absolute inset-y-0 bg-[#16a34a]/50" style={{ left: pos(zoneL), width: `calc(${pos(zoneH)} - ${pos(zoneL)})` }} />
        {low == null && <div className="absolute inset-y-0 left-0 bg-[#16a34a]/50" style={{ width: pos(zoneH) }} />}
      </div>
      <div className="relative -mt-[1.375rem] h-7">
        <motion.div initial={{ left: pos(min) }} animate={{ left: pos(r.value) }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}
          className="absolute top-0 size-7 -translate-x-1/2 rounded-full border-4 border-surface shadow-lift" style={{ background: STATUS_COLOUR[r.status] }} />
      </div>
      <div className="relative mt-0.5 h-4 text-xs font-semibold tabular-nums text-muted">
        {low != null && <span className="absolute -translate-x-1/2" style={{ left: pos(low) }}>{low}</span>}
        {high != null && <span className="absolute -translate-x-1/2" style={{ left: pos(high) }}>{high}</span>}
      </div>
    </div>
  )
}

/**
 * One result as a picture card: a big coloured circle (tick / arrow down / arrow up), the name, the number in large
 * type and a coloured bar showing where it sits. The plain explanation is read out by the speaker button.
 */
function ResultCard({ r, i }: { r: LabResult; i: number }) {
  const { prefs, speak, t } = usePreferences()
  const x = SHORT[prefs.language]
  const Icon = STATUS_ICON[r.status]
  const colour = STATUS_COLOUR[r.status]
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}>
      <section className="card flex h-full flex-col gap-3 rounded-3xl border-2 bg-surface p-4 shadow-card" style={{ borderColor: `${colour}55` }}>
        <div className="flex items-center gap-3">
          <span className="grid size-14 shrink-0 place-items-center rounded-full text-white shadow-card" style={{ background: colour }}>
            <Icon className="size-8" strokeWidth={3} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-extrabold leading-tight [overflow-wrap:anywhere]">{r.name}</h3>
            <p className="text-base font-bold" style={{ color: colour }}>{x[r.status]}</p>
          </div>
          {/* a round speaker only (no label), so the name always has room */}
          <button type="button" onClick={() => speak(`${r.name}. ${r.valueText} ${r.unit}. ${r.statusText}. ${r.meaning}`)}
            aria-label={`${t('readAloud')}: ${r.name}`} title={t('readAloud')}
            className="grid size-11 shrink-0 place-items-center self-start rounded-full bg-accent-soft text-accent hover:brightness-95">
            <Volume2 className="size-5" aria-hidden />
          </button>
        </div>
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-4xl font-extrabold tabular-nums">{r.valueText}</span>
          <span className="text-base font-semibold text-muted">{r.unit}</span>
        </p>
        <RangeGauge r={r} />
      </section>
    </motion.div>
  )
}

/** The summary as three big picture counts: how many in range, low and high. */
function CountTiles({ results }: { results: LabResult[] }) {
  const { prefs } = usePreferences()
  const x = SHORT[prefs.language]
  const groups = (['WITHIN', 'BELOW', 'ABOVE'] as const).map((st) => ({ st, n: results.filter((r) => r.status === st).length }))
  return (
    <div className="grid grid-cols-3 gap-3">
      {groups.map(({ st, n }) => {
        const Icon = STATUS_ICON[st]
        const colour = STATUS_COLOUR[st]
        return (
          <div key={st} className={clsx('flex flex-col items-center gap-1.5 rounded-3xl border-2 p-3 text-center', n === 0 && 'opacity-50')}
            style={{ background: `${colour}14`, borderColor: `${colour}40` }}>
            <span className="grid size-12 place-items-center rounded-full text-white" style={{ background: colour }}><Icon className="size-7" strokeWidth={3} aria-hidden /></span>
            <span className="text-3xl font-extrabold tabular-nums leading-none">{n}</span>
            <span className="text-sm font-bold leading-tight">{x[st]}</span>
          </div>
        )
      })}
    </div>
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

  // only the questions about this person's own results (the general ones made the page long)
  const questions = useMemo(() => (report ? report.results.map((r) => r.question).filter((q): q is string => !!q) : []), [report])
  const spoken = report ? report.results.map((r) => `${r.name}: ${r.valueText} ${r.unit}. ${r.statusText}.`).join(' ') : ''

  const copy = async () => {
    await navigator.clipboard?.writeText(questions.map((q, i) => `${i + 1}. ${q}`).join('\n')).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <PageHeader back="/dashboard" icon={<FileText className="size-6" />} title={rt.title}
        actions={report ? <>
          <SpeakButton text={spoken} label={rt.readAloud} className="min-h-11 px-4 text-base" />
          <Button variant="secondary" icon={<Wand2 className="size-4" />} onClick={() => { setReport(null); setText('') }}>{rt.newReport}</Button>
        </> : undefined} />

      {error && <ErrorNote message={error} />}

      <AnimatePresence>{busy && <ReadingReveal />}</AnimatePresence>

      {!report && !busy && (
        // the form fills the page; past reports only sit beside it when there are some
        <div className={clsx('grid gap-6', history.length > 0 && 'lg:grid-cols-[minmax(0,1fr)_300px]')}>
          <Card className="space-y-4 p-5 sm:p-6">
            {/* two big picture buttons (they stay tidy even with Elderly Mode's bigger text) */}
            <div className="grid grid-cols-2 gap-3">
              {([
                { label: rt.sample, Icon: Sparkles, colour: '#0e7c6b', onClick: trySample, off: busy },
                { label: rt.photo, Icon: Camera, colour: '#2563eb', onClick: () => fileRef.current?.click(), off: busy || !!status?.demoMode },
              ]).map(({ label, Icon, colour, onClick, off }) => (
                <button key={label} type="button" onClick={onClick} disabled={off}
                  style={{ background: `${colour}1a`, borderColor: `${colour}40` }}
                  className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-3xl border-2 p-3 text-center transition-transform hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
                  <span className="grid size-14 place-items-center rounded-full text-white shadow-card" style={{ background: colour }}><Icon className="size-7" aria-hidden /></span>
                  <span className="text-base font-extrabold leading-tight sm:text-lg">{label}</span>
                </button>
              ))}
              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </div>
            {status?.demoMode && <p className="text-sm text-warn">{rt.photoNeedsAi}</p>}
            <label className="block">
              <span className="text-base font-bold">{rt.paste}</span>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} placeholder={rt.pasteHint}
                className="mt-1 w-full rounded-2xl border border-line bg-surface p-4 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <Button size="lg" className="w-full" icon={<FlaskConical className="size-5" />} loading={busy} disabled={!text.trim()}
              onClick={() => run(() => api.explainReport(text, lang))}>{busy ? rt.reading : rt.explain}</Button>
          </Card>
          {history.length > 0 && <Card className="p-5">
            <h2 className="mb-3 font-bold">{rt.history}</h2>
            {(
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
          </Card>}
        </div>
      )}

      {report && (
        <>
          {/* Summary: three big picture counts (in range / low / high) */}
          <CountTiles results={report.results} />

          {/* two per row at most: names and numbers stay whole, even with Elderly Mode's bigger text */}
          <div className="grid gap-3 md:grid-cols-2">
            {report.results.map((r, i) => <ResultCard key={`${report.id}-${r.line}`} r={r} i={i} />)}
          </div>

          <div className={clsx('grid gap-6', report.aiExplanation && 'lg:grid-cols-2')}>
            {questions.length > 0 && <Card className="p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-bold"><Stethoscope className="size-5 text-brand" /> {SHORT[lang].ask}</h2>
                <Button variant="secondary" icon={copied ? <Check className="size-4" /> : <ClipboardCopy className="size-4" />} onClick={copy}>
                  {copied ? rt.copied : rt.copyQuestions}
                </Button>
              </div>
              <ol className="list-decimal space-y-2 pl-5">
                {questions.map((q, i) => (
                  <li key={i} className="leading-relaxed">{q}</li>
                ))}
              </ol>
            </Card>}
            {report.aiExplanation && (
              <Card className="p-5">
                <h2 className="mb-2 flex items-center gap-2 font-bold"><Sparkles className="size-5 text-accent" /> {rt.aiTitle}</h2>
                <div className="mb-2"><AiBadge ai withNote /></div>
                <p className="leading-relaxed">{report.aiExplanation}</p>
              </Card>
            )}
          </div>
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
