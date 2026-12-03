import { Link, useNavigate } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import clsx from 'clsx'
import {
  ArrowRight, BellRing, Check, Contrast, Eye, Globe, BookOpenText, ListChecks, Mic, Pill, ScanLine,
  HeartPulse, PlayCircle, ShieldCheck, Sparkles, Sprout, Stethoscope, Users, Volume2,
} from 'lucide-react'
import type { Lang } from '../lib/api'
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
  { icon: BookOpenText, tone: 'from-[#1b6fa8] to-[#3d9ad1]', soft: 'tone-sky' },
  { icon: Sprout, tone: 'from-[#c4522f] to-[#ef8a6b]', soft: 'tone-coral' },
]
const A11Y_ICON = [Eye, Volume2, Contrast, Globe]

/** The front-page hero: what CareEase is for, and a small preview of the real "Today's to-do". */
const HERO: Record<Lang, {
  eyebrow: string; head1: string; head2: string; sub: string; openSub: string
  todo: string; done: string; taken: string; dueNow: string; visit: string; family: string; phone: string
  guardian: string; guardianSub: string
}> = {
  en: {
    eyebrow: "Good health for older adults, with family close by",
    head1: "Stay healthy at home,",
    head2: "with family watching over.",
    sub: "CareEase helps older adults take their medicines on time, understand prescriptions and lab reports, and see a doctor, in English, Malay, Chinese or Tamil. Their guardian gets a private family link to check in any time, from anywhere.",
    openSub: "Your medicines, visits and reminders",
    todo: "Today's to-do",
    done: "1 of 3 done",
    taken: "Taken",
    dueNow: "Due now",
    visit: "Doctor visit · Klinik Kesihatan",
    family: "Guardian sees if today’s medicines were taken",
    phone: "Reminders pop up on your phone",
    guardian: "I’m a family member or guardian",
    guardianSub: "Check on my loved one with a family code",
  },
  ms: {
    eyebrow: "Kesihatan yang baik untuk warga emas, dengan keluarga sentiasa dekat",
    head1: "Kekal sihat di rumah,",
    head2: "dengan keluarga yang mengawasi.",
    sub: "CareEase membantu warga emas makan ubat tepat pada masanya, memahami preskripsi dan laporan makmal, dan berjumpa doktor, dalam bahasa Inggeris, Melayu, Cina atau Tamil. Penjaga mereka mendapat pautan keluarga peribadi untuk menyemak bila-bila masa, dari mana-mana.",
    openSub: "Ubat, temujanji dan peringatan anda",
    todo: "Senarai tugas hari ini",
    done: "1 daripada 3 selesai",
    taken: "Sudah makan",
    dueNow: "Masa sekarang",
    visit: "Lawatan doktor · Klinik Kesihatan",
    family: "Penjaga nampak sama ada ubat hari ini sudah dimakan",
    phone: "Peringatan muncul di telefon anda",
    guardian: "Saya ahli keluarga atau penjaga",
    guardianSub: "Semak keadaan orang tersayang dengan kod keluarga",
  },
  zh: {
    eyebrow: "让长者健康生活，家人随时在身边",
    head1: "在家也能保持健康，",
    head2: "家人一直在照看。",
    sub: "CareEase 帮助长者按时吃药、看懂处方和化验报告、预约看医生，支持英文、马来文、中文和淡米尔文。监护人会得到一个私人家庭链接，随时随地查看长者的情况。",
    openSub: "您的药物、预约和提醒",
    todo: "今天要做的事",
    done: "已完成 1/3",
    taken: "已服用",
    dueNow: "现在该吃",
    visit: "看医生 · Klinik Kesihatan",
    family: "监护人能看到今天的药有没有吃",
    phone: "提醒会在手机上弹出",
    guardian: "我是家人或监护人",
    guardianSub: "用家庭代码查看我关心的人",
  },
  ta: {
    eyebrow: "முதியோருக்கு நல்ல ஆரோக்கியம், குடும்பம் அருகிலேயே",
    head1: "வீட்டிலேயே ஆரோக்கியமாக இருங்கள்,",
    head2: "குடும்பம் கவனித்துக்கொள்ளும்.",
    sub: "CareEase முதியோர் சரியான நேரத்தில் மருந்து எடுக்கவும், மருந்துச்சீட்டுகளையும் ஆய்வக அறிக்கைகளையும் புரிந்துகொள்ளவும், மருத்துவரைப் பார்க்கவும் உதவுகிறது; ஆங்கிலம், மலாய், சீனம் அல்லது தமிழில். அவர்களின் பாதுகாவலருக்கு எப்போதும், எங்கிருந்தும் பார்க்க ஒரு தனிப்பட்ட குடும்ப இணைப்பு கிடைக்கும்.",
    openSub: "உங்கள் மருந்துகள், சந்திப்புகள், நினைவூட்டல்கள்",
    todo: "இன்று செய்ய வேண்டியவை",
    done: "3 இல் 1 முடிந்தது",
    taken: "எடுத்தாயிற்று",
    dueNow: "இப்போது நேரம்",
    visit: "மருத்துவர் சந்திப்பு · Klinik Kesihatan",
    family: "இன்றைய மருந்து எடுக்கப்பட்டதா என்று பாதுகாவலர் பார்க்கலாம்",
    phone: "நினைவூட்டல்கள் உங்கள் தொலைபேசியில் தோன்றும்",
    guardian: "நான் குடும்ப உறுப்பினர் அல்லது பாதுகாவலர்",
    guardianSub: "குடும்பக் குறியீட்டுடன் என் அன்புக்குரியவரைப் பாருங்கள்",
  },
}

const rise = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } }

export default function Landing() {
  const { t, update, prefs } = usePreferences()
  const navigate = useNavigate()
  const status = useSystemStatus()
  const reduce = useReducedMotion()
  const L = LANDING_TEXT[prefs.language]
  const S = STAGE_TEXT[prefs.language]
  const H = HERO[prefs.language]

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
              <Sparkles className="size-4" aria-hidden /> {H.eyebrow}
            </span>
            <h1 className="font-display mt-6 text-[2.5rem] font-extrabold leading-[1.05] md:text-6xl">
              {H.head1}{' '}
              <span className="text-gradient">{H.head2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl">{H.sub}</p>
            {/* the main step: open the app (sign in first when needed) */}
            <motion.button onClick={() => start(false)} whileHover={reduce ? undefined : { y: -2 }} whileTap={{ scale: 0.98 }}
              className="glow-btn group mt-9 flex w-full items-center gap-4 rounded-3xl bg-brand p-3 pr-5 text-left text-white sm:w-auto sm:min-w-[26rem]">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 md:size-16">
                <HeartPulse className="size-7 md:size-8" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-extrabold leading-tight md:text-3xl">{S.openApp}</span>
                <span className="mt-0.5 block text-sm font-semibold text-white/80 md:text-base">{H.openSub}</span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-brand transition-transform group-hover:translate-x-1">
                <ArrowRight className="size-6" aria-hidden />
              </span>
            </motion.button>

            {/* for the family: the guardian opens their loved one's page with the family code */}
            <Link to="/family"
              className="press glass mt-3 flex w-full items-center gap-3 rounded-3xl p-3 pr-5 sm:w-auto sm:min-w-[26rem]">
              <span className="tone-rose grid size-12 shrink-0 place-items-center rounded-2xl"><Users className="size-6" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-extrabold leading-tight">{H.guardian}</span>
                <span className="block text-sm font-semibold text-muted">{H.guardianSub}</span>
              </span>
              <ArrowRight className="size-5 text-muted" aria-hidden />
            </Link>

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

          {/* product preview: today's to-do, as the app shows it */}
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-md" aria-hidden>
            <div className="bg-hero dot-grid absolute -inset-4 -z-10 rotate-2 rounded-[2.5rem] opacity-60" />
            <motion.div key={prefs.language} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[2rem] p-5 pb-8">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand"><ListChecks className="size-5" /></span>
                <span className="flex-1 font-bold">{H.todo}</span>
                <span className="text-sm font-semibold text-muted">{H.done}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full w-1/3 rounded-full bg-brand" /></div>
              <ul className="mt-4 flex flex-col gap-2.5">
                <li className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
                  <span className="w-16 text-sm font-bold text-muted">8:00 AM</span>
                  <span className="grid size-8 place-items-center rounded-full bg-brand text-white"><Check className="size-4" /></span>
                  <span className="min-w-0 flex-1 font-bold text-muted line-through">Metformin 500 mg</span>
                  <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-bold text-ok">{H.taken}</span>
                </li>
                <li className="flex items-center gap-3 rounded-2xl border border-brand/40 bg-brand-soft p-3">
                  <span className="w-16 text-sm font-bold">1:00 PM</span>
                  <span className="grid size-8 place-items-center rounded-full bg-surface text-brand"><Pill className="size-4" /></span>
                  <span className="min-w-0 flex-1 font-bold">Amlodipine 5 mg</span>
                  <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-bold text-warn">{H.dueNow}</span>
                </li>
                <li className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
                  <span className="w-16 text-sm font-bold text-muted">3:30 PM</span>
                  <span className="tone-amber grid size-8 place-items-center rounded-full"><Stethoscope className="size-4" /></span>
                  <span className="min-w-0 flex-1 truncate font-bold">{H.visit}</span>
                </li>
              </ul>
            </motion.div>
            <motion.div animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-6 left-6 hidden items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 text-sm font-bold shadow-lift sm:flex">
              <span className="grid size-7 place-items-center rounded-lg bg-ok-soft text-ok"><BellRing className="size-4" /></span>{H.phone}
            </motion.div>
            <motion.div animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity }}
              className="absolute -right-3 -top-12 hidden max-w-[15rem] items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 text-sm font-bold shadow-lift sm:flex">
              <span className="tone-rose grid size-7 shrink-0 place-items-center rounded-lg"><Users className="size-4" /></span>{H.family}
            </motion.div>
          </motion.div>
        </section>
        </div>

        {/* the three modules */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 md:px-8">
          <motion.div {...rise} className="max-w-2xl">
            <h2 className="text-3xl font-extrabold md:text-4xl">{L.bridgesTitle}</h2>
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

        {/* accessibility + safety */}
        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-20 md:px-8 lg:grid-cols-[1.3fr_1fr]">
          <motion.div {...rise} className="rounded-3xl border border-line bg-surface p-6 shadow-card md:p-8">
            <h2 className="text-2xl font-extrabold md:text-3xl">{L.a11yTitle}</h2>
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
              {[Mic, ScanLine, BookOpenText, Sprout].map((Icon, i) => (
                <span key={i} className="grid size-11 place-items-center rounded-full border-4 border-surface bg-brand-soft text-brand"><Icon className="size-5" /></span>
              ))}
            </div>
            <h2 className="mt-5 text-3xl font-extrabold md:text-4xl">{L.ctaTitle}</h2>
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
