import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Check, Gift } from 'lucide-react'
import { api } from '../../lib/api'
import { GARDEN_BASE, useGarden } from './gardenContext'
import { MiloBubble, Panel, ResourceBar } from './parts'

/** The activity meadow: the three wellbeing activities, today's little challenge and the gentle week. */
export default function Activities() {
  const { garden, gt, lang, run } = useGarden()
  const cards = [
    { to: 'checkin', title: gt.checkIn, desc: gt.checkInDesc, reward: '🌱 +1', art: '🌈', bg: 'from-[#fff3c4] to-[#ffe0ea]', done: !!garden.today.checkIn },
    { to: 'breathe', title: gt.breathe, desc: gt.breatheDesc, reward: garden.today.breathingRewardsLeft > 0 ? '💧 +2' : '', art: '🫧', bg: 'from-[#e3f4e1] to-[#d8f0f7]', done: false },
    { to: 'rainy', title: gt.rainy, desc: gt.rainyDesc, reward: garden.today.thoughtRewardsLeft > 0 ? '🌸 +1' : '', art: '🌧️', bg: 'from-[#e5e9fb] to-[#efe6fb]', done: false },
  ]
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <MiloBubble size={92} compact />
        <ResourceBar />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c, i) => (
          <motion.div key={c.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ y: -4 }}>
            <Link to={`${GARDEN_BASE}/activities/${c.to}`} className={`mg-card relative flex h-full min-h-52 flex-col justify-between overflow-hidden bg-gradient-to-br p-5 ${c.bg}`}>
              <motion.span className="text-6xl" aria-hidden animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}>{c.art}</motion.span>
              <div>
                <h2 className="text-xl font-extrabold text-[#3b3355]">{c.title}</h2>
                <p className="mt-1 text-[#5d5674]">{c.desc}</p>
              </div>
              <div className="absolute right-4 top-4">
                {c.done ? <span className="mg-pill !bg-[#e3f4e1] text-[#2f6b3c]"><Check className="size-4" aria-hidden /></span>
                  : c.reward && <span className="mg-pill text-sm font-extrabold">{gt.earn} {c.reward}</span>}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="bg-gradient-to-br from-white to-[#fff8e6]">
          <p className="text-sm font-bold uppercase tracking-wide text-[#a07a2a]">☀️ {gt.challenge}</p>
          <p className="mt-2 text-xl font-extrabold text-[#3b3355]">{garden.today.challenge}</p>
          {garden.today.challengeDone ? (
            <p className="mt-4 flex items-center gap-2 font-bold text-[#2f6b3c]"><Check className="size-5" aria-hidden /> {gt.challengeDone}</p>
          ) : (
            <button className="mg-btn mt-4" onClick={() => run(() => api.gardenChallenge(lang))}>{gt.iDidIt} · 💧 +1</button>
          )}
        </Panel>
        <Panel className="bg-gradient-to-br from-white to-[#f3eefb]">
          <p className="text-sm font-bold uppercase tracking-wide text-[#7c5cc4]"><Gift className="mr-1 inline size-4" aria-hidden />{gt.week}</p>
          <p className="mt-2 text-[#5d5674]">{garden.week.rewarded ? gt.weekDone : gt.weekDesc}</p>
          <div className="mt-4 flex gap-2" aria-label={`${garden.week.done} / ${garden.week.goal}`}>
            {Array.from({ length: garden.week.goal }, (_, i) => (
              <motion.span key={i} className="grid size-10 place-items-center rounded-full border-2 text-lg"
                initial={false} animate={{ scale: i < garden.week.done ? 1 : 0.9 }}
                style={{ borderColor: i < garden.week.done ? '#c9b3f0' : '#ebe5f5', background: i < garden.week.done ? '#efe6fb' : '#fff' }}>
                {i < garden.week.done ? '🌸' : ''}
              </motion.span>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
