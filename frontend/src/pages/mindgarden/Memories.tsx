import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Plus, Trash2 } from 'lucide-react'
import { api, type Keepsake, type MemoryShape } from '../../lib/api'
import { LOCALE } from '../../i18n/care'
import { useGarden } from './gardenContext'
import { MiloBubble } from './parts'

const SHAPE_ICON: Record<string, string> = { STONE: '🪨', FLOWER: '🌼', LANTERN: '🏮', CLOUD: '☁️' }

/** Garden Memories: a memory book, oldest first. Each memory glows in the garden; any of them can be deleted. */
export default function Memories() {
  const { gt, lang, run } = useGarden()
  const [items, setItems] = useState<Keepsake[]>([])
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const [shape, setShape] = useState<MemoryShape>('STONE')

  useEffect(() => { api.keepsakes().then(setItems).catch(() => {}) }, [])

  const save = async () => {
    const g = await run(() => api.addMemory(text, shape, lang))
    if (g) {
      setText('')
      setAdding(false)
      setItems(await api.keepsakes())
    }
  }

  // group by month for the book's chapters
  const groups: { title: string; items: Keepsake[] }[] = []
  items.forEach((k) => {
    const title = new Date(k.time).toLocaleDateString(LOCALE[lang], { month: 'long', year: 'numeric' })
    const last = groups[groups.length - 1]
    if (last && last.title === title) last.items.push(k)
    else groups.push({ title, items: [k] })
  })

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <MiloBubble size={88} compact />
        <button className="mg-btn" onClick={() => setAdding(!adding)}><Plus className="size-5" aria-hidden /> {gt.addMemory}</button>
      </div>

      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mg-card space-y-3 overflow-hidden p-5">
            <div className="flex flex-wrap gap-2">
              {gt.memoryIdeas.map((idea) => (
                <button key={idea} onClick={() => setText(idea)} className="rounded-full bg-[#fff3c4] px-3 py-1.5 text-sm font-bold text-[#8a5a00]">{idea}</button>
              ))}
            </div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={200} rows={3} placeholder={gt.memoryPlaceholder}
              className="w-full rounded-2xl border-2 border-[#ebe5f5] bg-[#fdfcff] p-3 text-lg outline-none focus:border-[#b9a6ff]" />
            <div className="flex flex-wrap gap-2" role="radiogroup">
              {(['STONE', 'FLOWER', 'LANTERN'] as MemoryShape[]).map((s) => (
                <button key={s} role="radio" aria-checked={shape === s} onClick={() => setShape(s)}
                  className={clsx('flex items-center gap-2 rounded-2xl border-2 px-4 py-2 font-bold', shape === s ? 'border-[#c9b3f0] bg-[#efe6fb] text-[#5b3f99]' : 'border-[#ebe5f5] bg-white text-[#5d5674]')}>
                  <span className="text-xl" aria-hidden>{SHAPE_ICON[s]}</span> {gt.shapes[s]}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button className="mg-btn" disabled={!text.trim()} onClick={save}>{gt.save}</button>
              <button className="mg-btn-soft" onClick={() => setAdding(false)}>{gt.cancel}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mg-book">
        <h1 className="mb-4 text-center text-2xl font-extrabold text-[#5b3f99]">📖 {gt.memories}</h1>
        {items.length === 0 && <p className="py-8 text-center text-[#6d6585]">{gt.noMemories}</p>}
        {groups.map((g) => (
          <section key={g.title} className="mb-5">
            <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-[#a07a2a]">{g.title}</h2>
            <ol className="relative space-y-3 border-l-2 border-dashed border-[#e6d4ff] pl-5">
              <AnimatePresence>
                {g.items.map((k) => (
                  <motion.li key={k.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}
                    className="relative flex items-start gap-3 rounded-2xl bg-white/85 p-3 shadow-sm">
                    <span className="absolute -left-[1.95rem] top-3 grid size-6 place-items-center rounded-full bg-[#fff7c2] text-sm shadow-[0_0_12px_4px_rgba(255,247,194,0.9)]" aria-hidden>✦</span>
                    <span className="text-2xl" aria-hidden>{SHAPE_ICON[k.shape]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#7a7290]">
                        {new Date(k.time).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short' })}
                        {k.type === 'CLOUD' && ` · ${gt.keptThought}`}
                      </p>
                      <p className="font-semibold leading-relaxed text-[#3b3355]">{k.text}</p>
                    </div>
                    <button aria-label={gt.delete} onClick={() => api.deleteKeepsake(k.id).then(setItems)}
                      className="grid size-10 shrink-0 place-items-center rounded-full text-[#9a90b0] hover:bg-[#fdecec] hover:text-[#b91c1c]"><Trash2 className="size-4" /></button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </section>
        ))}
        <p className="text-center text-sm text-[#7a7290]">🔒 {gt.private}</p>
      </div>
    </div>
  )
}
