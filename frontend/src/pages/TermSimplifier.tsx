import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Loader2, Mic, Search, Sparkles, Square, Volume2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { usePreferences } from '../context/Preferences'
import { api, ApiError, type Lang, type Term, type TermLookup } from '../lib/api'
import { speak } from '../lib/speech'
import { listen } from '../lib/recognition'
import { Button, CareNote, ErrorNote } from '../components/ui'
import { useNoAiKey } from '../lib/SystemStatus'
import { Orb } from '../components/Orb'
import { Photo, PhotoCredits } from '../components/Photo'
import { TERM_ICONS } from '../lib/termIcons'

/**
 * A colour for each word Java's glossary knows (keyed by its English name). Its drawing and three-picture story come
 * from termIcons.ts (Health Icons, real medical illustrations).
 */
const HUE: Record<string, string> = {
  Hypertension: '#f2876b',
  'Blood pressure': '#3d9ad1',
  Diabetes: '#e879a6',
  'Blood sugar': '#ef5f5f',
  HbA1c: '#8b7cf6',
  Cholesterol: '#f2b33d',
  'Side effect': '#f59e0b',
  Allergy: '#34b3a0',
  Antibiotic: '#2fae8f',
  Inflammation: '#f97316',
  Fasting: '#64748b',
  'Follow-up': '#3b82f6',
  Physiotherapy: '#22c55e',
  ECG: '#ec4899',
  'X-ray': '#94a3b8',
  Insulin: '#06b6d4',
  'Kidney function': '#b45309',
  Dose: '#0ea5e9',
  Chronic: '#a855f7',
  Referral: '#0e7c6b',
  Stroke: '#8b5cf6',
  'Heart attack': '#ef4444',
  Asthma: '#0ea5e9',
  Arthritis: '#f59e0b',
  Osteoporosis: '#a8a29e',
  Dementia: '#a855f7',
  Cataract: '#64748b',
  Anaemia: '#f43f5e',
  Fever: '#f97316',
  Dehydration: '#06b6d4',
  Infection: '#22c55e',
  Vaccine: '#3b82f6',
  'Blood test': '#ec4899',
  MRI: '#6366f1',
  Prescription: '#0e7c6b',
  Painkiller: '#f2876b',
  'Heart rate': '#e11d48',
  Constipation: '#a16207',
  Insomnia: '#4f46e5',
  Fracture: '#78716c',
}
const artFor = (term: string) => {
  const icons = TERM_ICONS[term]
  return { icon: icons?.main ?? 'health-literacy', hue: HUE[term] ?? '#0e7c6b' }
}

const TEXT: Record<Lang, { title: string; tagline: string; pick: string; means: string; placeholder: string; again: string; pictures: string; speak: string; listening: string }> = {
  en: { title: 'Term simplifier', tagline: 'Big medical words, made small and simple.', pick: 'Tap a word', means: 'means', placeholder: 'Type a word, e.g. kencing manis', again: 'Pick another word', pictures: 'In pictures', speak: 'Say the word', listening: 'Listening… say the word' },
  ms: { title: 'Penerang istilah', tagline: 'Istilah perubatan yang sukar, dijadikan mudah.', pick: 'Tekan satu perkataan', means: 'bermaksud', placeholder: 'Taip perkataan, cth. kencing manis', again: 'Pilih perkataan lain', pictures: 'Dalam gambar', speak: 'Sebut perkataan', listening: 'Sedang mendengar… sebut perkataan' },
  zh: { title: '术语解释', tagline: '难懂的医学用语，变得简单易懂。', pick: '点一个词', means: '意思是', placeholder: '输入词语，例如 高血压', again: '再选一个词', pictures: '看图了解', speak: '说出这个词', listening: '正在听…请说出这个词' },
  ta: { title: 'சொல் விளக்கி', tagline: 'கடினமான மருத்துவச் சொற்கள், எளிமையாக.', pick: 'ஒரு சொல்லைத் தட்டவும்', means: 'என்றால்', placeholder: 'சொல்லைத் தட்டச்சு செய்யுங்கள், எ.கா. நீரிழிவு', again: 'வேறு சொல்லைத் தேர்ந்தெடு', pictures: 'படங்களில்', speak: 'சொல்லைச் சொல்லுங்கள்', listening: 'கேட்கிறேன்… சொல்லைச் சொல்லுங்கள்' },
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
  // voice: say the word instead of typing it; Java explains it as soon as you stop talking
  const [listening, setListening] = useState(false)
  const stopRef = useRef<() => void>(() => {})
  useEffect(() => () => stopRef.current(), [])
  const toggleVoice = () => {
    if (listening) { stopRef.current(); return }
    setError(null)
    setListening(true)
    stopRef.current = listen(prefs.language, setText,
      (said) => { setListening(false); if (said.trim()) explain(said) },
      (err) => { setListening(false); setError(err === 'unsupported' ? t('speechUnsupported') : err) })
  }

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
          <div className="w-full min-w-0 flex-1">
            <h1 className="text-center text-3xl font-extrabold tracking-tight sm:text-left sm:text-4xl">{x.title}</h1>
            <p className="mt-1 text-center text-white/85 sm:text-left sm:text-lg">{x.tagline}</p>
            <form className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-white p-1.5 shadow-lift sm:flex-nowrap" onSubmit={(e) => { e.preventDefault(); explain() }}>
              {/* on a phone the box gets its own full row, with the microphone and Explain below it */}
              <div className="flex min-w-0 basis-full items-center sm:flex-1 sm:basis-auto">
                <Search className="ml-2 size-5 shrink-0 text-muted" aria-hidden />
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label={x.title} placeholder={listening ? x.listening : x.placeholder}
                  className="min-h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-[#14213d] outline-none placeholder:text-slate-400" />
              </div>
              <button type="button" onClick={toggleVoice} aria-label={listening ? x.listening : x.speak} title={listening ? x.listening : x.speak}
                className={clsx('relative grid size-11 shrink-0 place-items-center rounded-xl text-white transition-colors', listening ? 'bg-danger' : 'bg-accent')}>
                {listening && <span className="absolute inset-0 animate-ping rounded-xl bg-danger/40" aria-hidden />}
                {listening ? <Square className="relative size-5" aria-hidden /> : <Mic className="relative size-5" aria-hidden />}
              </button>
              <Button type="submit" loading={loading} disabled={!text.trim()} className="flex-1 sm:flex-none">{t('mtExplain')}</Button>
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
                  <Photo kind="terms" id={term.term} alt={term.term} className="h-44 w-full rounded-3xl sm:h-36 sm:w-52"
                    fallback={<Orb icon={art.icon} hue={art.hue} size="lg" />} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <span className="border-b-4 text-2xl font-extrabold sm:text-3xl" style={{ borderColor: art.hue }}>{term.term}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wide text-muted">{x.means} <ArrowRight className="size-4" aria-hidden /></span>
                    </p>
                    <p className="mt-2 text-lg font-semibold leading-snug sm:text-xl">{term.plain}</p>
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
                <Orb icon="question-circle" hue="#94a3b8" size="sm" />
                <p className="text-muted">{t('mtNoTerms')}{!result.aiLive && ` (${t(noAi)})`}</p>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* picture cards: tap one to learn it */}
      <section aria-labelledby="pick-title">
        <h2 id="pick-title" className="mb-3 text-lg font-extrabold">{result ? x.again : x.pick}</h2>
        <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
          {glossary.map((g, i) => {
            const art = artFor(g.term)
            return (
              <motion.button key={g.term} type="button" onClick={() => { explain(g.term); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) }}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.025, 0.4) }}
                whileHover={reduce ? undefined : { y: -3 }} whileTap={{ scale: 0.96 }}
                style={{ transformPerspective: 600 }}
                className="flex flex-col items-center gap-1.5 overflow-hidden rounded-xl border border-line/80 bg-surface pb-2 text-center shadow-card">
                <Photo kind="terms" id={g.term} alt="" className="aspect-[3/2] w-full"
                  fallback={<span className="pt-2"><Orb icon={art.icon} hue={art.hue} size="sm" /></span>} />
                <span className="max-w-full px-1.5 text-sm font-bold leading-tight [overflow-wrap:anywhere]">{g.term}</span>
              </motion.button>
            )
          })}
        </div>
      </section>

      <PhotoCredits kind="terms" lang={prefs.language} />
      <CareNote />
    </div>
  )
}
