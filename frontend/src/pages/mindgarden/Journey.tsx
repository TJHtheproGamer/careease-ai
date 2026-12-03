import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { api, type Journey as JourneyData } from '../../lib/api'
import { EMOTION_STYLE } from '../../i18n/garden'
import { LOCALE } from '../../i18n/care'
import { useGarden } from './gardenContext'

/**
 * My emotional journey: a private, descriptive diary of what was done. No scores, no "healthy/unhealthy" labels,
 * no trends presented as assessments. Every number comes from Java.
 */
export default function Journey() {
  const { gt, lang } = useGarden()
  const [data, setData] = useState<JourneyData | null>(null)

  useEffect(() => { api.journey(lang).then(setData).catch(() => {}) }, [lang])
  if (!data) return <div className="mg-card h-64 animate-pulse" />

  const maxFeeling = Math.max(1, ...data.feelings.map((f) => f.count))
  const maxDay = Math.max(1, ...data.days.map((d) => d.activities))
  const t = data.totals
  const tiles = [
    { icon: '🌈', value: t.checkIns, label: gt.checkIns, bg: '#fff3c4' },
    { icon: '🫧', value: t.breathing, label: `${gt.breathingSessions} · ${t.breathingMinutes} ${gt.minutes}`, bg: '#e3f4e1' },
    { icon: '🌧️', value: t.thoughts, label: gt.thoughts, bg: '#e5e9fb' },
    { icon: '☀️', value: t.challenges, label: gt.challenges, bg: '#ffe9ef' },
    { icon: '✨', value: t.memories, label: gt.memoryCount, bg: '#efe6fb' },
    { icon: '🌸', value: t.blooms, label: gt.blooms, bg: '#ffe0ea' },
  ]

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="mg-card flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#e3f4e1] to-[#efe6fb] p-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#3b3355]">{gt.journey}</h1>
          <p className="font-semibold text-[#5d5674]">{gt.level} {t.level} · {t.levelName}</p>
        </div>
        <p className="text-sm text-[#5d5674]">🔒 {gt.private}</p>
      </div>

      {/* last 7 days: the feeling checked in with (if any) and how many activities */}
      <section className="mg-card p-5">
        <h2 className="mb-4 font-extrabold text-[#3b3355]">{gt.last7}</h2>
        <div className="grid grid-cols-7 items-end gap-2">
          {data.days.map((d, i) => {
            const st = d.emotion ? EMOTION_STYLE[d.emotion] : null
            return (
              <div key={d.date} className="flex flex-col items-center gap-1.5">
                <span className="text-2xl" title={d.emotionName ?? ''} aria-label={d.emotionName ?? '-'}>{st ? st.icon : '·'}</span>
                <div className="flex h-24 w-full items-end justify-center rounded-xl bg-[#f6f3fb]">
                  <motion.div className="w-3/5 rounded-xl bg-gradient-to-t from-[#9fdc9a] to-[#c9e8bd]" initial={{ height: 0 }}
                    animate={{ height: `${(d.activities / maxDay) * 100}%` }} transition={{ delay: i * 0.05 }} />
                </div>
                <span className="text-xs font-bold text-[#7a7290]">{new Date(d.date).toLocaleDateString(LOCALE[lang], { weekday: 'short' })}</span>
                <span className="text-xs tabular-nums text-[#7a7290]">{d.activities}</span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="mg-card p-5">
          <h2 className="mb-3 font-extrabold text-[#3b3355]">{gt.feelings30}</h2>
          <ul className="space-y-2.5">
            {data.feelings.map((f) => {
              const st = EMOTION_STYLE[f.key]
              return (
                <li key={f.key} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 font-bold" style={{ color: st.ink }}>{st.icon} {f.name}</span>
                  <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#f6f3fb]">
                    <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${st.from}, ${st.to})` }}
                      initial={{ width: 0 }} animate={{ width: `${(f.count / maxFeeling) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right font-bold tabular-nums">{f.count}</span>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="mg-card p-5">
          <h2 className="mb-3 font-extrabold text-[#3b3355]">{gt.thisWeek}</h2>
          <p className="text-5xl font-extrabold text-[#2f6b3c] tabular-nums">{data.thisWeek.activities}<span className="ml-2 text-lg text-[#5d5674]">{gt.activities}</span></p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-bold text-[#5d5674]">
            <span>🌈 {gt.checkIns}: {data.thisWeek.checkIns}</span>
            <span>🫧 {gt.breathingSessions}: {data.thisWeek.breathing}</span>
            <span>🌧️ {gt.thoughts}: {data.thisWeek.thoughts}</span>
            <span>☀️ {gt.challenges}: {data.thisWeek.challenges}</span>
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-3 font-extrabold text-[#3b3355]">{gt.totals}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {tiles.map((tile, i) => (
            <motion.div key={tile.label} className="mg-card p-4" style={{ background: tile.bg }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <span className="text-3xl" aria-hidden>{tile.icon}</span>
              <p className="text-3xl font-extrabold tabular-nums text-[#3b3355]">{tile.value}</p>
              <p className="text-sm font-bold text-[#5d5674]">{tile.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mg-card p-5">
        <h2 className="mb-3 font-extrabold text-[#3b3355]">{gt.entries}</h2>
        <ul className="divide-y divide-[#f0ebf7]">
          {data.entries.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2.5">
              <span className="text-xl" aria-hidden>{e.type === 'CHECKIN' ? EMOTION_STYLE[e.emotion ?? 'OKAY'].icon : e.type === 'BREATHING' ? '🫧' : e.type === 'THOUGHT' ? '🌧️' : '☀️'}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#3b3355]">
                  {e.type === 'CHECKIN' && `${gt.checkIn}: ${e.emotionName}${e.note ? ` · ${e.note}` : ''}`}
                  {e.type === 'BREATHING' && `${gt.breathe} · ${e.cycles} ${gt.breaths}`}
                  {e.type === 'THOUGHT' && `${gt.rainy} · ${e.choice === 'KEEP' ? gt.keep : gt.drift}`}
                  {e.type === 'CHALLENGE' && e.challenge}
                </p>
                <p className="text-xs text-[#7a7290]">{new Date(e.time).toLocaleString(LOCALE[lang], { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </div>
              <button aria-label={gt.delete} onClick={() => api.deleteGardenEntry(e.id, lang).then(setData)}
                className="grid size-10 shrink-0 place-items-center rounded-full text-[#9a90b0] hover:bg-[#fdecec] hover:text-[#b91c1c]"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-center text-sm text-[#6d6585]">{gt.notMedical}</p>
    </div>
  )
}
