import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Cloud, Sparkles, Wind } from 'lucide-react'
import { api, type ThoughtReflection } from '../../lib/api'
import { useSystemStatus } from '../../lib/SystemStatus'
import { useDraft } from '../../lib/useDraft'
import { Milo } from '../../components/garden/Milo'
import { GARDEN_BASE, useGarden } from './gardenContext'
import { SupportCard } from './parts'

type Stage = 'write' | 'cloud' | 'kept' | 'drifted'

/**
 * Rainy Thoughts: write down what is bothering you; it floats in a cloud. Keep it (it becomes a glowing memory
 * cloud), reflect on it (Java's gentle questions, plus AI when a key is set), or let it drift away (nothing saved).
 */
export default function RainyThoughts() {
  const { gt, lang, run, milo, setMilo } = useGarden()
  const status = useSystemStatus()
  const reduce = useReducedMotion()
  const [text, setText] = useDraft('rainy-thought') // a half-written thought is not lost
  const [stage, setStage] = useState<Stage>('write')
  const [reflection, setReflection] = useState<ThoughtReflection | null>(null)
  const [busy, setBusy] = useState(false)
  const rain = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ left: (i * 37) % 100, delay: (i % 10) * 0.18, dur: 0.9 + (i % 4) * 0.2 })), [])

  const reflect = async () => {
    setBusy(true)
    try {
      setReflection(await api.reflectThought(text, lang))
    } finally {
      setBusy(false)
    }
  }

  const finish = async (choice: 'KEEP' | 'DRIFT') => {
    const g = await run(() => api.finishThought(text, choice, !!reflection, lang))
    if (g) setStage(choice === 'KEEP' ? 'kept' : 'drifted')
  }

  const restart = () => {
    setText('')
    setReflection(null)
    setStage('write')
    setMilo({ line: gt.rainyAsk, look: 'CALM' })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="mg-rain relative min-h-[420px] overflow-hidden rounded-[2rem] px-4 pb-6 pt-6 text-white shadow-xl sm:px-8">
        {/* gentle rain */}
        {!reduce && rain.map((r, i) => (
          <span key={i} className="mg-drop" aria-hidden style={{ left: `${r.left}%`, animationDelay: `${r.delay}s`, animationDuration: `${r.dur}s` }} />
        ))}
        {/* glowing lanterns */}
        {[[4, 22], [92, 30]].map(([l, t], i) => (
          <motion.div key={i} aria-hidden className="absolute" style={{ left: `${l}%`, top: `${t}%` }}
            animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 3, repeat: Infinity, delay: i }}>
            <div className="h-10 w-7 rounded-lg border-2 border-[#e0a54a] bg-[#ffd98a] shadow-[0_0_30px_10px_rgba(255,217,138,0.45)]" />
          </motion.div>
        ))}

        <div className="relative">
          <h1 className="text-2xl font-extrabold">🌧️ {gt.rainy}</h1>

          <AnimatePresence mode="wait">
            {stage === 'write' && (
              <motion.div key="write" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -40 }} className="mt-4 space-y-3">
                <p className="text-lg font-bold opacity-90">{gt.rainyAsk}</p>
                <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={300} rows={4} placeholder={gt.rainyPlaceholder}
                  className="w-full rounded-2xl border-2 border-white/30 bg-white/10 p-4 text-lg text-white placeholder:text-white/60 outline-none backdrop-blur focus:border-white/70" />
                <p className="text-sm opacity-80">🔒 {gt.rainyPrivate}</p>
                <button className="mg-btn" disabled={!text.trim()} onClick={() => setStage('cloud')}><Cloud className="size-5" aria-hidden /> {gt.toCloud}</button>
              </motion.div>
            )}

            {stage !== 'write' && (
              <motion.div key="cloud" className="mt-4 flex flex-col items-center">
                {/* the thought in its cloud */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.6, y: 40 }}
                  animate={stage === 'drifted' ? { opacity: 0, x: 420, y: -160, scale: 0.6, transition: { duration: 4, ease: 'easeIn' } }
                    : stage === 'kept' ? { opacity: 1, scale: 0.8, y: -10, boxShadow: '0 0 60px 20px rgba(255,247,194,0.55)' }
                    : { opacity: 1, scale: 1, y: [0, -8, 0], transition: { y: { duration: 4, repeat: Infinity } } }}
                  className="mg-thought-cloud relative max-w-md px-8 py-7 text-center text-lg font-bold text-[#3b3355]">
                  “{text.trim()}”
                </motion.div>

                {stage === 'cloud' && !reflection && (
                  <div className="mt-6 grid w-full gap-3 sm:grid-cols-3">
                    <button className="mg-choice bg-white/90 text-[#5b3f99]" onClick={() => finish('KEEP')}><Sparkles className="size-6" aria-hidden /> {gt.keep}</button>
                    <button className="mg-choice bg-white/90 text-[#3b4a9c]" onClick={reflect} disabled={busy}><Cloud className="size-6" aria-hidden /> {busy ? '…' : gt.reflect}</button>
                    <button className="mg-choice bg-white/90 text-[#2f6b3c]" onClick={() => finish('DRIFT')}><Wind className="size-6" aria-hidden /> {gt.drift}</button>
                  </div>
                )}
                {stage === 'cloud' && !reflection && !status?.demoMode && <p className="mt-2 text-xs opacity-80">{gt.rainyAi}</p>}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Milo sits beside you */}
          <div className="mt-6 flex items-end gap-3">
            <Milo look={stage === 'write' || stage === 'cloud' ? 'CALM' : milo.look} size={84} label={gt.milo} />
            {(stage === 'kept' || stage === 'drifted') && milo.line && <p className="mg-bubble mb-5 max-w-sm font-bold !text-[#3b3355]">{milo.line}</p>}
          </div>
        </div>
      </div>

      {/* the gentle reflection */}
      {reflection && stage === 'cloud' && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {reflection.crisis && <SupportCard />}
          <div className="mg-card space-y-4 p-5">
            <p className="text-lg font-bold text-[#3b3355]">{reflection.acknowledge}</p>
            {reflection.questions.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-extrabold uppercase tracking-wide text-[#7c5cc4]">{gt.questions}</p>
                <ul className="space-y-2">
                  {reflection.questions.map((q) => <li key={q} className="rounded-2xl bg-[#f3eefb] px-4 py-3 font-semibold">{q}</li>)}
                </ul>
              </div>
            )}
            {reflection.balancedView && (
              <div>
                <p className="mb-2 text-sm font-extrabold uppercase tracking-wide text-[#2f6b3c]">{gt.anotherView}</p>
                <p className="rounded-2xl bg-[#e3f4e1] px-4 py-3 font-semibold">{reflection.balancedView}</p>
              </div>
            )}
            {reflection.ai && (
              <div className="rounded-2xl border-2 border-[#e6d4ff] bg-[#faf6ff] px-4 py-3">
                <span className="mb-1 inline-block rounded-full bg-[#efe6fb] px-2 py-0.5 text-xs font-bold text-[#5b3f99]">{gt.aiMilo}</span>
                <p className="font-semibold">{reflection.ai}</p>
              </div>
            )}
          </div>
          <p className="text-center font-bold text-[#3b3355]">{gt.nowWhat}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button className="mg-choice bg-[#efe6fb] text-[#5b3f99]" onClick={() => finish('KEEP')}><Sparkles className="size-6" aria-hidden /> {gt.keep}</button>
            <button className="mg-choice bg-[#e3f4e1] text-[#2f6b3c]" onClick={() => finish('DRIFT')}><Wind className="size-6" aria-hidden /> {gt.drift}</button>
          </div>
        </motion.div>
      )}

      {(stage === 'kept' || stage === 'drifted') && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to={GARDEN_BASE} className="mg-choice bg-[#e3f4e1] text-[#2f6b3c]">🌿 {gt.backToGarden}</Link>
          <Link to={`${GARDEN_BASE}/activities/breathe`} className="mg-choice bg-[#d8f0f7] text-[#245a6b]">🫧 {gt.breathe}</Link>
          <button className="mg-choice bg-[#efe6fb] text-[#5b3f99]" onClick={restart}>🌧️ {gt.rainy}</button>
        </div>
      )}
    </div>
  )
}
