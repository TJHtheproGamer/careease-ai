import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import {
  ArrowDown, ArrowRight, ArrowUp, CheckCircle2, FileText, HelpCircle, Minus, Play, RotateCcw, ShieldCheck, Sparkles, Square,
} from 'lucide-react'
import { api, ApiError, type Lang, type LabReport, type LabResult, type LabStatus } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { STAGE_TEXT } from '../i18n/stage'
import { Logo } from '../components/AppShell'
import { CountUp, LangSwitch, MeshBackdrop, ScoreRing, SuccessBurst, ThemeFlip, ThinkingOrb, useStageTheme } from '../components/stage'

const LANGS: Lang[] = ['en', 'ms', 'zh', 'ta']
const STATUS_ICON: Record<LabStatus, typeof CheckCircle2> = { WITHIN: CheckCircle2, BELOW: ArrowDown, ABOVE: ArrowUp, NO_RANGE: Minus }
const STATUS_STYLE: Record<LabStatus, string> = {
  WITHIN: 'bg-ok-soft text-ok', BELOW: 'bg-warn-soft text-warn', ABOVE: 'bg-danger-soft text-danger', NO_RANGE: 'bg-surface-2 text-muted',
}
const ORDER: Record<LabStatus, number> = { ABOVE: 0, BELOW: 1, NO_RANGE: 2, WITHIN: 3 }

type Phase = 'input' | 'thinking' | 'result'

/** Stops the demo script cleanly: every wait checks it. */
class Stopped extends Error {}

/**
 * "Try it live": the hero moment. A lab report goes in; Ease visibly reads it (orb, wave, three real steps);
 * the result is revealed with a filling score ring, count-up values and cards that arrive one by one;
 * one tap re-explains everything in another language. Java does the reading through /reports/preview, which
 * saves nothing and calls no AI, so it is instant, works offline and never touches the person's own records.
 */
export default function TryLive() {
  const { prefs } = usePreferences()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const theme = useStageTheme()
  const startLang = (LANGS.includes(params.get('lang') as Lang) ? params.get('lang') : prefs.language) as Lang
  const [lang, setLang] = useState<Lang>(startLang)
  const st = STAGE_TEXT[lang]
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<Phase>('input')
  const [done, setDone] = useState(0)
  const [report, setReport] = useState<LabReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [demo, setDemo] = useState(false)
  const stopRef = useRef({ stopped: false })
  const textRef = useRef('')
  textRef.current = text

  const reduce = prefs.reduceMotion || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const wait = useCallback((ms: number) => new Promise<void>((resolve, reject) => {
    const token = stopRef.current
    window.setTimeout(() => (token.stopped ? reject(new Stopped()) : resolve()), ms)
  }), [])

  /** Puts the sample report in the box, a few lines at a time so the eye can follow it. */
  const fillExample = useCallback(async () => {
    setError(null)
    const { text: sample } = await api.sampleReport()
    if (reduce) { setText(sample); return }
    const lines = sample.split('\n')
    for (let i = 1; i <= lines.length; i++) {
      setText(lines.slice(0, i).join('\n'))
      await new Promise((r) => window.setTimeout(r, 45))
    }
  }, [reduce])

  const explain = useCallback(async (body: string, l: Lang) => {
    setError(null)
    setPhase('thinking')
    setDone(0)
    const ticks = reduce ? [] : [750, 1500, 2250].map((ms, i) => window.setTimeout(() => setDone(i + 1), ms))
    try {
      const [r] = await Promise.all([api.previewReport(body, l), new Promise((res) => window.setTimeout(res, reduce ? 0 : 2500))])
      setReport(r)
      setPhase('result')
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    } catch (e) {
      ticks.forEach((id) => window.clearTimeout(id))
      setError(e instanceof ApiError ? e.message : String(e))
      setPhase('input')
    }
  }, [reduce])

  /** The language switch: the screen words change at once and Java re-explains every result in that language. */
  const switchLang = useCallback(async (l: Lang) => {
    setLang(l)
    if (textRef.current.trim() && report) {
      try { setReport(await api.previewReport(textRef.current, l)) } catch { /* keep the last explanation */ }
    }
  }, [report])

  const reset = () => { setPhase('input'); setReport(null); setText(''); setError(null) }

  const stopDemo = () => { stopRef.current.stopped = true; setDemo(false) }

  /** Demo mode: the whole wow sequence, hands-free, for the stage. */
  const runDemo = useCallback(async () => {
    stopRef.current.stopped = true // an older run (or React's dev double start) stops here
    const token = { stopped: false }
    stopRef.current = token
    setDemo(true)
    try {
      setPhase('input'); setReport(null); setText(''); setLang('en')
      await wait(700)
      await fillExample()
      await wait(900)
      const sample = textRef.current
      if (token.stopped) throw new Stopped()
      await explain(sample, 'en')
      await wait(5200)
      document.getElementById('results')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      await wait(4200)
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      for (const l of ['ms', 'zh', 'ta', 'en'] as Lang[]) {
        await wait(l === 'ms' ? 1200 : 3000)
        setLang(l)
        setReport(await api.previewReport(sample, l))
      }
      await wait(2200)
      navigate('/impact?demo=1&lang=en')
    } catch (e) {
      if (!(e instanceof Stopped)) setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      if (stopRef.current === token) setDemo(false)
    }
  }, [explain, fillExample, navigate, reduce, wait])

  // the thinking steps: a fixed short pace so the moment reads well, never a plain spinner
  useEffect(() => { window.scrollTo(0, 0); return () => { stopRef.current.stopped = true } }, [])
  useEffect(() => {
    if (params.get('demo') === '1') runDemo()
    // run once when opened as /try?demo=1
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sorted = report ? [...report.results].sort((a, b) => ORDER[a.status] - ORDER[b.status]) : []
  const within = report ? report.results.filter((r) => r.status === 'WITHIN').length : 0
  const questions = report ? [...report.results.map((r) => r.question).filter((q): q is string => !!q), ...report.generalQuestions].slice(0, 5) : []

  return (
    <div className={clsx(theme.cls, 'relative min-h-dvh overflow-x-clip')} lang={lang}>
      <MeshBackdrop />
      <header className="sticky top-0 z-30 border-b border-line/40 bg-canvas/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 md:px-8">
          <Logo />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <LangSwitch value={lang} onChange={(l) => (demo ? undefined : switchLang(l))} label="top" />
            <ThemeFlip light={theme.light} onToggle={theme.toggle} labels={st} />
            {!demo && (
              <button onClick={runDemo} className="press inline-flex min-h-11 items-center gap-2 rounded-2xl bg-coral px-4 text-sm font-extrabold text-[#2a0f08]">
                <Play className="size-4" aria-hidden /> {st.demoMode}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-32 pt-6 md:px-8">
        <AnimatePresence mode="wait">
          {phase === 'input' && (
            <motion.section key="input" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}
              className="mx-auto max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-sm font-bold text-brand"><Sparkles className="size-4" aria-hidden /> {st.preview}</p>
              <h1 className="font-display mt-4 text-4xl font-extrabold leading-tight md:text-6xl">{st.tryTitle}</h1>
              <p className="mt-3 text-lg text-muted">{st.tryIntro}</p>
              <div className="glass mt-8 rounded-[2rem] p-5 md:p-6">
                <label htmlFor="report-text" className="flex items-center gap-2 text-sm font-bold text-muted"><FileText className="size-4" aria-hidden /> {st.pasteLabel}</label>
                <textarea id="report-text" value={text} onChange={(e) => setText(e.target.value)} rows={9} placeholder={st.pastePlaceholder} spellCheck={false}
                  aria-invalid={!!error}
                  className="mt-2 w-full resize-y rounded-2xl border border-line bg-surface/80 p-4 font-mono text-sm leading-relaxed outline-none focus:border-brand focus:ring-2 focus:ring-brand/25" />
                {error && <p className="mt-2 font-semibold text-danger" role="alert">{error}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button onClick={() => fillExample().catch((e) => setError(String(e)))} disabled={demo}
                    className="press inline-flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 font-bold text-brand">
                    <FileText className="size-5" aria-hidden /> {st.tryExample}
                  </button>
                  <button onClick={() => explain(text, lang)} disabled={!text.trim() || demo}
                    className="glow-btn ml-auto inline-flex min-h-14 items-center gap-2 rounded-2xl bg-brand px-6 text-lg font-extrabold text-white disabled:opacity-50 disabled:shadow-none">
                    {st.explain} <ArrowRight className="size-5" aria-hidden />
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {phase === 'thinking' && (
            <motion.section key="thinking" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.35 }}
              className="grid items-center gap-10 py-6 md:grid-cols-2">
              <ThinkingOrb title={st.thinking} steps={st.steps} done={done} />
              <div className="glass relative overflow-hidden rounded-[2rem] p-5" aria-hidden>
                <div className="scan-line absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-brand/25 to-transparent" />
                {text.split('\n').filter((l) => l.trim()).slice(0, 14).map((line, i) => {
                  const isResult = /\d/.test(line) && /\(|\b[HL]\b/.test(line)
                  return (
                    <motion.p key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                      className={clsx('flex items-center gap-2 truncate py-0.5 font-mono text-xs transition-colors duration-500',
                        done >= 2 && isResult ? 'text-ink' : 'text-muted')}>
                      <span className={clsx('size-1.5 shrink-0 rounded-full transition-colors duration-500', done >= 2 && isResult ? 'bg-brand' : 'bg-line')} />
                      {line.trim()}
                    </motion.p>
                  )
                })}
              </div>
            </motion.section>
          )}

          {phase === 'result' && report && (
            <motion.section key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="glass relative overflow-hidden rounded-[2rem] p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-8">
                  <div className="relative mx-auto sm:mx-0">
                    <ScoreRing within={within} total={report.count} label={st.within} />
                    <SuccessBurst />
                  </div>
                  <div className="min-w-[16rem] flex-1">
                    <p className="inline-flex items-center gap-2 rounded-full bg-ok-soft px-3 py-1 text-sm font-bold text-ok"><ShieldCheck className="size-4" aria-hidden /> {st.preview}</p>
                    <motion.h1 key={`h-${lang}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-display mt-3 text-3xl font-extrabold leading-tight md:text-5xl">{st.resultTitle}</motion.h1>
                    <motion.p key={`p-${lang}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-4 text-xl font-semibold">
                      <span className="mark" style={{ animationDelay: '1.4s' }}>{st.inRange(within, report.count)}</span>
                    </motion.p>
                    <p className={clsx('mt-2 flex items-center gap-2 text-lg font-bold', report.outsideCount ? 'text-warn' : 'text-ok')}>
                      {report.outsideCount ? <HelpCircle className="size-5" aria-hidden /> : <CheckCircle2 className="size-5" aria-hidden />}
                      {report.outsideCount ? st.toAsk(report.outsideCount) : st.allFine}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <span className="text-sm font-bold uppercase tracking-wide text-muted">{st.explainIn}</span>
                      <LangSwitch value={lang} onChange={(l) => (demo ? undefined : switchLang(l))} label="result" />
                    </div>
                  </div>
                </div>
              </div>

              <div id="results" className="grid scroll-mt-24 gap-4 pt-6 md:grid-cols-2">
                {sorted.map((r, i) => <StageResultCard key={`${lang}-${r.line}`} r={r} i={i} labels={st} />)}
              </div>

              {questions.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + sorted.length * 0.08 }}
                  className="glass mt-6 rounded-[2rem] p-6">
                  <h2 className="font-display flex items-center gap-2 text-xl font-bold"><HelpCircle className="size-5 text-coral" aria-hidden /> {st.askDoctor}</h2>
                  <ol className="mt-4 grid gap-2 md:grid-cols-2">
                    {questions.map((q, i) => (
                      <li key={q} className="flex gap-3 rounded-2xl bg-surface-2/70 p-3 font-medium">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-extrabold text-accent">{i + 1}</span>“{q}”
                      </li>
                    ))}
                  </ol>
                </motion.div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <p className="flex min-w-[16rem] flex-1 items-start gap-2 text-sm text-muted"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> {st.rulesNote}</p>
                <button onClick={reset} disabled={demo} className="press inline-flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 font-bold">
                  <RotateCcw className="size-4" aria-hidden /> {st.again}
                </button>
                <Link to={`/impact?lang=${lang}`} className="glow-btn inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-5 font-extrabold text-white">
                  {st.seeImpact} <ArrowRight className="size-5" aria-hidden />
                </Link>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {demo && (
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            className="glass fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-3 rounded-full py-2 pl-4 pr-2" role="status">
            <span className="size-2.5 animate-pulse rounded-full bg-coral" aria-hidden />
            <span className="font-bold">{st.demoRunning}</span>
            <button onClick={stopDemo} className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-sm font-bold">
              <Square className="size-3.5" aria-hidden /> {st.stop}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** One result: the value counts up, the marker slides to its place in the printed range, the key words get highlighted. */
function StageResultCard({ r, i, labels }: { r: LabResult; i: number; labels: { within: string; outside: string; noRange: string } }) {
  const Icon = STATUS_ICON[r.status]
  const delay = 0.5 + Math.min(i, 10) * 0.08
  const decimals = (r.valueText.split('.')[1] ?? '').replace(/\D/g, '').length
  const numeric = /^[\d.]+$/.test(r.valueText.trim())
  const chip = r.status === 'WITHIN' ? labels.within : r.status === 'NO_RANGE' ? labels.noRange : labels.outside
  return (
    <motion.article initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="glass lift rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold leading-tight">{r.name}</h3>
        <span className={clsx('inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm font-bold', STATUS_STYLE[r.status])}>
          <Icon className="size-4" aria-hidden /> {chip}
        </span>
      </div>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-display text-4xl font-extrabold">{numeric ? <CountUp value={r.value} decimals={decimals} /> : r.valueText}</span>
        <span className="text-muted">{r.unit}</span>
        {r.range && <span className="ml-auto text-sm text-muted">{r.range.text}</span>}
      </p>
      <MiniRange r={r} delay={delay} />
      <p className="mt-3 leading-relaxed text-muted">{r.meaning}</p>
      <p className={clsx('mt-2 font-semibold', r.status === 'WITHIN' ? 'text-ok' : r.status === 'NO_RANGE' ? 'text-muted' : 'text-ink')}>
        <span className={r.status === 'WITHIN' || r.status === 'NO_RANGE' ? '' : 'mark'} style={{ animationDelay: `${delay + 0.8}s` }}>{r.statusText}</span>
      </p>
    </motion.article>
  )
}

function MiniRange({ r, delay }: { r: LabResult; delay: number }) {
  if (!r.range) return null
  const { low, high } = r.range
  let min = 0, max: number
  if (low != null && high != null) {
    const pad = (high - low) * 0.6
    min = Math.max(0, Math.min(low - pad, r.value - pad * 0.2))
    max = Math.max(high + pad, r.value + pad * 0.2)
  } else if (high != null) {
    max = Math.max(high * 1.6, r.value * 1.15)
  } else {
    max = Math.max((low ?? 0) * 2, r.value * 1.15)
  }
  const pos = (v: number) => `${Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100))}%`
  const zl = low ?? min, zh = high ?? max
  const dot = r.status === 'WITHIN' ? 'bg-ok' : r.status === 'ABOVE' ? 'bg-danger' : r.status === 'BELOW' ? 'bg-warn' : 'bg-muted'
  return (
    <div className="relative mt-3 h-2.5 rounded-full bg-surface-2" aria-hidden>
      <div className="absolute inset-y-0 rounded-full bg-ok/35" style={{ left: pos(zl), width: `calc(${pos(zh)} - ${pos(zl)})` }} />
      <motion.span initial={{ left: '0%' }} animate={{ left: pos(r.value) }} transition={{ delay: delay + 0.2, type: 'spring', stiffness: 70, damping: 14 }}
        className={clsx('absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow', dot)} />
    </div>
  )
}
