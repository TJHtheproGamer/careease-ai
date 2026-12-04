import { Link } from 'react-router'
import { FileText, Mic, Pill, ScanLine, Siren, Stethoscope } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { HOME_TEXT } from '../i18n/home'
import { CARE_TEXT } from '../i18n/care'
import { REPORT_TEXT } from '../i18n/report'
import { EMERGENCY_TEXT } from '../i18n/emergency'

const TALK = { en: 'Talk to Ease', ms: 'Cakap dengan Ease', zh: '和 Ease 说话', ta: 'Ease உடன் பேசுங்கள்' } as const

/** The home page: two very big buttons (talk to Ease, emergency) and the four health tools (what MediBridge used to hold). */
export default function Dashboard() {
  const { t, prefs } = usePreferences()
  const h = HOME_TEXT[prefs.language]

  const quick = [
    { to: '/medibridge/scan', label: t('scanTitle'), icon: ScanLine },
    { to: '/medibridge/report', label: REPORT_TEXT[prefs.language].title, icon: FileText },
    { to: '/medibridge/reminders', label: t('myMedicines'), icon: Pill },
    { to: '/medibridge/book', label: CARE_TEXT[prefs.language].bookTitle, icon: Stethoscope },
  ]

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h1 className="sr-only">{t('navHome')}</h1>

      {/* the main point of the home page: two very big buttons */}
      <section className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5">
        <button type="button" onClick={() => window.dispatchEvent(new Event('careease:talk'))}
          className="bg-hero flex min-h-44 flex-col items-center justify-center gap-4 rounded-[2rem] p-5 text-center text-white shadow-lift transition-transform active:scale-[0.98] sm:min-h-64">
          <span className="grid size-20 place-items-center rounded-full bg-white/20 sm:size-24"><Mic className="size-11 sm:size-12" aria-hidden /></span>
          <span className="text-2xl font-extrabold leading-tight sm:text-3xl">{TALK[prefs.language]}</span>
        </button>
        <Link to="/emergency"
          className="flex min-h-44 flex-col items-center justify-center gap-4 rounded-[2rem] bg-danger p-5 text-center text-white shadow-lift transition-transform hover:opacity-95 active:scale-[0.98] sm:min-h-64">
          <span className="grid size-20 place-items-center rounded-full bg-white/20 sm:size-24"><Siren className="size-11 sm:size-12" aria-hidden /></span>
          <span className="text-2xl font-extrabold leading-tight sm:text-3xl">{EMERGENCY_TEXT[prefs.language].title}</span>
        </Link>
      </section>

      {/* what to do next: big, plain buttons in one colour */}
      <section aria-labelledby="quick-title">
        <h2 id="quick-title" className="mb-2 px-1 text-lg font-extrabold">{h.quickTitle}</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {quick.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to}
              className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-3xl border border-line/80 bg-surface p-4 sm:min-h-40 text-center shadow-card transition-colors hover:border-brand/50 hover:bg-brand-soft/40">
              <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand sm:size-16"><Icon className="size-7 sm:size-8" aria-hidden /></span>
              <span className="text-lg font-bold leading-tight sm:text-xl">{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
