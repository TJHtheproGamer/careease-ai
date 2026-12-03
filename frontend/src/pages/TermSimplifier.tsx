import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Loader2, Search, Sparkles, Volume2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { usePreferences } from '../context/Preferences'
import { api, ApiError, type Lang, type Term, type TermLookup } from '../lib/api'
import { speak } from '../lib/speech'
import { Button, CareNote, ErrorNote } from '../components/ui'
import { useNoAiKey } from '../lib/SystemStatus'

/**
 * A picture, a colour and a three-picture story for each word Java's glossary knows (keyed by its English name).
 * The story needs no words, so it explains the term the same way in every language.
 */
const ART: Record<string, { emoji: string; hue: string; story: [string, string, string] }> = {
  'Hypertension': { emoji: '💓', hue: '#f2876b', story: ['🫀', '🩺', '📈'] },
  'Blood pressure': { emoji: '🩺', hue: '#3d9ad1', story: ['🫀', '🩸', '🔢'] },
  'Diabetes': { emoji: '🍬', hue: '#e879a6', story: ['🍚', '🩸', '📈'] },
  'Blood sugar': { emoji: '🩸', hue: '#ef5f5f', story: ['🍚', '🩸', '⚡'] },
  'HbA1c': { emoji: '🧪', hue: '#8b7cf6', story: ['🩸', '📅', '📊'] },
  'Cholesterol': { emoji: '🍳', hue: '#f2b33d', story: ['🍳', '🩸', '🚧'] },
  'Side effect': { emoji: '⚠️', hue: '#f59e0b', story: ['💊', '😵‍💫', '🗣️'] },
  'Allergy': { emoji: '🤧', hue: '#34b3a0', story: ['🥜', '🤧', '⚠️'] },
  'Antibiotic': { emoji: '💊', hue: '#2fae8f', story: ['💊', '🦠', '❌'] },
  'Inflammation': { emoji: '🔥', hue: '#f97316', story: ['🤕', '🔥', '🩹'] },
  'Fasting': { emoji: '🍽️', hue: '#64748b', story: ['🍽️', '🚫', '🧪'] },
  'Follow-up': { emoji: '📅', hue: '#3b82f6', story: ['👩‍⚕️', '📅', '🔁'] },
  'Physiotherapy': { emoji: '🤸', hue: '#22c55e', story: ['🤕', '🤸', '💪'] },
  'ECG': { emoji: '📈', hue: '#ec4899', story: ['🫀', '⚡', '📈'] },
  'X-ray': { emoji: '🦴', hue: '#94a3b8', story: ['📸', '🧍', '🦴'] },
  'Insulin': { emoji: '💉', hue: '#06b6d4', story: ['💉', '🩸', '📉'] },
  'Kidney function': { emoji: '🫘', hue: '#b45309', story: ['🩸', '🫘', '🚽'] },
  'Dose': { emoji: '🥄', hue: '#0ea5e9', story: ['💊', '🔢', '⏰'] },
  'Chronic': { emoji: '⏳', hue: '#a855f7', story: ['📅', '⏳', '🩺'] },
  'Referral': { emoji: '✉️', hue: '#0e7c6b', story: ['👨‍⚕️', '✉️', '👩‍⚕️'] },
  'Stroke': { emoji: '🧠', hue: '#8b5cf6', story: ['🧠', '🩸', '🚑'] },
  'Heart attack': { emoji: '🫀', hue: '#ef4444', story: ['🫀', '🚧', '🚑'] },
  'Asthma': { emoji: '🫁', hue: '#0ea5e9', story: ['🫁', '😮‍💨', '🌬️'] },
  'Arthritis': { emoji: '🦵', hue: '#f59e0b', story: ['🦵', '🔥', '🚶'] },
  'Osteoporosis': { emoji: '🦴', hue: '#a8a29e', story: ['🦴', '🕳️', '⚠️'] },
  'Dementia': { emoji: '🧩', hue: '#a855f7', story: ['🧠', '🌫️', '🤝'] },
  'Cataract': { emoji: '👁️', hue: '#64748b', story: ['👁️', '🌫️', '👓'] },
  'Anaemia': { emoji: '🥱', hue: '#f43f5e', story: ['🩸', '🔻', '🥱'] },
  'Fever': { emoji: '🌡️', hue: '#f97316', story: ['🦠', '🌡️', '🔥'] },
  'Dehydration': { emoji: '💧', hue: '#06b6d4', story: ['☀️', '💧', '🥤'] },
  'Infection': { emoji: '🦠', hue: '#22c55e', story: ['🦠', '🧍', '🤒'] },
  'Vaccine': { emoji: '🛡️', hue: '#3b82f6', story: ['💉', '🛡️', '🦠'] },
  'Blood test': { emoji: '🔬', hue: '#ec4899', story: ['🩸', '🧪', '📄'] },
  'MRI': { emoji: '🧲', hue: '#6366f1', story: ['🧲', '🧍', '🖼️'] },
  'Prescription': { emoji: '📝', hue: '#0e7c6b', story: ['👩‍⚕️', '📝', '💊'] },
  'Painkiller': { emoji: '🩹', hue: '#f2876b', story: ['🤕', '💊', '😌'] },
  'Heart rate': { emoji: '💗', hue: '#e11d48', story: ['🫀', '💓', '⏱️'] },
  'Constipation': { emoji: '🚽', hue: '#a16207', story: ['🚽', '🥦', '🚶'] },
  'Insomnia': { emoji: '🌙', hue: '#4f46e5', story: ['🛏️', '👀', '🌙'] },
  'Fracture': { emoji: '🩼', hue: '#78716c', story: ['🦴', '⚡', '🩼'] },
}
const artFor = (term: string) => ART[term] ?? { emoji: '📖', hue: '#0e7c6b', story: undefined }

const TEXT: Record<Lang, { title: string; tagline: string; pick: string; means: string; placeholder: string; again: string; pictures: string }> = {
  en: { title: 'Term simplifier', tagline: 'Big medical words, made small and simple.', pick: 'Tap a word', means: 'means', placeholder: 'Type a word, e.g. kencing manis', again: 'Pick another word', pictures: 'In pictures' },
  ms: { title: 'Penerang istilah', tagline: 'Istilah perubatan yang sukar, dijadikan mudah.', pick: 'Tekan satu perkataan', means: 'bermaksud', placeholder: 'Taip perkataan, cth. kencing manis', again: 'Pilih perkataan lain', pictures: 'Dalam gambar' },
  zh: { title: '术语解释', tagline: '难懂的医学用语，变得简单易懂。', pick: '点一个词', means: '意思是', placeholder: '输入词语，例如 高血压', again: '再选一个词', pictures: '看图了解' },
  ta: { title: 'சொல் விளக்கி', tagline: 'கடினமான மருத்துவச் சொற்கள், எளிமையாக.', pick: 'ஒரு சொல்லைத் தட்டவும்', means: 'என்றால்', placeholder: 'சொல்லைத் தட்டச்சு செய்யுங்கள், எ.கா. நீரிழிவு', again: 'வேறு சொல்லைத் தேர்ந்தெடு', pictures: 'படங்களில்' },
}

/** A glossy, clay-like "3D" tile holding a picture: layered gradient, top highlight and soft coloured shadow. */
function Orb({ emoji, hue, size }: { emoji: string; hue: string; size: 'sm' | 'md' | 'lg' }) {
  const lg = size === 'lg'
  const md = size === 'md'
  return (
    <span className="relative inline-grid shrink-0 place-items-center"
      style={{
        width: lg ? 112 : md ? 64 : 52, height: lg ? 112 : md ? 64 : 52, borderRadius: lg ? 36 : 20,
        background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${hue}55 38%, ${hue} 100%)`,
        boxShadow: `0 ${lg ? 18 : 8}px ${lg ? 36 : 16}px -${lg ? 12 : 8}px ${hue}, inset 0 -${lg ? 8 : 4}px ${lg ? 14 : 8}px ${hue}aa, inset 0 ${lg ? 4 : 2}px 0 #ffffffaa`,
      }}>
      <span className="absolute left-[18%] top-[10%] h-[22%] w-[45%] rounded-full bg-white/60 blur-[2px]" aria-hidden />
      <span className="relative drop-shadow-[0_4px_4px_rgba(0,0,0,0.25)]" style={{ fontSize: lg ? 56 : md ? 32 : 26 }} aria-hidden>{emoji}</span>
    </span>
  )
}

/** Three pictures in a row with arrows: the word explained as a tiny comic, popping in one by one. */
function PictureStory({ story, hue, label, delay }: { story: [string, string, string]; hue: string; label: string; delay: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="mt-3 rounded-2xl bg-surface-2/70 p-3" role="img" aria-label={label}>
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <div className="flex items-center justify-center gap-1.5 sm:justify-start sm:gap-3">
        {story.map((e, k) => (
          <span key={k} className="contents">
            {k > 0 && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + k * 0.25 - 0.1 }}>
                <ArrowRight className="size-5 text-muted" aria-hidden />
              </motion.span>
            )}
            <motion.span initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: delay + k * 0.25, type: 'spring', stiffness: 260, damping: 16 }}>
              <Orb emoji={e} hue={hue} size="md" />
            </motion.span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** The banner picture: an open book with a magnifying glass, and word bubbles floating up. */
function BookScene() {
  const reduce = useReducedMotion()
  const float = (d: number) => (reduce ? undefined : { y: [0, -8, 0], transition: { duration: 3 + d, repeat: Infinity, ease: 'easeInOut' as const } })
  return (
    <div className="relative mx-auto h-36 w-56 shrink-0 sm:h-44 sm:w-64" aria-hidden>
      <svg viewBox="0 0 260 180" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="ts-page" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9efe9" /></linearGradient>
          <linearGradient id="ts-cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2fae8f" /><stop offset="1" stopColor="#0b6d5e" /></linearGradient>
          <radialGradient id="ts-glass" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" stopOpacity="0.9" /><stop offset="1" stopColor="#bfe9ff" stopOpacity="0.35" /></radialGradient>
        </defs>
        <ellipse cx="130" cy="166" rx="100" ry="10" fill="#000" opacity="0.18" />
        <path d="M30 70 Q80 52 130 74 L130 160 Q80 140 30 156 Z" fill="url(#ts-cover)" />
        <path d="M230 70 Q180 52 130 74 L130 160 Q180 140 230 156 Z" fill="url(#ts-cover)" />
        <path d="M38 66 Q84 48 128 70 L128 152 Q84 134 38 148 Z" fill="url(#ts-page)" />
        <path d="M222 66 Q176 48 132 70 L132 152 Q176 134 222 148 Z" fill="url(#ts-page)" />
        {[86, 100, 114].map((y) => <path key={y} d={`M54 ${y - 4} Q86 ${y - 14} 116 ${y}`} stroke="#9cc9bd" strokeWidth="4" strokeLinecap="round" fill="none" />)}
        {[86, 100].map((y) => <path key={y} d={`M144 ${y} Q174 ${y - 14} 206 ${y - 4}`} stroke="#9cc9bd" strokeWidth="4" strokeLinecap="round" fill="none" />)}
        <g transform="translate(178 104) rotate(-20)">
          <rect x="-6" y="22" width="12" height="40" rx="6" fill="#c4522f" />
          <circle r="28" fill="url(#ts-glass)" stroke="#f2876b" strokeWidth="8" />
          <path d="M-14 -10 Q-8 -18 2 -18" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      </svg>
      <motion.span animate={float(0)} className="absolute left-0 top-1 rounded-2xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#0b6d5e] shadow-lift">HbA1c</motion.span>
      <motion.span animate={float(0.6)} className="absolute right-0 top-0 rounded-2xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#c4522f] shadow-lift">高血压</motion.span>
      <motion.span animate={float(1.2)} className="absolute left-6 top-14 grid size-8 place-items-center rounded-full bg-amber-300 text-[#7a4a00] shadow-lift sm:top-16"><Sparkles className="size-4" /></motion.span>
    </div>
  )
}

/** Term simplifier: type a medical word or tap a picture; Java explains each term it knows in plain words. */
export default function TermSimplifier() {
  const noAi = useNoAiKey()
  const reduce = useReducedMotion()
  const { t, prefs } = usePreferences()
  const x = TEXT[prefs.language]
  const [text, setText] = useState('')
  const [glossary, setGlossary] = useState<Term[]>([])
  const [result, setResult] = useState<TermLookup | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.glossary(prefs.language).then(setGlossary).catch(() => {})
  }, [prefs.language])

  // Talk to Ease opens this page as /terms?q=Painkiller: explain that word straight away
  const [params] = useSearchParams()
  const asked = params.get('q')
  useEffect(() => {
    if (asked) { explain(asked); window.scrollTo({ top: 0 }) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked, prefs.language])

  const explain = async (value = text) => {
    if (!value.trim()) return
    setText(value)
    setLoading(true)
    setError(null)
    try {
      setResult(await api.explainTerms(value, prefs.language))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <Link to="/dashboard" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-muted shadow-card hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> {t('back')}
      </Link>

      {/* banner: picture, title and the search box */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b6d5e] via-[#1b6fa8] to-[#6d5bd0] p-4 text-white shadow-lift sm:rounded-[2rem] sm:p-7">
        <div className="absolute -right-16 -top-20 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="relative flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
          <BookScene />
          <div className="w-full min-w-0 flex-1">
            <h1 className="text-center text-3xl font-extrabold tracking-tight sm:text-left sm:text-4xl">{x.title}</h1>
            <p className="mt-1 text-center text-white/85 sm:text-left sm:text-lg">{x.tagline}</p>
            <form className="mt-4 flex gap-2 rounded-2xl bg-white p-1.5 shadow-lift" onSubmit={(e) => { e.preventDefault(); explain() }}>
              <Search className="ml-2 size-5 shrink-0 self-center text-muted" aria-hidden />
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label={x.title} placeholder={x.placeholder}
                className="min-h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-[#14213d] outline-none placeholder:text-slate-400" />
              <Button type="submit" loading={loading} disabled={!text.trim()}>{t('mtExplain')}</Button>
            </form>
          </div>
        </div>
      </motion.section>

      {error && <ErrorNote message={error} />}
      {loading && <div className="flex justify-center p-6"><Loader2 className="size-7 animate-spin text-brand" /></div>}

      {/* the answer: a flash card that flips in for each word found */}
      <AnimatePresence mode="wait">
        {result && !loading && (
          <motion.section key={text} className="space-y-3" style={{ perspective: 1000 }}>
            {result.terms.map((term, i) => {
              const art = artFor(term.term)
              return (
                <motion.article key={term.term}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -80 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-surface p-5 text-center shadow-card sm:flex-row sm:p-6 sm:text-left"
                  style={{ background: `linear-gradient(135deg, ${art.hue}22, transparent 60%)` }}>
                  <Orb emoji={art.emoji} hue={art.hue} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <span className="border-b-4 text-2xl font-extrabold sm:text-3xl" style={{ borderColor: art.hue }}>{term.term}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wide text-muted">{x.means} <ArrowRight className="size-4" aria-hidden /></span>
                    </p>
                    <p className="mt-2 text-lg font-semibold leading-snug sm:text-xl">{term.plain}</p>
                    {art.story && <PictureStory story={art.story} hue={art.hue} label={x.pictures} delay={0.35 + i * 0.1} />}
                    <button onClick={() => speak(term.plain)}
                      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-accent-soft px-4 font-bold text-accent hover:brightness-95">
                      <Volume2 className="size-5" aria-hidden /> {t('readAloud')}
                    </button>
                  </div>
                </motion.article>
              )
            })}
            {result.aiExplanation && (
              <div className="rounded-3xl bg-brand-soft p-5">
                <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-brand"><Sparkles className="size-4" aria-hidden /> {t('mtAiExplanation')}</p>
                <p>{result.aiExplanation}</p>
              </div>
            )}
            {result.terms.length === 0 && !result.aiExplanation && (
              <div className="flex items-center gap-4 rounded-3xl border border-dashed border-line bg-surface-2/60 p-5">
                <Orb emoji="🤔" hue="#94a3b8" size="sm" />
                <p className="text-muted">{t('mtNoTerms')}{!result.aiLive && ` (${t(noAi)})`}</p>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* picture cards: tap one to learn it */}
      <section aria-labelledby="pick-title">
        <h2 id="pick-title" className="mb-3 text-lg font-extrabold">{result ? x.again : x.pick}</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
          {glossary.map((g, i) => {
            const art = artFor(g.term)
            return (
              <motion.button key={g.term} type="button" onClick={() => { explain(g.term); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) }}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.025, 0.4) }}
                whileHover={reduce ? undefined : { y: -4, rotateX: 8, rotateY: -8 }} whileTap={{ scale: 0.96 }}
                style={{ transformPerspective: 600 }}
                className="flex flex-col items-center gap-2 rounded-2xl border border-line/80 bg-surface p-3 text-center shadow-card sm:rounded-3xl sm:p-4">
                <Orb emoji={art.emoji} hue={art.hue} size="sm" />
                <span className="text-sm font-bold leading-tight">{g.term}</span>
              </motion.button>
            )
          })}
        </div>
      </section>

      <CareNote />
    </div>
  )
}
