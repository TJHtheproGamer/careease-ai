import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowLeft, ArrowRight, BellRing, Clock, FileText, Info, Users } from 'lucide-react'
import { api, ApiError, type ImpactMetric, type ImpactView, type Lang } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { STAGE_TEXT } from '../i18n/stage'
import { Logo } from '../components/AppShell'
import { CountUp, LangSwitch, MeshBackdrop, ThemeFlip, useStageTheme } from '../components/stage'

const LANGS: Lang[] = ['en', 'ms', 'zh', 'ta']
const STEPS = [100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000]
const LOOK: Record<ImpactMetric['key'], { icon: typeof Clock; tone: string; decimals: number }> = {
  HOURS: { icon: Clock, tone: 'tone-teal', decimals: 1 },
  REPORTS: { icon: FileText, tone: 'tone-coral', decimals: 0 },
  REMINDERS: { icon: BellRing, tone: 'tone-sky', decimals: 0 },
}

/**
 * Impact: the person's real numbers (counted by Java from their own files) next to a projection for N people.
 * The projection is always labelled as an estimate, and the assumption behind each number is printed under it.
 */
export default function Impact() {
  const { prefs } = usePreferences()
  const [params] = useSearchParams()
  const theme = useStageTheme()
  const [lang, setLang] = useState<Lang>((LANGS.includes(params.get('lang') as Lang) ? params.get('lang') : prefs.language) as Lang)
  const st = STAGE_TEXT[lang]
  const [step, setStep] = useState(4)
  const [data, setData] = useState<ImpactView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const people = STEPS[step]

  useEffect(() => { window.scrollTo(0, 0) }, [])

  useEffect(() => {
    const id = window.setTimeout(() => {
      api.impact(people, lang).then((d) => { setData(d); setError(null) }).catch((e) => setError(e instanceof ApiError ? e.message : String(e)))
    }, 120)
    return () => window.clearTimeout(id)
  }, [people, lang])

  // demo mode: the slider climbs from 1,000 to 1,000,000 people so the numbers grow live
  useEffect(() => {
    if (params.get('demo') !== '1') return
    setStep(2)
    const ids = [3, 4, 5, 6, 7, 8].map((s, i) => window.setTimeout(() => setStep(s), 1600 + i * 1100))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [params])

  return (
    <div className={clsx(theme.cls, 'relative min-h-dvh overflow-x-clip')} lang={lang}>
      <MeshBackdrop />
      <header className="sticky top-0 z-30 border-b border-line/40 bg-canvas/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 md:px-8">
          <Logo />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <LangSwitch value={lang} onChange={setLang} label="impact" />
            <ThemeFlip light={theme.light} onToggle={theme.toggle} labels={st} />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-6 md:px-8">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          {data && (
            <p className="inline-flex items-center gap-2 rounded-full bg-warn-soft px-3 py-1.5 text-sm font-bold text-warn">
              <Info className="size-4" aria-hidden /> {data.estimate}
            </p>
          )}
          <h1 className="font-display mt-4 text-4xl font-extrabold leading-tight md:text-6xl">{st.impactTitle}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{st.impactIntro}</p>
        </motion.div>

        {/* the one control: how many people */}
        <div className="glass mt-8 rounded-[2rem] p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label htmlFor="people" className="flex items-center gap-2 font-bold text-muted"><Users className="size-5" aria-hidden /> {st.people}</label>
            <p className="font-display text-4xl font-extrabold text-brand md:text-5xl"><CountUp value={people} duration={0.8} /></p>
          </div>
          <input id="people" type="range" min={0} max={STEPS.length - 1} step={1} value={step} onChange={(e) => setStep(Number(e.target.value))}
            aria-valuetext={people.toLocaleString()} className="mt-4 h-11 w-full cursor-pointer accent-[var(--brand)]" />
          <div className="flex justify-between text-xs font-semibold text-muted" aria-hidden>
            <span>100</span><span>10,000</span><span>1,000,000</span>
          </div>
        </div>

        {error && <p className="mt-4 font-semibold text-danger" role="alert">{error}</p>}

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {(data?.metrics ?? []).map((m, i) => {
            const { icon: Icon, tone, decimals } = LOOK[m.key]
            return (
              <motion.article key={m.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1 }}
                className="glass lift flex flex-col rounded-[2rem] p-6">
                <span className={clsx('grid size-12 place-items-center rounded-2xl', tone)}><Icon className="size-6" aria-hidden /></span>
                <h2 className="mt-4 font-bold text-muted">{m.title}</h2>
                <p className="font-display mt-1 text-4xl font-extrabold leading-tight md:text-5xl"><CountUp value={m.projected} /></p>
                <p className="font-semibold">{m.unit}</p>
                <p className="mt-3 text-sm text-muted">
                  = {m.perPersonPerYear.toLocaleString(undefined, { maximumFractionDigits: decimals })} {st.perPerson}. {m.assumption}
                </p>
                <div className="mt-auto border-t border-line pt-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{st.yourSoFar}</p>
                  <p className="mt-1"><span className="font-display text-2xl font-extrabold text-brand"><CountUp value={m.yours} /></span> <span className="text-muted">{m.yoursLabel}</span></p>
                </div>
              </motion.article>
            )
          })}
          {!data && !error && [0, 1, 2].map((i) => <div key={i} className="shimmer h-72 rounded-[2rem]" />)}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/try?lang=${lang}`} className="press inline-flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 font-bold">
            <ArrowLeft className="size-4" aria-hidden /> {st.tryLive}
          </Link>
          <Link to="/dashboard" className="glow-btn inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-5 font-extrabold text-white">
            {st.impactCta} <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </main>
    </div>
  )
}
