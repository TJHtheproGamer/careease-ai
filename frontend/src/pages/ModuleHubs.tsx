import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRight, Bell, ChefHat, FileText, Dumbbell, Flower2, Pill, ScanLine, Sprout, Stethoscope } from 'lucide-react'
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

const KITCHEN_TILE = {
  en: ['Healthy Kitchen', 'Easy recipes with less salt and sugar, a week plan and a shopping list.'],
  ms: ['Dapur Sihat', 'Resipi mudah kurang garam dan gula, pelan seminggu dan senarai belian.'],
  zh: ['健康厨房', '少盐少糖的简单食谱、一周菜单和购物清单。'],
  ta: ['ஆரோக்கிய சமையலறை', 'குறைந்த உப்பு, சர்க்கரையுடன் எளிய சமையல், வாரத் திட்டம், வாங்கும் பட்டியல்.'],
} as const

export function MindMotionHub() {
  const { t, prefs } = usePreferences()
  const kitchen = KITCHEN_TILE[prefs.language]
  return (
    <>
      <HubHero icon={<Sprout className="size-7" />} title={t('modMindMotionTitle')} subtitle={t('modMindMotionDesc')} gradient="from-[#a9442a] via-[#c4522f] to-[#df7353]" />
      <TileGrid tiles={[
        { to: '/mind-motion/rehab', title: 'RehabVision', desc: t('rehabTileDesc'), icon: <Dumbbell className="size-6" />, tone: 'tone-sky' },
        { to: '/mind-motion/garden', title: 'MindGarden', desc: t('gardenTileDesc'), icon: <Flower2 className="size-6" />, tone: 'tone-rose' },
        { to: '/mind-motion/kitchen', title: kitchen[0], desc: kitchen[1], icon: <ChefHat className="size-6" />, tone: 'tone-amber' },
      ]} />
    </>
  )
}
