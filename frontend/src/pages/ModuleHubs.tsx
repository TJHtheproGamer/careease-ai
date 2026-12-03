import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRight, Bell, FileText, Dumbbell, Flower2, Mic, Pill, ScanLine, Siren, Sprout, Stethoscope, Users } from 'lucide-react'
import { CARE_TEXT } from '../i18n/care'
import { EMERGENCY_TEXT } from '../i18n/emergency'
import { REPORT_TEXT } from '../i18n/report'
import type { ReactNode } from 'react'
import { usePreferences } from '../context/Preferences'

interface Tile { to: string; title: string; desc: string; icon: ReactNode; tone: string; wide?: boolean }

/** A module's banner: big gradient title card with its own colour. */
function HubHero({ title, subtitle, icon, gradient }: { title: string; subtitle: string; icon: ReactNode; gradient: string }) {
  return (
    <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={clsx('relative mb-6 overflow-hidden rounded-[2rem] bg-gradient-to-br p-6 text-white shadow-lift md:p-8', gradient)}>
      <div className="dot-grid absolute inset-0 opacity-50" aria-hidden />
      <div className="absolute -right-12 -top-16 size-60 rounded-full bg-white/10 blur-2xl" aria-hidden />
      <div className="relative flex items-center gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur">{icon}</div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
          <p className="mt-1 max-w-2xl text-white/85">{subtitle}</p>
        </div>
      </div>
    </motion.header>
  )
}

function TileGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {tiles.map((tile, i) => (
        <motion.div key={tile.to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
          className={clsx(tile.wide && 'md:col-span-2')}>
          <Link to={tile.to} className="group lift flex h-full items-start gap-4 rounded-3xl border border-line/80 bg-surface p-5 shadow-card">
            <div className={clsx('grid size-13 shrink-0 place-items-center rounded-2xl', tile.tone)}>{tile.icon}</div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-extrabold">{tile.title}</h2>
              <p className="mt-1 text-sm text-muted">{tile.desc}</p>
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
  const e = EMERGENCY_TEXT[prefs.language]
  return (
    <>
      <HubHero icon={<Pill className="size-7" />} title="MediBridge" subtitle={t('modMediBridgeDesc')} gradient="from-[#0b6d5e] via-[#0e7c6b] to-[#2fa287]" />
      <TileGrid tiles={[
        { to: '/medibridge/scan', title: t('scanTitle'), desc: t('scanIntro'), icon: <ScanLine className="size-6" />, tone: 'tone-teal' },
        { to: '/medibridge/report', title: REPORT_TEXT[prefs.language].title, desc: REPORT_TEXT[prefs.language].tileDesc, icon: <FileText className="size-6" />, tone: 'tone-navy' },
        { to: '/medibridge/reminders', title: t('myMedicines'), desc: t('remindersIntro'), icon: <Bell className="size-6" />, tone: 'tone-mint' },
        { to: '/medibridge/assistant', title: t('assistantTitle'), desc: t('assistantIntro'), icon: <Mic className="size-6" />, tone: 'tone-sky' },
        { to: '/medibridge/book', title: c.bookTitle, desc: c.bookTileDesc, icon: <Stethoscope className="size-6" />, tone: 'tone-amber' },
        { to: '/medibridge/family', title: c.familyTitle, desc: c.familyTileDesc, icon: <Users className="size-6" />, tone: 'tone-rose' },
        { to: '/emergency', title: e.title, desc: e.tileDesc, icon: <Siren className="size-6" />, tone: 'bg-danger text-white', wide: true },
      ]} />
    </>
  )
}

export function MindMotionHub() {
  const { t } = usePreferences()
  return (
    <>
      <HubHero icon={<Sprout className="size-7" />} title={t('modMindMotionTitle')} subtitle={t('modMindMotionDesc')} gradient="from-[#a9442a] via-[#c4522f] to-[#df7353]" />
      <TileGrid tiles={[
        { to: '/mind-motion/rehab', title: 'RehabVision', desc: t('rehabTileDesc'), icon: <Dumbbell className="size-6" />, tone: 'tone-sky' },
        { to: '/mind-motion/garden', title: 'MindGarden', desc: t('gardenTileDesc'), icon: <Flower2 className="size-6" />, tone: 'tone-rose' },
      ]} />
    </>
  )
}
