import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowDown, ArrowUp, Brain, Check, CheckCircle2, Eye, Flame, Grid3x3, Play, Repeat2, RotateCcw, Search, Star, X, type LucideIcon } from 'lucide-react'
import { api, ApiError, type BrainAnswer, type BrainHome, type BrainPlay, type Lang } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { chime } from '../lib/gardenSound'
import { ErrorNote, PageHeader, Skeleton } from '../components/ui'

/** Short words for the brain games, in the four languages. Every question, answer check and score comes from Java. */
const TEXT: Record<Lang, {
  title: string; days: string; today: string; look: string; whichSeen: string; whichOdd: string; howMany: string
  next: string; again: string; others: string; harder: string; easier: string; quit: string; great: string; good: string; tryAgain: string
}> = {
  en: { title: 'Brain games', days: 'days in a row', today: 'played today', look: 'Look carefully', whichSeen: 'Which one did you see?',
    whichOdd: 'Which one is different?', howMany: 'How many?', next: 'What comes next?', again: 'Play again', others: 'Other games',
    harder: 'A little harder next time', easier: 'A little easier next time', quit: 'Stop game', great: 'Excellent!', good: 'Well done!', tryAgain: 'Good try!' },
  ms: { title: 'Permainan minda', days: 'hari berturut', today: 'dimain hari ini', look: 'Lihat baik-baik', whichSeen: 'Yang mana anda nampak?',
    whichOdd: 'Yang mana lain?', howMany: 'Berapa banyak?', next: 'Apa seterusnya?', again: 'Main lagi', others: 'Permainan lain',
    harder: 'Sedikit lebih sukar lain kali', easier: 'Sedikit lebih mudah lain kali', quit: 'Berhenti', great: 'Hebat!', good: 'Bagus!', tryAgain: 'Cubaan yang baik!' },
  zh: { title: '健脑游戏', days: '天连续', today: '今天已玩', look: '仔细看', whichSeen: '你看到了哪一个？',
    whichOdd: '哪一个不一样？', howMany: '有几个？', next: '下一个是什么？', again: '再玩一次', others: '其他游戏',
    harder: '下次难一点', easier: '下次简单一点', quit: '停止游戏', great: '太棒了！', good: '做得好！', tryAgain: '不错的尝试！' },
  ta: { title: 'மூளை விளையாட்டுகள்', days: 'நாட்கள் தொடர்ந்து', today: 'இன்று விளையாடியது', look: 'கவனமாகப் பாருங்கள்', whichSeen: 'எதைப் பார்த்தீர்கள்?',
    whichOdd: 'எது வேறுபட்டது?', howMany: 'எத்தனை?', next: 'அடுத்தது என்ன?', again: 'மீண்டும் விளையாடு', others: 'மற்ற விளையாட்டுகள்',
    harder: 'அடுத்த முறை சற்று கடினம்', easier: 'அடுத்த முறை சற்று எளிது', quit: 'நிறுத்து', great: 'அருமை!', good: 'நன்று!', tryAgain: 'நல்ல முயற்சி!' },
}

/** Each game's picture and colour. */
const ART: Record<string, { Icon: LucideIcon; colour: string; sample: string }> = {
  REMEMBER: { Icon: Eye, colour: '#7c3aed', sample: '🍎 🐶 🔑' },
  ODD: { Icon: Search, colour: '#db2777', sample: '🍌 🍇 🚗' },
  COUNT: { Icon: Grid3x3, colour: '#2563eb', sample: '🐟 🐟 🐟' },
  NEXT: { Icon: Repeat2, colour: '#d97706', sample: '🌻 🌹 🌻 ?' },
}

function Stars({ n, size = 'size-6' }: { n: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} / 3`}>
      {[1, 2, 3].map((i) => <Star key={i} className={clsx(size, i <= n ? 'fill-amber-400 text-amber-400' : 'text-line')} aria-hidden />)}
    </span>
  )
}

/** A burst of colourful bits and stars flying out from the middle when an answer is right. */
function Confetti({ big }: { big?: boolean }) {
  const bits = Array.from({ length: big ? 28 : 16 }, (_, i) => i)
  const colours = ['#f59e0b', '#16a34a', '#2563eb', '#db2777', '#7c3aed', '#0891b2']
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {bits.map((i) => {
        const angle = (i / bits.length) * Math.PI * 2
        const dist = (big ? 220 : 160) + (i % 3) * 40
        return (
          <motion.span key={i} className="absolute left-1/2 top-1/2 text-xl"
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.7, opacity: 0, scale: 1.2, rotate: 280 }}
            transition={{ duration: big ? 1.6 : 1, ease: 'easeOut' }}>
            {i % 4 === 0 ? '⭐' : <span className="block size-3 rounded-sm" style={{ background: colours[i % colours.length] }} />}
          </motion.span>
        )
      })}
    </div>
  )
}

/** Remember: the pictures are playing cards that flip face up, then turn face down again. */
function MemoryCards({ pictures, faceDown }: { pictures: string[]; faceDown: boolean }) {
  return (
    <div className="mx-auto mb-5 flex flex-wrap justify-center gap-3 [perspective:800px]">
      {pictures.map((pic, i) => (
        // a new key on each side makes the card turn in from its edge, like flipping it over
        <motion.span key={`${i}-${faceDown ? 'back' : 'front'}`}
          initial={{ rotateY: 90, opacity: 0.6 }} animate={{ rotateY: 0, opacity: 1 }}
          transition={{ duration: 0.35, delay: faceDown ? i * 0.08 : 0.15 + i * 0.15 }}
          className="grid size-24 place-items-center rounded-2xl border-4 border-violet-300 text-6xl leading-none shadow-card sm:size-28 sm:text-7xl"
          style={faceDown ? { background: 'repeating-linear-gradient(45deg,#7c3aed,#7c3aed 8px,#8b5cf6 8px,#8b5cf6 16px)' } : { background: '#fff' }}>
          {faceDown ? <span className="grid size-12 place-items-center rounded-full bg-white/90 text-3xl font-extrabold text-violet-700">?</span> : pic}
        </motion.span>
      ))}
    </div>
  )
}

/** Count: a little garden plot of pictures. Tap a picture to put a number on it, like counting with your finger. */
function CountBoard({ pictures, target }: { pictures: string[]; target: string }) {
  const [marks, setMarks] = useState<number[]>([])
  const toggle = (i: number) => setMarks((m) => (m.includes(i) ? m.filter((k) => k !== i) : [...m, i]))
  return (
    <div className={clsx('mx-auto mb-5 flex flex-wrap items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-emerald-700/30 bg-emerald-600/10 p-3 sm:gap-3 sm:p-4',
      pictures.length > 9 ? 'max-w-md' : 'max-w-sm')}>
      {pictures.map((pic, i) => {
        const n = marks.indexOf(i)
        return (
          <motion.button key={i} type="button" onClick={() => toggle(i)} whileTap={{ scale: 0.9 }}
            aria-label={pic === target ? `${pic} ${n >= 0 ? n + 1 : ''}` : pic} aria-pressed={n >= 0}
            className={clsx('relative grid size-16 place-items-center rounded-2xl bg-surface text-4xl leading-none shadow-sm sm:size-20 sm:text-5xl',
              n >= 0 && 'ring-4 ring-brand')}>
            {pic}
            {n >= 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute -right-1.5 -top-1.5 grid size-8 place-items-center rounded-full bg-brand text-base font-extrabold text-white shadow-card">{n + 1}</motion.span>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}

/** What comes next: the pictures ride in a little train; the last carriage waits for the answer, then the train sets off. */
function Train({ pictures, last, leaving }: { pictures: string[]; last: string | null; leaving: boolean }) {
  const carriage = 'relative grid size-14 place-items-center rounded-xl border-4 bg-surface text-4xl leading-none sm:size-16 sm:text-5xl'
  return (
    <div className="mx-auto mb-5 overflow-hidden rounded-3xl bg-sky-500/10 px-2 pb-3 pt-4">
      <motion.div className="flex flex-wrap items-end justify-center gap-x-1 gap-y-4"
        animate={leaving ? { x: [0, 8, 600], opacity: [1, 1, 0] } : { x: 0 }} transition={leaving ? { duration: 1.1, delay: 0.3, ease: 'easeIn' } : {}}>
        <span className="mr-1 text-5xl leading-none sm:text-6xl" aria-hidden>🚂</span>
        {pictures.map((pic, i) => (
          <span key={i} className="flex flex-col items-center">
            <span className={clsx(carriage, 'border-sky-400')}>{pic}</span>
            <Wheels />
          </span>
        ))}
        <span className="flex flex-col items-center">
          <span className={clsx(carriage, last ? 'border-ok' : 'border-dashed border-brand text-brand')}>
            {last ?? <span className="text-4xl font-extrabold">?</span>}
          </span>
          <Wheels />
        </span>
      </motion.div>
      {/* the track */}
      <div className="mx-2 mt-1 h-1.5 rounded-full bg-[repeating-linear-gradient(90deg,#78716c,#78716c_10px,transparent_10px,transparent_16px)]" aria-hidden />
    </div>
  )
}

function Wheels() {
  return (
    <span className="-mt-1.5 flex gap-4" aria-hidden>
      <span className="size-3.5 rounded-full border-2 border-surface bg-stone-600" />
      <span className="size-3.5 rounded-full border-2 border-surface bg-stone-600" />
    </span>
  )
}

export default function BrainGames() {
  const { prefs, speak } = usePreferences()
  const lang = prefs.language
  const x = TEXT[lang]
  const [home, setHome] = useState<BrainHome | null>(null)
  const [play, setPlay] = useState<BrainPlay | null>(null)
  const [results, setResults] = useState<boolean[]>([])
  const [picked, setPicked] = useState<{ choice: number; result: BrainAnswer } | null>(null)
  const [done, setDone] = useState<BrainAnswer | null>(null)
  const [hidden, setHidden] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadHome = () => api.brainGames(lang).then(setHome).catch((e) => setError(e.message))
  useEffect(() => { loadHome() }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  // REMEMBER: the pictures stay for a few seconds, then hide and the choices appear
  const round = play?.round
  useEffect(() => {
    setHidden(false)
    if (!round || round.kind !== 'REMEMBER') return
    const id = window.setTimeout(() => setHidden(true), round.showSeconds * 1000)
    return () => window.clearTimeout(id)
  }, [round])

  const start = async (game: string) => {
    setError(null)
    setDone(null)
    setResults([])
    setPicked(null)
    try {
      setPlay(await api.startBrain(game, lang))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    }
  }

  const answer = async (choice: number) => {
    if (picked) return
    try {
      const r = await api.answerBrain(choice, lang)
      setPicked({ choice, result: r })
      setResults((rs) => [...rs, r.correct])
      chime(r.correct ? 'reward' : 'soft')
      // show the right answer for a moment, then go on
      window.setTimeout(() => {
        setPicked(null)
        if (r.finished) {
          setDone(r)
          setPlay(null)
          const s = r.score!
          if (prefs.voiceMode) speak(`${s.correct} / ${s.total}`)
          loadHome()
        } else {
          setPlay(r.next!)
        }
      }, r.correct ? 900 : 1600)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    }
  }

  const stop = () => {
    setPlay(null)
    setPicked(null)
    loadHome()
  }

  // ---------------------------------------------------------------- finished: stars and two big buttons
  if (done?.score) {
    const s = done.score
    const art = ART[s.game]
    return (
      <div className="mx-auto max-w-xl">
        <motion.section initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="card relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl bg-surface p-6 text-center shadow-card sm:p-8">
          <span className="grid size-24 place-items-center rounded-full text-white shadow-card" style={{ background: art.colour }}>
            <art.Icon className="size-12" aria-hidden />
          </span>
          {s.stars === 3 && <Confetti big />}
          <p className="text-3xl font-extrabold">{s.stars === 3 ? x.great : s.stars === 2 ? x.good : x.tryAgain}</p>
          <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220 }}><Stars n={s.stars} size="size-14" /></motion.div>
          <p className="text-4xl font-extrabold tabular-nums">{s.correct} / {s.total}</p>
          {done.nextLevel != null && done.nextLevel !== s.level && (
            <p className="flex items-center gap-2 text-lg font-bold text-muted">
              {done.nextLevel > s.level ? <ArrowUp className="size-6 text-ok" aria-hidden /> : <ArrowDown className="size-6 text-warn" aria-hidden />}
              {done.nextLevel > s.level ? x.harder : x.easier}
            </p>
          )}
          <div className="grid w-full gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => start(s.game)}
              className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-xl font-extrabold text-white shadow-card hover:bg-brand-strong">
              <RotateCcw className="size-6" aria-hidden /> {x.again}
            </button>
            <button type="button" onClick={() => setDone(null)}
              className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 text-xl font-extrabold hover:bg-surface-2">
              <Brain className="size-6" aria-hidden /> {x.others}
            </button>
          </div>
        </motion.section>
      </div>
    )
  }

  // ---------------------------------------------------------------- playing
  if (play && round) {
    const art = ART[play.game]
    const showing = round.kind === 'REMEMBER' && !hidden
    const question = showing ? x.look : round.kind === 'REMEMBER' ? x.whichSeen : round.kind === 'ODD' ? x.whichOdd : round.kind === 'COUNT' ? x.howMany : x.next
    const numbers = round.kind === 'COUNT'
    let streakNow = 0
    for (let i = results.length - 1; i >= 0 && results[i]; i--) streakNow++
    const cols = round.choices.length <= 3 ? 'grid-cols-3' : round.choices.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        {/* top bar: stop, game picture and one dot per question */}
        <div className="flex items-center gap-3">
          <button type="button" onClick={stop} aria-label={x.quit} title={x.quit}
            className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-line bg-surface hover:bg-surface-2"><X className="size-7" aria-hidden /></button>
          <span className="grid size-14 shrink-0 place-items-center rounded-full text-white" style={{ background: art.colour }}><art.Icon className="size-7" aria-hidden /></span>
          <AnimatePresence>
            {streakNow >= 2 && (
              <motion.span key={streakNow} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1.5 text-lg font-extrabold text-white shadow-card" aria-label={`${streakNow} in a row`}>
                <Flame className="size-5" aria-hidden /> ×{streakNow}
              </motion.span>
            )}
          </AnimatePresence>
          <div className="ml-auto flex gap-1.5" aria-label={`${play.index + 1} / ${play.total}`}>
            {Array.from({ length: play.total }, (_, i) => (
              <span key={i} className={clsx('grid size-9 place-items-center rounded-full border-2',
                i < results.length ? (results[i] ? 'border-ok bg-ok text-white' : 'border-danger bg-danger text-white')
                  : i === play.index ? 'border-brand bg-brand-soft' : 'border-line bg-surface')}>
                {i < results.length && (results[i] ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <X className="size-5" strokeWidth={3} aria-hidden />)}
              </span>
            ))}
          </div>
        </div>

        <section className="card relative overflow-hidden rounded-3xl bg-surface p-4 shadow-card sm:p-6" aria-live="polite">
          {/* the question, short, with a picture for COUNT */}
          <h2 className="mb-4 flex flex-wrap items-center justify-center gap-3 text-center text-2xl font-extrabold sm:text-3xl">
            {showing && <Eye className="size-8 text-brand" aria-hidden />}
            {question}
            {round.kind === 'COUNT' && <span className="text-5xl" aria-hidden>{round.target}</span>}
          </h2>

          {/* what to look at: each game has its own little scene */}
          {round.kind === 'REMEMBER' && <MemoryCards key={play.index} pictures={round.pictures} faceDown={!showing} />}
          {round.kind === 'COUNT' && <CountBoard key={play.index} pictures={round.pictures} target={round.target} />}
          {round.kind === 'NEXT' && (
            <Train key={play.index} pictures={round.pictures}
              last={picked ? round.choices[picked.result.answer] : null} leaving={!!picked?.result.correct} />
          )}

          {showing ? (
            // a shrinking bar shows how long the cards stay face up
            <div className="mx-auto h-3 max-w-md overflow-hidden rounded-full bg-surface-2" aria-hidden>
              <motion.div key={play.index} className="h-full rounded-full bg-brand" initial={{ width: '100%' }} animate={{ width: '0%' }}
                transition={{ duration: round.showSeconds, ease: 'linear' }} />
            </div>
          ) : (
            <div className={clsx('mx-auto grid max-w-2xl gap-3', cols, round.kind === 'ODD' && 'rounded-3xl p-3 pb-0')}
              style={round.kind === 'ODD' ? { background: 'linear-gradient(180deg, transparent 55%, rgba(180,83,9,.18))' } : undefined}>
              {round.choices.map((c, i) => {
                const isRight = picked && i === picked.result.answer
                const isWrongPick = picked && i === picked.choice && !picked.result.correct
                const odd = round.kind === 'ODD'
                return (
                  <motion.button key={`${play.index}-${i}`} type="button" onClick={() => answer(i)} disabled={!!picked}
                    initial={{ opacity: 0, y: 10 }}
                    animate={isRight && odd
                      // the odd one jumps off the shelf and spins
                      ? { opacity: 1, y: [0, -40, 0], rotate: [0, 360], scale: 1.08 }
                      : isWrongPick ? { opacity: 1, y: 0, x: [0, -10, 10, -6, 6, 0] }
                        : { opacity: 1, y: 0, scale: isRight ? 1.05 : 1 }}
                    transition={isRight && odd ? { duration: 0.7 } : isWrongPick ? { duration: 0.4 } : { delay: i * 0.04 }}
                    style={odd ? { borderBottom: '12px solid #b45309', marginBottom: 12, borderBottomLeftRadius: 10, borderBottomRightRadius: 10 } : undefined}
                    className={clsx('relative grid h-28 place-items-center rounded-3xl border-4 leading-none shadow-card transition-colors sm:h-32',
                      numbers ? 'text-6xl font-extrabold tabular-nums' : 'text-6xl sm:text-7xl',
                      // Odd one out: every picture stands on a wooden shelf
                      isRight ? 'border-ok bg-ok-soft' : isWrongPick ? 'border-danger bg-danger-soft' : 'border-line bg-surface hover:border-brand')}>
                    <motion.span animate={odd && !picked ? { rotate: [0, -4, 4, 0] } : {}} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }}>{c}</motion.span>
                    {isRight && <span className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-ok text-white"><Check className="size-6" strokeWidth={3} aria-hidden /></span>}
                    {isWrongPick && <span className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-danger text-white"><X className="size-6" strokeWidth={3} aria-hidden /></span>}
                  </motion.button>
                )
              })}
            </div>
          )}
          {picked?.result.correct && <Confetti key={play.index} />}
        </section>
        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  // ---------------------------------------------------------------- choose a game
  return (
    <>
      <PageHeader back="/mind-motion" icon={<Brain className="size-6" />} title={x.title} />
      {error && <ErrorNote message={error} onRetry={loadHome} />}
      {!home ? <Skeleton className="h-80" /> : (
        <div className="space-y-4">
          {/* streak and today as two picture chips */}
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex min-h-12 items-center gap-2 rounded-full bg-warn-soft px-4 text-lg font-extrabold">
              <Flame className="size-6 text-orange-500" aria-hidden /> {home.streak} <span className="text-base font-semibold text-muted">{x.days}</span>
            </span>
            <span className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ok-soft px-4 text-lg font-extrabold">
              <CheckCircle2 className="size-6 text-ok" aria-hidden /> {home.gamesToday} <span className="text-base font-semibold text-muted">{x.today}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {home.games.map((g, i) => {
              const art = ART[g.key]
              return (
                <motion.button key={g.key} type="button" onClick={() => start(g.key)}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -3 }}
                  className="relative flex min-h-44 items-center gap-4 overflow-hidden rounded-3xl border-2 p-4 text-left sm:min-h-52 sm:p-5"
                  style={{ background: `${art.colour}1a`, borderColor: `${art.colour}40` }}>
                  <span className="grid size-20 shrink-0 place-items-center rounded-full text-white shadow-card sm:size-24" style={{ background: art.colour }}>
                    <art.Icon className="size-10 sm:size-12" aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="text-2xl font-extrabold leading-tight [overflow-wrap:anywhere]">{g.name}</span>
                    <span className="text-2xl tracking-widest" aria-hidden>{art.sample}</span>
                    <span className="text-base font-bold" style={{ color: art.colour }}>{g.skill}</span>
                    <Stars n={g.best} />
                  </span>
                  <span className="absolute bottom-3 right-3 grid size-12 place-items-center rounded-full bg-surface shadow-card" aria-hidden>
                    <Play className="size-6" style={{ color: art.colour }} />
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
