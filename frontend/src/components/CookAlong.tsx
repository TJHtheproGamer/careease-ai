import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowLeft, ArrowRight, Check, ChefHat, Pause, Play, Timer, Volume2, VolumeX, X } from 'lucide-react'
import type { Lang, Recipe } from '../lib/api'
import { speak, speechSupported, stopSpeaking } from '../lib/speech'
import { Orb } from './Orb'
import { Photo } from './Photo'
import { ingredientEmoji, minutesIn, stepEmoji } from '../lib/foodEmoji'

const CT: Record<Lang, {
  getReady: string; stepOf: (a: number, b: number) => string; next: string; back: string; done: string; cooked: string
  timer: (m: number) => string; timeUp: string; again: string; pause: string; play: string; reset: string; voiceOn: string; voiceOff: string; close: string; tapReady: string; enjoy: string
}> = {
  en: {
    getReady: 'First, get these ready', stepOf: (a, b) => `Step ${a} of ${b}`, next: 'Next', back: 'Back', done: 'Finish',
    cooked: 'I cooked this', timer: (m) => `Start ${m}-minute timer`, timeUp: 'Time is up!', again: 'Read again', pause: 'Pause', play: 'Carry on', reset: 'Stop timer', voiceOn: 'Reading aloud',
    voiceOff: 'Not reading', close: 'Stop cooking', tapReady: 'Tap each one when it is ready.', enjoy: 'Enjoy your meal!',
  },
  ms: {
    getReady: 'Mula-mula, sediakan bahan ini', stepOf: (a, b) => `Langkah ${a} daripada ${b}`, next: 'Seterusnya', back: 'Kembali',
    done: 'Selesai', cooked: 'Saya sudah masak', timer: (m) => `Mula pemasa ${m} minit`, timeUp: 'Masa sudah tamat!', again: 'Baca lagi', pause: 'Jeda', play: 'Teruskan', reset: 'Henti pemasa',
    voiceOn: 'Dibaca kuat', voiceOff: 'Tidak dibaca', close: 'Berhenti memasak', tapReady: 'Tekan setiap satu apabila sudah sedia.',
    enjoy: 'Selamat menjamu selera!',
  },
  zh: {
    getReady: '先准备好这些材料', stepOf: (a, b) => `第 ${a} 步，共 ${b} 步`, next: '下一步', back: '上一步', done: '完成',
    cooked: '我做了这道菜', timer: (m) => `开始 ${m} 分钟计时`, timeUp: '时间到了！', again: '再读一次', pause: '暂停', play: '继续', reset: '停止计时', voiceOn: '正在朗读', voiceOff: '不朗读',
    close: '停止做菜', tapReady: '准备好一样就点一下。', enjoy: '祝您用餐愉快！',
  },
  ta: {
    getReady: 'முதலில், இவற்றைத் தயார் செய்யுங்கள்', stepOf: (a, b) => `படி ${a} / ${b}`, next: 'அடுத்து', back: 'பின்', done: 'முடிந்தது',
    cooked: 'இதைச் சமைத்தேன்', timer: (m) => `${m} நிமிட டைமரைத் தொடங்கு`, timeUp: 'நேரம் முடிந்தது!', again: 'மீண்டும் படி', pause: 'இடைநிறுத்து', play: 'தொடர்', reset: 'டைமரை நிறுத்து', voiceOn: 'சத்தமாகப் படிக்கிறது',
    voiceOff: 'படிக்கவில்லை', close: 'சமைப்பதை நிறுத்து', tapReady: 'ஒவ்வொன்றும் தயாரானதும் தட்டுங்கள்.', enjoy: 'நன்றாகச் சாப்பிடுங்கள்!',
  },
}

const VOICE_KEY = 'careease.cookVoice'

/** A short, gentle three-note chime and a buzz, so a timer is noticed from across the kitchen. */
function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[660, 880, 990].forEach((f, i) => {
      for (let rep = 0; rep < 2; rep++) {
        const t = ctx.currentTime + rep * 1.2 + i * 0.25
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.frequency.value = f
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.35, t + 0.03)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
        o.connect(g).connect(ctx.destination)
        o.start(t); o.stop(t + 0.55)
      }
    })
    window.setTimeout(() => ctx.close(), 3500)
  } catch { /* no sound on this device */ }
  navigator.vibrate?.([400, 200, 400, 200, 400])
}

/** Keeps the screen awake while cooking, so wet or floury hands don't need to touch the phone. */
function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null
    const nav = navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
    const grab = () => { nav.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => {}) }
    grab()
    const back = () => { if (document.visibilityState === 'visible') grab() }
    document.addEventListener('visibilitychange', back)
    return () => { document.removeEventListener('visibilitychange', back); lock?.release().catch(() => {}) }
  }, [])
}

/** The running kitchen timer. It stays at the top while the cook moves on to the next steps. */
function KitchenTimer({ minutes, lang, onStop }: { minutes: number; lang: Lang; onStop: () => void }) {
  const x = CT[lang]
  const [left, setLeft] = useState(minutes * 60)
  const [running, setRunning] = useState(true)
  const endsAt = useRef(Date.now() + minutes * 60 * 1000)
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const s = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) { setRunning(false); chime(); speak(x.timeUp, lang) }
    }, 250)
    return () => window.clearInterval(id)
  }, [running, lang, x.timeUp])
  const start = (secs: number) => { endsAt.current = Date.now() + secs * 1000; setLeft(secs); setRunning(true) }

  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0')
  return (
    <div className={clsx('inline-flex items-center gap-3 rounded-2xl px-4 py-2', left === 0 ? 'animate-pulse bg-danger-soft text-danger' : 'bg-surface-2')}
      role="timer" aria-live={left === 0 ? 'assertive' : 'off'}>
      <Timer className="size-7" aria-hidden />
      <span className="text-4xl font-extrabold tabular-nums">{left === 0 ? x.timeUp : `${mm}:${ss}`}</span>
      {left > 0 && (
        <button type="button" aria-label={running ? x.pause : x.play}
          onClick={() => (running ? setRunning(false) : start(left))}
          className="grid size-12 place-items-center rounded-full bg-surface text-ink shadow-card">
          {running ? <Pause className="size-6" aria-hidden /> : <Play className="size-6" aria-hidden />}
        </button>
      )}
      <button type="button" aria-label={x.reset} onClick={onStop}
        className="grid size-12 place-items-center rounded-full bg-surface text-ink shadow-card"><X className="size-6" aria-hidden /></button>
    </div>
  )
}

/**
 * Cook-along: the recipe one big step at a time. Each step is read aloud (it can be turned off), a step that says
 * "10 minutes" offers a one-tap timer that chimes and speaks, and the screen stays on until the cook is done.
 */
export function CookAlong({ recipe: r, lang, hue, onClose, onCooked }: {
  recipe: Recipe; lang: Lang; hue: string; onClose: () => void; onCooked: () => void
}) {
  const x = CT[lang]
  const total = r.steps.length
  const [step, setStep] = useState(0) // 0 = get the ingredients ready, 1..total = the steps, total + 1 = done
  const [voice, setVoice] = useState(() => speechSupported && localStorage.getItem(VOICE_KEY) !== 'off')
  const [have, setHave] = useState<string[]>([])
  const [timer, setTimer] = useState<{ minutes: number; id: number } | null>(null)
  useWakeLock()
  useEffect(() => {
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = before }
  }, [])

  const say = (i: number) => {
    if (i === 0) speak(`${r.name}. ${x.getReady}: ${r.ingredients.map((g) => `${g.amount} ${g.unit} ${g.name}`).join(', ')}`, lang)
    else if (i <= total) speak(`${x.stepOf(i, total)}. ${r.steps[i - 1]}`, lang)
    else speak(x.enjoy, lang)
  }
  useEffect(() => { if (voice) say(step); else stopSpeaking() }, [step, voice]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setStep((s) => Math.min(total + 1, s + 1))
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1))
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [onClose, total])

  const toggleVoice = () => { const v = !voice; setVoice(v); localStorage.setItem(VOICE_KEY, v ? 'on' : 'off') }
  const minutes = step >= 1 && step <= total ? minutesIn(r.steps[step - 1]) : null

  return (
    <motion.div role="dialog" aria-modal="true" aria-label={r.name} className="fixed inset-0 z-[60] flex flex-col bg-surface"
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}>
      {/* top bar: dish, voice switch, stop */}
      <div className="flex items-center gap-3 border-b border-line p-3 sm:p-4">
        <Photo kind="food" id={r.key} alt="" className="size-12 rounded-xl" fallback={<Orb emoji={r.emoji} hue={hue} size="sm" />} />
        <p className="min-w-0 flex-1 truncate text-lg font-extrabold sm:text-xl">{r.name}</p>
        {speechSupported && (
          <button type="button" onClick={toggleVoice} aria-pressed={voice}
            className={clsx('inline-flex min-h-12 items-center gap-2 rounded-2xl px-3 font-bold', voice ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-muted')}>
            {voice ? <Volume2 className="size-6" aria-hidden /> : <VolumeX className="size-6" aria-hidden />}
            <span className="hidden sm:inline">{voice ? x.voiceOn : x.voiceOff}</span>
          </button>
        )}
        <button type="button" onClick={onClose} aria-label={x.close} className="grid size-12 place-items-center rounded-full bg-surface-2"><X className="size-6" aria-hidden /></button>
      </div>

      {/* progress */}
      <div className="flex gap-1.5 px-3 pt-3 sm:px-6" aria-hidden>
        {Array.from({ length: total + 1 }, (_, i) => (
          <span key={i} className="h-2.5 flex-1 rounded-full transition-colors" style={{ background: i <= step ? hue : 'var(--line)' }} />
        ))}
      </div>

      {timer && (
        <div className="flex justify-center px-3 pt-3">
          <KitchenTimer key={timer.id} minutes={timer.minutes} lang={lang} onStop={() => setTimer(null)} />
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-10 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}
            className="mx-auto max-w-3xl">
            {step === 0 ? (
              <>
                <h2 className="text-2xl font-extrabold sm:text-3xl">{x.getReady}</h2>
                <p className="mt-1 text-lg text-muted">{x.tapReady}</p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {r.ingredients.map((g) => {
                    const on = have.includes(g.key)
                    return (
                      <li key={g.key}>
                        <button type="button" aria-pressed={on} onClick={() => setHave(on ? have.filter((k) => k !== g.key) : [...have, g.key])}
                          className={clsx('flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 p-3 text-left text-xl',
                            on ? 'border-ok bg-ok-soft' : g.allergen ? 'border-danger/50 bg-danger-soft' : 'border-line bg-surface-2/60')}>
                          <span className={clsx('grid size-9 shrink-0 place-items-center rounded-full border-2', on ? 'border-ok bg-ok text-white' : 'border-muted/50')}>
                            {on && <Check className="size-6" aria-hidden />}
                          </span>
                          <span className={clsx('text-3xl leading-none', on && 'opacity-50')} aria-hidden>{ingredientEmoji(g.key)}</span>
                          <span className={clsx('flex-1 font-semibold', on && 'text-muted line-through')}>{g.name}</span>
                          <b className="shrink-0 tabular-nums">{g.amount} {g.unit}</b>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : step <= total ? (
              <>
                <div className="flex items-center gap-4">
                  <span className="grid size-20 shrink-0 place-items-center rounded-3xl text-5xl shadow-card sm:size-24 sm:text-6xl" style={{ background: hue + '22' }} aria-hidden>{stepEmoji(r.steps[step - 1])}</span>
                  <p className="text-lg font-extrabold uppercase tracking-wide" style={{ color: hue }}>{x.stepOf(step, total)}</p>
                </div>
                <p className="mt-3 text-[1.75rem] font-semibold leading-snug sm:text-4xl sm:leading-tight">{r.steps[step - 1]}</p>
                {minutes && !timer && (
                  <button type="button" onClick={() => setTimer({ minutes, id: Date.now() })}
                    className="mt-5 inline-flex min-h-14 items-center gap-2 rounded-2xl border-2 bg-surface px-5 text-lg font-extrabold"
                    style={{ borderColor: hue, color: hue }}>
                    <Timer className="size-6" aria-hidden /> {x.timer(minutes)}
                  </button>
                )}
                {speechSupported && (
                  <button type="button" onClick={() => say(step)} className="mt-5 flex min-h-12 items-center gap-2 rounded-2xl bg-accent-soft px-4 text-lg font-bold text-accent">
                    <Volume2 className="size-6" aria-hidden /> {x.again}
                  </button>
                )}
              </>
            ) : (
              <div className="grid place-items-center gap-4 pt-6 text-center">
                <Photo kind="food" id={r.key} alt="" className="h-48 w-full max-w-sm rounded-3xl" fallback={<Orb emoji={r.emoji} hue={hue} size="lg" />} />
                <h2 className="text-3xl font-extrabold">{x.enjoy}</h2>
                <button type="button" onClick={onCooked}
                  className="inline-flex min-h-16 items-center gap-3 rounded-2xl bg-brand px-8 text-xl font-extrabold text-white shadow-lift">
                  <ChefHat className="size-7" aria-hidden /> {x.cooked}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* big back / next buttons, easy to hit with a knuckle */}
      {step > total ? (
        <div className="border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <button type="button" onClick={() => setStep(total)}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-surface-2 px-6 text-xl font-bold">
            <ArrowLeft className="size-7" aria-hidden /> {x.back}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_2fr] gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}
            className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl bg-surface-2 text-xl font-bold disabled:opacity-40">
            <ArrowLeft className="size-7" aria-hidden /> {x.back}
          </button>
          <button type="button" onClick={() => setStep(step + 1)}
            className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl text-xl font-extrabold text-white shadow-lift"
            style={{ background: hue }}>
            {step === total ? x.done : x.next} {step === total ? <Check className="size-7" aria-hidden /> : <ArrowRight className="size-7" aria-hidden />}
          </button>
        </div>
      )}
    </motion.div>
  )
}
