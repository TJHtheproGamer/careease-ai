import { Link, useNavigate } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import clsx from 'clsx'
import {
  AlarmClock, ArrowRight, Check, Contrast, Eye, Globe, Languages, Mic, ScanLine,
  FileText, HeartPulse, PlayCircle, ShieldCheck, Sparkles, Sprout, TriangleAlert, Volume2,
} from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { LANGUAGES } from '../i18n/strings'
import { LANDING_TEXT } from '../i18n/landing'
import { useSystemStatus } from '../lib/SystemStatus'
import { Button } from '../components/ui'
import { Logo } from '../components/AppShell'
import { MeshBackdrop } from '../components/stage'
import { STAGE_TEXT } from '../i18n/stage'
import { AUTH_TEXT } from '../i18n/auth'

const BRIDGE_STYLE = [
  { icon: ScanLine, tone: 'from-[#0b6d5e] to-[#2fae8f]', soft: 'tone-teal' },
  { icon: Languages, tone: 'from-[#1b6fa8] to-[#3d9ad1]', soft: 'tone-sky' },
  { icon: Sprout, tone: 'from-[#c4522f] to-[#ef8a6b]', soft: 'tone-coral' },
]
const A11Y_ICON = [Eye, Volume2, Contrast, Globe]

const rise = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } }

export default function Landing() {
  const { t, update, prefs } = usePreferences()
  const navigate = useNavigate()
  const status = useSystemStatus()
  const reduce = useReducedMotion()
  const L = LANDING_TEXT[prefs.language]
  const S = STAGE_TEXT[prefs.language]

  const start = (elderly: boolean) => {
    if (elderly) update({ elderlyMode: true })
    navigate('/dashboard')
  }

  return (
    <div className="min-h-dvh overflow-x-clip">
      {/* top bar */}
      <header className="stage sticky top-0 z-30 border-b border-line/50 !bg-canvas/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-8">
          <Logo />
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Page">
            <a href="#features" className="rounded-xl px-3 py-2 font-semibold text-muted hover:text-ink">{L.navFeatures}</a>
            <a href="#how" className="rounded-xl px-3 py-2 font-semibold text-muted hover:text-ink">{L.navHow}</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-2xl border border-line bg-surface p-1 sm:flex" role="radiogroup" aria-label="Language">
              {LANGUAGES.map((l) => (
                <button key={l.code} role="radio" aria-checked={prefs.language === l.code} onClick={() => update({ language: l.code })}
                  className={clsx('min-h-9 rounded-xl px-2.5 text-sm font-bold transition-colors',
                    prefs.language === l.code ? 'bg-brand text-white' : 'text-muted hover:text-ink')}>
                  {l.code === 'en' ? 'EN' : l.code === 'ms' ? 'BM' : l.native}
                </button>
              ))}
            </div>
            {status?.signedIn ? (
              <Link to="/dashboard" className="inline-flex min-h-11 items-center rounded-2xl bg-brand px-4 font-bold text-white">{status.username}</Link>
            ) : (
              <>
                <Link to="/signin" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-2xl px-3 font-bold text-ink hover:bg-surface-2">{AUTH_TEXT[prefs.language].tabSignIn}</Link>
                <Link to="/signup" className="hidden min-h-11 items-center whitespace-nowrap rounded-2xl bg-brand px-4 font-bold text-white sm:inline-flex">{AUTH_TEXT[prefs.language].tabSignUp}</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* hero */}
        <div className="stage relative mb-16">
        <MeshBackdrop />
        <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 md:px-8 md:pb-28 md:pt-20 lg:grid-cols-[1.1fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold text-brand">
              <Sparkles className="size-4" aria-hidden /> {S.eyebrow}
            </span>
            <h1 className="font-display mt-6 text-[2.8rem] font-extrabold leading-[1.02] md:text-7xl">
              {S.head1}{' '}
              <span className="text-gradient">{S.head2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl">{S.sub}</p>
            {/* the main step: open the app (sign in first when needed) */}
            <motion.button onClick={() => start(false)} whileHover={reduce ? undefined : { y: -2 }} whileTap={{ scale: 0.98 }}
              className="glow-btn group mt-9 flex w-full items-center gap-4 rounded-3xl bg-brand p-3 pr-5 text-left text-white sm:w-auto sm:min-w-[26rem]">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 md:size-16">
                <HeartPulse className="size-7 md:size-8" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-extrabold leading-tight md:text-3xl">{S.openApp}</span>
                <span className="mt-0.5 block text-sm font-semibold text-white/80 md:text-base">{S.openAppSub}</span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-brand transition-transform group-hover:translate-x-1">
                <ArrowRight className="size-6" aria-hidden />
              </span>
            </motion.button>

            {/* smaller ways to look around first */}
            <p className="mt-6 text-sm font-bold uppercase tracking-wide text-muted">{S.orFirst}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <button onClick={() => navigate(`/try?lang=${prefs.language}`)}
                className="press glass inline-flex min-h-12 items-center gap-2 rounded-2xl px-4 font-bold transition-colors hover:text-brand">
                <Sparkles className="size-5 text-brand" aria-hidden /> {S.tryLive}
              </button>
              <button onClick={() => navigate('/try?demo=1')}
                className="press glass inline-flex min-h-12 items-center gap-2 rounded-2xl px-4 font-bold transition-colors hover:text-coral">
                <PlayCircle className="size-5 text-coral" aria-hidden /> {S.watchDemo}
              </button>
            </div>
            <div className="mt-6 grid grid-cols-4 gap-1 rounded-2xl border border-line bg-surface p-1 sm:hidden" role="radiogroup" aria-label="Language">
              {LANGUAGES.map((l) => (
                <button key={l.code} role="radio" aria-checked={prefs.language === l.code} onClick={() => update({ language: l.code })}
                  className={clsx('min-h-11 rounded-xl text-sm font-bold', prefs.language === l.code ? 'bg-brand text-white' : 'text-muted')}>
                  {l.native}
                </button>
              ))}
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
              {L.trust.map((x) => (
                <li key={x} className="flex items-center gap-1.5 text-sm font-semibold text-muted">
                  <span className="grid size-5 place-items-center rounded-full bg-ok-soft text-ok"><Check className="size-3.5" aria-hidden /></span>{x}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* product preview: a printed lab line turned into plain words */}
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-md" aria-hidden>
            <div className="bg-hero dot-grid absolute -inset-4 -z-10 rotate-2 rounded-[2.5rem] opacity-60" />
            <div className="glass rounded-[2rem] p-5 pb-8">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand"><FileText className="size-5" /></span>
                <span className="font-bold">{S.tryTitle}</span>
              </div>
              <div className="mt-4 rounded-2xl border border-dashed border-line bg-surface-2 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{S.mockPrinted}</p>
                <p className="mt-1 font-mono text-[0.95rem]">HbA1c&nbsp;&nbsp;7.4 %&nbsp;&nbsp;(&lt; 5.7)&nbsp;&nbsp;H</p>
              </div>
              <div className="my-2 flex justify-center text-brand"><ArrowRight className="size-5 rotate-90" /></div>
              <motion.div key={prefs.language} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-brand-soft p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-brand">{S.mockSays}</p>
                <p className="mt-1 text-lg font-bold leading-snug">{S.mockPlain}</p>
                <div className="mt-3 flex gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-bold text-warn"><ArrowRight className="size-3.5 -rotate-90" /> {S.outside}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-accent"><Volume2 className="size-3.5" /> {t('readAloud')}</span>
                </div>
              </motion.div>
            </div>
            <motion.div animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-6 left-6 hidden items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 text-sm font-bold shadow-lift sm:flex">
              <span className="grid size-7 place-items-center rounded-lg bg-ok-soft text-ok"><AlarmClock className="size-4" /></span>{L.mockReminder}
            </motion.div>
            <motion.div animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity }}
              className="absolute -right-3 -top-12 hidden max-w-[15rem] items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 text-sm font-bold shadow-lift sm:flex">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-warn-soft text-warn"><TriangleAlert className="size-4" /></span>{L.mockFlag}
            </motion.div>
          </motion.div>
        </section>
        </div>

        {/* facts about the app */}
        <section className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-card lg:grid-cols-4">
            {L.stats.map((s) => (
              <div key={s.label} className="bg-surface p-5 md:p-6">
                <p className="text-gradient text-3xl font-extrabold md:text-4xl">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* the three modules */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 md:px-8">
          <motion.div {...rise} className="max-w-2xl">
            <h2 className="text-3xl font-extrabold md:text-4xl">{L.bridgesTitle}</h2>
            <p className="mt-3 text-lg text-muted">{L.bridgesBody}</p>
          </motion.div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {L.bridges.map((b, i) => {
              const { icon: Icon, tone, soft } = BRIDGE_STYLE[i]
              const pillar = (['pillarMedTitle', 'pillarCommTitle', 'pillarRecTitle'] as const)[i]
              return (
                <motion.article key={b.name} {...rise} transition={{ delay: i * 0.08 }}
                  className="lift flex flex-col rounded-3xl border border-line bg-surface p-6 shadow-card">
                  <div className={clsx('grid size-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-md', tone)}><Icon className="size-7" aria-hidden /></div>
                  <p className={clsx('mt-5 w-fit rounded-full px-2.5 py-0.5 text-xs font-bold', soft)}>{t(pillar)}</p>
                  <h3 className="mt-2 text-xl font-extrabold">{b.name}</h3>
                  <ul className="mt-4 flex flex-col gap-2.5">
                    {b.points.map((p) => (
                      <li key={p} className="flex gap-2.5 text-[0.95rem]"><Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />{p}</li>
                    ))}
                  </ul>
                </motion.article>
              )
            })}
          </div>
        </section>

        {/* how it works */}
        <section id="how" className="scroll-mt-20 border-y border-line bg-surface/70 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <motion.h2 {...rise} className="text-3xl font-extrabold md:text-4xl">{L.howTitle}</motion.h2>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {L.steps.map((s, i) => (
                <motion.li key={s.title} {...rise} transition={{ delay: i * 0.08 }} className="relative rounded-3xl bg-canvas p-6">
                  <span className="bg-hero grid size-11 place-items-center rounded-2xl text-lg font-extrabold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-extrabold">{s.title}</h3>
                  <p className="mt-1 text-muted">{s.body}</p>
                  {i < 2 && <ArrowRight className="absolute -right-4 top-9 z-10 hidden size-6 text-muted/50 md:block" aria-hidden />}
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        {/* accessibility + safety */}
        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-20 md:px-8 lg:grid-cols-[1.3fr_1fr]">
          <motion.div {...rise} className="rounded-3xl border border-line bg-surface p-6 shadow-card md:p-8">
            <h2 className="text-2xl font-extrabold md:text-3xl">{L.a11yTitle}</h2>
            <p className="mt-2 text-muted">{L.a11yBody}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {L.a11y.map((a, i) => {
                const Icon = A11Y_ICON[i]
                return (
                  <div key={a.title} className="flex gap-3 rounded-2xl bg-surface-2 p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><Icon className="size-5" aria-hidden /></span>
                    <div><p className="font-bold">{a.title}</p><p className="text-sm text-muted">{a.body}</p></div>
                  </div>
                )
              })}
            </div>
          </motion.div>
          <motion.div {...rise} transition={{ delay: 0.08 }} className="bg-hero relative overflow-hidden rounded-3xl p-6 text-white shadow-lift md:p-8">
            <div className="dot-grid absolute inset-0 opacity-60" aria-hidden />
            <div className="relative">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/15"><ShieldCheck className="size-6" aria-hidden /></span>
              <h2 className="mt-4 text-2xl font-extrabold md:text-3xl">{L.safetyTitle}</h2>
              <ul className="mt-5 flex flex-col gap-3">
                {L.safety.map((s) => (
                  <li key={s} className="flex gap-2.5 font-semibold"><Check className="mt-0.5 size-5 shrink-0 text-emerald-200" aria-hidden />{s}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        </section>

        {/* final call to action */}
        <section className="mx-auto max-w-6xl px-4 pb-16 md:px-8">
          <motion.div {...rise} className="flex flex-col items-center rounded-[2rem] border border-line bg-surface px-6 py-12 text-center shadow-card">
            <div className="flex -space-x-2" aria-hidden>
              {[Mic, ScanLine, Languages, Sprout].map((Icon, i) => (
                <span key={i} className="grid size-11 place-items-center rounded-full border-4 border-surface bg-brand-soft text-brand"><Icon className="size-5" /></span>
              ))}
            </div>
            <h2 className="mt-5 text-3xl font-extrabold md:text-4xl">{L.ctaTitle}</h2>
            <p className="mt-2 text-lg text-muted">{L.ctaBody}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => start(false)}>{L.open} <ArrowRight className="size-5" aria-hidden /></Button>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 text-center md:px-8">
          <Logo />
          <p className="max-w-2xl text-sm text-muted">{t(status?.mode === 'demo' ? 'prototypeNote' : 'realNote')}</p>
        </div>
      </footer>
    </div>
  )
}
