import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { CloudRain, Flower2, Wind } from 'lucide-react'
import { api, type Emotion } from '../../lib/api'
import { EMOTION_STYLE } from '../../i18n/garden'
import { GARDEN_BASE, useGarden } from './gardenContext'
import { MiloBubble, SupportCard } from './parts'

/** "How is your heart feeling today?" - five feeling cards, an optional private note, and Milo's reply from Java. */
export default function CheckIn() {
  const { garden, gt, lang, run, setMilo } = useGarden()
  const today = garden.today.checkIn
  const [emotion, setEmotion] = useState<Emotion | null>(today?.emotion ?? null)
  const [note, setNote] = useState(today?.note ?? '')
  const [saved, setSaved] = useState(false)
  const [support, setSupport] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setMilo({ line: gt.howHeart, look: 'HAPPY' })
  }, [gt, setMilo])

  const choose = (e: Emotion) => {
    setEmotion(e)
    setSaved(false)
    // Milo's face follows the chosen card; the words come from Java after saving
    setMilo({ line: gt.howHeart, look: e === 'HAPPY' ? 'HAPPY' : e === 'STRESSED' || e === 'SAD' ? 'SAD' : 'CALM' })
  }

  const save = async () => {
    if (!emotion) return
    setBusy(true)
    const g = await run(() => api.gardenCheckIn(emotion, note, lang))
    setBusy(false)
    if (g) {
      setSaved(true)
      setSupport(!!g.event?.support)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <MiloBubble size={110} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5" role="radiogroup" aria-label={gt.howHeart}>
        {garden.emotions.map((e, i) => {
          const st = EMOTION_STYLE[e.key]
          const active = emotion === e.key
          return (
            <motion.button key={e.key} role="radio" aria-checked={active} onClick={() => choose(e.key)}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, scale: active ? 1.06 : 1 }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 260, damping: 18 }}
              whileHover={{ y: -4 }} whileTap={{ scale: 0.96 }}
              className={clsx('mg-card flex min-h-36 flex-col items-center justify-center gap-2 border-4 p-4 last:col-span-2 sm:last:col-span-1',
                active ? 'border-white shadow-[0_0_0_4px_rgba(159,220,154,0.7),0_18px_40px_-12px_rgba(91,63,153,0.35)]' : 'border-transparent')}
              style={{ background: `linear-gradient(160deg, ${st.from}, ${st.to})`, color: st.ink }}>
              <motion.span className="text-5xl" aria-hidden animate={active ? { rotate: [0, -10, 10, 0], scale: [1, 1.2, 1] } : {}} transition={{ duration: 0.6 }}>{st.icon}</motion.span>
              <span className="text-lg font-extrabold">{e.name}</span>
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence>
        {emotion && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mg-card space-y-3 p-5">
            <label className="block">
              <span className="sr-only">{gt.notePlaceholder}</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={3} placeholder={gt.notePlaceholder}
                className="w-full rounded-2xl border-2 border-[#ebe5f5] bg-[#fdfcff] p-3 text-lg outline-none focus:border-[#b9a6ff]" />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button className="mg-btn" onClick={save} disabled={busy}>{gt.saveCheckIn}{!today && ' · 🌱 +1'}</button>
              <span className="text-sm text-[#7a7290]">🔒 {gt.private}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {saved && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Link to={`${GARDEN_BASE}/activities/rainy`} className="mg-choice bg-[#e5e9fb] text-[#3b4a9c]"><CloudRain className="size-6" aria-hidden /> {gt.talk}</Link>
            <Link to={`${GARDEN_BASE}/activities/breathe`} className="mg-choice bg-[#e3f4e1] text-[#2f6b3c]"><Wind className="size-6" aria-hidden /> {gt.tryBreathe}</Link>
            <Link to={GARDEN_BASE} className="mg-choice bg-[#fff3c4] text-[#8a5a00]"><Flower2 className="size-6" aria-hidden /> {gt.stay}</Link>
          </div>
          {support && <SupportCard />}
        </motion.div>
      )}
    </div>
  )
}
