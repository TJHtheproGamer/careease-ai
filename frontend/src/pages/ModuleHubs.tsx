import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRight, Bell, ChefHat, FileText, Dumbbell, Brain, Pill, ScanLine, Stethoscope } from 'lucide-react'
import { CARE_TEXT } from '../i18n/care'
import { REPORT_TEXT } from '../i18n/report'
import type { ReactNode } from 'react'
import { usePreferences } from '../context/Preferences'

interface Tile { to: string; title: string; desc: string; icon: ReactNode; tone: string; wide?: boolean }

/** A module's banner: big gradient title card with its own colour. */
function HubHero({ title, subtitle, icon, gradient }: { title: string; subtitle: string; icon: ReactNode; gradient: string }) {
  return (
    <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={clsx('relative mb-4 overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-white shadow-lift sm:mb-6 sm:rounded-[2rem] sm:p-6 md:p-8', gradient)}>
      <div className="relative flex items-center gap-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur sm:size-14">{icon}</div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-white/85 sm:text-base">{subtitle}</p>
        </div>
      </div>
    </motion.header>
  )
}

function TileGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="grid gap-2.5 sm:gap-4 md:grid-cols-2">
      {tiles.map((tile, i) => (
        <motion.div key={tile.to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
          className={clsx(tile.wide && 'md:col-span-2')}>
          <Link to={tile.to} className="group lift flex h-full items-center gap-3 rounded-2xl border border-line/80 bg-surface p-3 shadow-card sm:items-start sm:gap-4 sm:rounded-3xl sm:p-5">
            <div className={clsx('grid size-11 shrink-0 place-items-center rounded-2xl sm:size-13', tile.tone)}>{tile.icon}</div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-extrabold sm:text-lg">{tile.title}</h2>
              <p className="mt-0.5 line-clamp-1 text-sm text-muted sm:mt-1">{tile.desc}</p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-2 text-muted transition-colors group-hover:bg-brand group-hover:text-white">
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  )
}

/** Big picture tiles, each tinted in its own colour (the same look as the Elderly Mode menu): a big picture and one name. */
function PictureTiles({ tiles }: { tiles: { to: string; title: string; desc: string; icon: typeof Dumbbell; colour: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {tiles.map(({ to, title, desc, icon: Icon, colour }, i) => (
        <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
          <Link to={to} title={desc} style={{ background: `${colour}1a`, borderColor: `${colour}40` }}
            className="relative flex h-full min-h-52 flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl border-2 p-4 text-center transition-transform hover:-translate-y-1 active:scale-[0.98] sm:min-h-72">
            {/* a large faint copy of the picture behind, for a bit of depth */}
            <Icon className="absolute -bottom-6 -right-6 size-36 opacity-10" style={{ color: colour }} aria-hidden />
            <span className="relative grid size-24 place-items-center rounded-full text-white shadow-lift sm:size-32" style={{ background: colour }}>
              <Icon className="size-12 sm:size-16" aria-hidden />
            </span>
            <span className="relative text-xl font-extrabold leading-tight sm:text-2xl">{title}</span>
          </Link>
        </motion.div>
      ))}
    </div>
  )
}

export function MediBridgeHub() {
  const { t, prefs } = usePreferences()
  const c = CARE_TEXT[prefs.language]
  return (
    <>
      <HubHero icon={<Pill className="size-7" />} title="MediBridge" subtitle={t('modMediBridgeDesc')} gradient="from-[#0b6d5e] via-[#0e7c6b] to-[#2fa287]" />
      <TileGrid tiles={[
        { to: '/medibridge/scan', title: t('scanTitle'), desc: t('scanIntro'), icon: <ScanLine className="size-6" />, tone: 'tone-teal' },
        { to: '/medibridge/report', title: REPORT_TEXT[prefs.language].title, desc: REPORT_TEXT[prefs.language].tileDesc, icon: <FileText className="size-6" />, tone: 'tone-navy' },
        { to: '/medibridge/reminders', title: t('myMedicines'), desc: t('remindersIntro'), icon: <Bell className="size-6" />, tone: 'tone-mint' },
        { to: '/medibridge/book', title: c.bookTitle, desc: c.bookTileDesc, icon: <Stethoscope className="size-6" />, tone: 'tone-amber' },
      ]} />
    </>
  )
}

const BRAIN_TILE = {
  en: ['Brain games', 'Picture games for memory, focus and thinking.'],
  ms: ['Permainan minda', 'Permainan gambar untuk ingatan, tumpuan dan berfikir.'],
  zh: ['健脑游戏', '锻炼记忆、专注和思考的图片游戏。'],
  ta: ['மூளை விளையாட்டுகள்', 'நினைவு, கவனம், சிந்தனைக்கான பட விளையாட்டுகள்.'],
} as const

const KITCHEN_TILE = {
  en: ['Healthy Kitchen', 'Check your meal and cook healthy.'],
  ms: ['Dapur Sihat', 'Semak makanan dan masak sihat.'],
  zh: ['健康厨房', '检查餐食，健康烹饪。'],
  ta: ['ஆரோக்கிய சமையலறை', 'உணவைச் சோதித்து, ஆரோக்கியமாகச் சமையுங்கள்.'],
} as const

export function MindMotionHub() {
  const { t, prefs } = usePreferences()
  const kitchen = KITCHEN_TILE[prefs.language]
  return (
    <>
      <h1 className="sr-only">{t('modMindMotionTitle')}</h1>
      <PictureTiles tiles={[
        { to: '/mind-motion/rehab', title: 'RehabVision', desc: t('rehabTileDesc'), icon: Dumbbell, colour: '#2563eb' },
        { to: '/mind-motion/brain', title: BRAIN_TILE[prefs.language][0], desc: BRAIN_TILE[prefs.language][1], icon: Brain, colour: '#7c3aed' },
        { to: '/mind-motion/kitchen', title: kitchen[0], desc: kitchen[1], icon: ChefHat, colour: '#d97706' },
      ]} />
    </>
  )
}
