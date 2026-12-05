import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Camera, Check, Loader2, RotateCcw, Sparkles, Star, Volume2, X } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { api, ApiError, type Lang, type MealFood, type MealHome, type MealPart, type MealResult } from '../lib/api'
import { LOCALE } from '../i18n/care'
import { shrinkImage } from '../lib/image'
import { ErrorNote, Skeleton } from './ui'
import { MealFoodList, MealHealth } from './MealHealth'

const COLOUR = '#d97706'
const GREEN = '#16a34a'
const GOLD = '#f59e0b'
const RED = '#e11d48'

const PARTS: { part: MealPart; icon: string }[] = [
  { part: 'GRAIN', icon: '🍚' }, { part: 'PROTEIN', icon: '🍗' }, { part: 'VEG', icon: '🥦' },
  { part: 'FRUIT', icon: '🍎' }, { part: 'DRINK', icon: '🥤' }, { part: 'EXTRA', icon: '🍰' },
]

const MT: Record<Lang, {
  photo: string; orTap: string; aiGuess: string; aiOff: string; noFood: string; check: string; again: string
  yours: string; best: string; vegFruit: string; rice: string; protein: string; good: string; next: string; history: string
  remove: string; parts: Record<MealPart, string>; verdict: string[]
}> = {
  en: {
    photo: 'Take a photo of your meal', orTap: 'Or tap your food', aiGuess: 'AI guess. Tap to fix.',
    aiOff: 'Photo check is off. Tap your food below.', noFood: 'No food seen. Tap your food below.',
    check: 'Check my meal', again: 'Check another meal', yours: 'Your plate', best: 'Best plate',
    vegFruit: 'Veg & fruit', rice: 'Rice', protein: 'Fish, meat, egg', good: 'Well done', next: 'Next time',
    history: 'My meals', remove: 'Remove',
    parts: { GRAIN: 'Rice & bread', PROTEIN: 'Fish, meat, egg', VEG: 'Vegetables', FRUIT: 'Fruit', DRINK: 'Drinks', EXTRA: 'Others' },
    verdict: ['', 'Let’s improve', 'Can be better', 'Good', 'Very good', 'Excellent!'],
  },
  ms: {
    photo: 'Ambil gambar makanan anda', orTap: 'Atau tekan makanan anda', aiGuess: 'Tekaan AI. Tekan untuk ubah.',
    aiOff: 'Semakan gambar tutup. Tekan makanan di bawah.', noFood: 'Tiada makanan dilihat. Tekan makanan di bawah.',
    check: 'Semak makanan saya', again: 'Semak makanan lain', yours: 'Pinggan anda', best: 'Pinggan terbaik',
    vegFruit: 'Sayur & buah', rice: 'Nasi', protein: 'Ikan, daging, telur', good: 'Syabas', next: 'Lain kali',
    history: 'Makanan saya', remove: 'Buang',
    parts: { GRAIN: 'Nasi & roti', PROTEIN: 'Ikan, daging, telur', VEG: 'Sayur', FRUIT: 'Buah', DRINK: 'Minuman', EXTRA: 'Lain-lain' },
    verdict: ['', 'Jom perbaiki', 'Boleh lebih baik', 'Baik', 'Sangat baik', 'Cemerlang!'],
  },
  zh: {
    photo: '拍一张餐食照片', orTap: '或点选你的食物', aiGuess: 'AI 猜测，点一下可修改',
    aiOff: '照片检查未开启，请在下面点选食物。', noFood: '没看到食物，请在下面点选。',
    check: '检查我的餐食', again: '再检查一餐', yours: '你的餐盘', best: '最佳餐盘',
    vegFruit: '蔬菜水果', rice: '饭', protein: '鱼肉蛋', good: '做得好', next: '下次试试',
    history: '我的餐食', remove: '删除',
    parts: { GRAIN: '饭和面包', PROTEIN: '鱼肉蛋', VEG: '蔬菜', FRUIT: '水果', DRINK: '饮料', EXTRA: '其他' },
    verdict: ['', '一起改进', '可以更好', '不错', '很好', '太棒了！'],
  },
  ta: {
    photo: 'உணவைப் படம் எடுங்கள்', orTap: 'அல்லது உணவைத் தொடுங்கள்', aiGuess: 'AI ஊகம். மாற்றத் தொடுங்கள்.',
    aiOff: 'படச் சோதனை இல்லை. கீழே உணவைத் தொடுங்கள்.', noFood: 'உணவு தெரியவில்லை. கீழே தொடுங்கள்.',
    check: 'என் உணவைச் சோதி', again: 'வேறு உணவைச் சோதி', yours: 'உங்கள் தட்டு', best: 'சிறந்த தட்டு',
    vegFruit: 'காய், பழம்', rice: 'சோறு', protein: 'மீன், இறைச்சி, முட்டை', good: 'நன்று', next: 'அடுத்த முறை',
    history: 'என் உணவுகள்', remove: 'நீக்கு',
    parts: { GRAIN: 'சோறு, ரொட்டி', PROTEIN: 'மீன், இறைச்சி, முட்டை', VEG: 'காய்கறி', FRUIT: 'பழம்', DRINK: 'பானம்', EXTRA: 'மற்றவை' },
    verdict: ['', 'மேம்படுத்துவோம்', 'இன்னும் நன்றாக்கலாம்', 'நன்று', 'மிக நன்று', 'அருமை!'],
  },
}

/**
 * Healthy Kitchen "Check my meal": take a photo (the AI only names the foods it sees) or tap the foods, then Java
 * gives stars, a plate picture next to the best plate, what went well and up to three tips for next time.
 */
export function MealCheck({ lang }: { lang: Lang }) {
  const { speak } = usePreferences()
  const x = MT[lang]
  const [home, setHome] = useState<MealHome | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [photo, setPhoto] = useState<string | null>(null)
  const [busy, setBusy] = useState<'photo' | 'check' | null>(null)
  const [aiNote, setAiNote] = useState<string | null>(null)
  const [fromAi, setFromAi] = useState(false)
  const [result, setResult] = useState<MealResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : String(e))
  useEffect(() => { api.mealFoods(lang).then(setHome).catch(fail) }, [lang])

  const toggle = (k: string) => setPicked((p) => (p.includes(k) ? p.filter((q) => q !== k) : [...p, k]))

  const onPhoto = async (file: File | undefined) => {
    if (!file) return
    setError(null); setAiNote(null); setBusy('photo')
    try {
      const img = await shrinkImage(file, 1024)
      setPhoto(img)
      const seen = await api.mealPhoto(img)
      setPicked(seen.foods)
      setFromAi(true)
    } catch (e) {
      // no AI key, or nothing found: the person taps their foods instead
      setFromAi(false)
      setAiNote(e instanceof ApiError && e.status === 422 ? x.noFood : x.aiOff)
    } finally {
      setBusy(null)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const check = async () => {
    setBusy('check'); setError(null)
    try {
      const r = await api.checkMeal(picked, lang)
      setResult(r)
      api.mealFoods(lang).then(setHome).catch(() => {})
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) { fail(e) } finally { setBusy(null) }
  }

  const reset = () => { setResult(null); setPicked([]); setPhoto(null); setFromAi(false); setAiNote(null) }

  if (!home) return error ? <ErrorNote message={error} /> : <Skeleton className="h-64" />

  if (result) {
    const spoken = [x.verdict[result.stars], ...result.good.map((g) => g.text), x.next, ...result.tips.map((t) => t.text)].join('. ')
    return (
      <div className="space-y-4">
        {/* stars */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-2 rounded-3xl border-2 p-5 text-center"
          style={{ background: COLOUR + '14', borderColor: COLOUR + '40' }}>
          <div className="flex gap-1" aria-label={`${result.stars} / 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.span key={n} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.1 * n, type: 'spring' }}>
                <Star className={clsx('size-10 sm:size-12', n <= result.stars ? 'fill-amber-400 text-amber-400' : 'text-line')} strokeWidth={1.5} aria-hidden />
              </motion.span>
            ))}
          </div>
          <p className="text-2xl font-extrabold">{x.verdict[result.stars]}</p>
          <div className="flex flex-wrap justify-center gap-1 text-3xl" aria-hidden>{result.foods.map((f) => <span key={f.key}>{f.picture}</span>)}</div>
          <button type="button" onClick={() => speak(spoken)} aria-label="Read aloud"
            className="mt-1 grid size-12 place-items-center rounded-full bg-accent-soft text-accent hover:brightness-95">
            <Volume2 className="size-5" aria-hidden />
          </button>
        </motion.div>

        <MealHealth health={result.health} lang={lang} />

        {/* your plate next to the best plate */}
        <div className="grid grid-cols-2 gap-3">
          <Plate title={x.yours} grain={result.plate.grain} protein={result.plate.protein} vegFruit={result.plate.vegFruit} x={x} />
          <Plate title={x.best} grain={25} protein={25} vegFruit={50} x={x} best />
        </div>
        <ul className="flex flex-wrap justify-center gap-2">
          {([['🥦', x.vegFruit, GREEN], ['🍚', x.rice, GOLD], ['🍗', x.protein, RED]] as const).map(([icon, name, c]) => (
            <li key={name} className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-base font-bold">
              <span className="size-3.5 rounded-full" style={{ background: c }} aria-hidden /> <span aria-hidden>{icon}</span> {name}
            </li>
          ))}
        </ul>

        <MealFoodList foods={result.foods} lang={lang} />

        {result.good.length > 0 && (
          <NoteList title={`✅ ${x.good}`} notes={result.good} tone="good" />
        )}
        {result.tips.length > 0 && (
          <NoteList title={`💡 ${x.next}`} notes={result.tips} tone="tip" />
        )}

        <button type="button" onClick={reset}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl text-lg font-bold text-white shadow-card hover:brightness-95"
          style={{ background: COLOUR }}>
          <RotateCcw className="size-5" aria-hidden /> {x.again}
        </button>
        <History home={home} lang={lang} x={x} onRemove={async (id) => { try { setHome(await api.deleteMealCheck(id, lang)) } catch (e) { fail(e) } }} />
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-48">
      {error && <ErrorNote message={error} />}

      {/* the big camera button */}
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
      <button type="button" onClick={() => fileRef.current?.click()} disabled={busy !== null}
        className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed p-4 text-left transition hover:brightness-95 disabled:opacity-70"
        style={{ background: COLOUR + '1a', borderColor: COLOUR + '66' }}>
        {photo ? (
          <img src={photo} alt="" className="size-24 shrink-0 rounded-2xl object-cover shadow-card" />
        ) : (
          <span className="grid size-24 shrink-0 place-items-center rounded-2xl text-white shadow-card" style={{ background: COLOUR }}>
            {busy === 'photo' ? <Loader2 className="size-10 animate-spin" aria-hidden /> : <Camera className="size-10" aria-hidden />}
          </span>
        )}
        <span className="min-w-0 flex-1 text-xl font-extrabold leading-snug">
          {busy === 'photo' ? <Loader2 className="size-8 animate-spin" style={{ color: COLOUR }} aria-hidden /> : <>🍽️ {x.photo}</>}
        </span>
      </button>

      {fromAi && picked.length > 0 && (
        <p className="flex items-center gap-2 rounded-2xl bg-accent-soft p-3 font-bold text-accent">
          <Sparkles className="size-5 shrink-0" aria-hidden /> {x.aiGuess}
        </p>
      )}
      {aiNote && <p className="rounded-2xl bg-surface-2 p-3 font-semibold">{aiNote}</p>}

      <h2 className="pt-1 text-lg font-extrabold">👇 {x.orTap}</h2>
      {PARTS.map(({ part, icon }) => (
        <section key={part} className="space-y-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-muted"><span className="text-xl" aria-hidden>{icon}</span> {x.parts[part]}</h3>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {home.catalog.filter((f) => f.part === part).map((f) => (
              <FoodTile key={f.key} food={f} on={picked.includes(f.key)} onClick={() => toggle(f.key)} />
            ))}
          </div>
        </section>
      ))}

      <History home={home} lang={lang} x={x} onRemove={async (id) => { try { setHome(await api.deleteMealCheck(id, lang)) } catch (e) { fail(e) } }} />

      {/* the check button stays in reach while picking */}
      <AnimatePresence>
        {picked.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-0 bottom-44 z-40 mx-auto w-[min(32rem,calc(100%-2rem))] lg:bottom-8">
            <button type="button" onClick={check} disabled={busy !== null}
              className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-4 text-lg font-extrabold text-white shadow-lg hover:brightness-95 disabled:opacity-70"
              style={{ background: COLOUR }}>
              {busy === 'check' ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <Check className="size-6" strokeWidth={3} aria-hidden />}
              <span>{x.check}</span>
              <span className="rounded-full bg-white/25 px-2.5 py-0.5 text-base tabular-nums">{picked.length}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FoodTile({ food, on, onClick }: { food: MealFood; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={clsx('relative flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-center transition',
        on ? 'shadow-card' : 'border-line bg-surface hover:bg-surface-2')}
      style={on ? { background: COLOUR + '1f', borderColor: COLOUR } : undefined}>
      {on && (
        <span className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full text-white" style={{ background: COLOUR }}>
          <Check className="size-4" strokeWidth={3} aria-hidden />
        </span>
      )}
      <span className="text-4xl leading-none" aria-hidden>{food.picture}</span>
      <span className="text-sm font-bold leading-tight [overflow-wrap:anywhere]">{food.name}</span>
    </button>
  )
}

function Plate({ title, grain, protein, vegFruit, x, best }: {
  title: string; grain: number; protein: number; vegFruit: number; x: (typeof MT)[Lang]; best?: boolean
}) {
  const empty = grain + protein + vegFruit === 0
  const a = vegFruit, b = vegFruit + grain
  const bg = empty ? 'var(--surface-2)' : `conic-gradient(${GREEN} 0 ${a}%, ${GOLD} ${a}% ${b}%, ${RED} ${b}% 100%)`
  const rows: [string, string, number, string][] = [['🥦', x.vegFruit, vegFruit, GREEN], ['🍚', x.rice, grain, GOLD], ['🍗', x.protein, protein, RED]]
  return (
    <div className={clsx('flex flex-col items-center gap-3 rounded-3xl border-2 p-3', best ? 'border-ok/40 bg-ok-soft' : 'border-line bg-surface')}>
      <p className="text-center text-base font-extrabold leading-tight">{best ? '⭐ ' : '🍽️ '}{title}</p>
      <div className="grid size-28 place-items-center rounded-full border-[6px] border-white shadow-card sm:size-36" style={{ background: bg }}>
        <span className="size-8 rounded-full bg-white/30" aria-hidden />
      </div>
      <ul className="w-full space-y-1">
        {rows.map(([icon, name, n, c]) => (
          <li key={name} className="flex items-center justify-center gap-2" aria-label={`${name} ${n}%`}>
            <span className="size-3.5 shrink-0 rounded-full" style={{ background: c }} aria-hidden />
            <span className="text-xl leading-none" aria-hidden>{icon}</span>
            <span className="w-14 text-right text-lg font-extrabold tabular-nums">{n}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function NoteList({ title, notes, tone }: { title: string; notes: { key: string; picture: string; text: string }[]; tone: 'good' | 'tip' }) {
  return (
    <section className="space-y-2">
      <h3 className="text-lg font-extrabold">{title}</h3>
      <ul className="space-y-2">
        {notes.map((n, i) => (
          <motion.li key={n.key} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 * i }}
            className={clsx('flex items-center gap-3 rounded-2xl border-2 p-3', tone === 'good' ? 'border-ok/30 bg-ok-soft' : 'border-warn/40 bg-warn-soft')}>
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface text-3xl shadow-sm" aria-hidden>{n.picture}</span>
            <span className="text-lg font-bold leading-snug">{n.text}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

function History({ home, lang, x, onRemove }: { home: MealHome; lang: Lang; x: (typeof MT)[Lang]; onRemove: (id: number) => void }) {
  if (home.history.length === 0) return null
  return (
    <section className="space-y-2 pt-2">
      <h3 className="text-lg font-extrabold">📅 {x.history}</h3>
      <ul className="space-y-2">
        {home.history.map((m) => (
          <li key={m.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
            <div className="min-w-0 flex-1">
              <p className="text-2xl leading-tight [overflow-wrap:anywhere]" aria-hidden>{m.pictures.join(' ')}</p>
              <p className="text-sm font-semibold text-muted">
                {new Date(m.time).toLocaleString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-0.5 text-lg font-extrabold" aria-label={`${m.stars} / 5`}>
              {m.stars} <Star className="size-5 fill-amber-400 text-amber-400" aria-hidden />
            </span>
            <button type="button" onClick={() => onRemove(m.id)} aria-label={x.remove} title={x.remove}
              className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-danger">
              <X className="size-5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
