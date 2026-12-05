import { motion } from 'framer-motion'
import clsx from 'clsx'
import type { Lang, MealFood, MealMeasureKey, MealMeasureView } from '../lib/api'

const HT: Record<Lang, {
  title: string; plate: string; note: string; ofDay: string; tsp: string; fried: string
  label: Record<MealMeasureKey, string>; level: Record<MealMeasureView['level'], string>
  flag: { fried: string; salty: string; sugary: string; wholeGrain: string }
}> = {
  en: {
    title: 'Health detail', plate: 'On your plate', note: 'Estimated for usual portions.', ofDay: 'of a day', tsp: 'tsp', fried: 'fried',
    label: { ENERGY: 'Energy', SALT: 'Salt', SUGAR: 'Sugar', PROTEIN: 'Protein', FIBRE: 'Fibre', OIL: 'Oil' },
    level: { GOOD: 'Good', OK: 'OK', HIGH: 'Too much', LOW: 'Too little' },
    flag: { fried: 'Fried', salty: 'Salty', sugary: 'Sweet', wholeGrain: 'Whole grain' },
  },
  ms: {
    title: 'Butiran kesihatan', plate: 'Dalam pinggan', note: 'Anggaran untuk hidangan biasa.', ofDay: 'sehari', tsp: 'sudu teh', fried: 'goreng',
    label: { ENERGY: 'Tenaga', SALT: 'Garam', SUGAR: 'Gula', PROTEIN: 'Protein', FIBRE: 'Serat', OIL: 'Minyak' },
    level: { GOOD: 'Baik', OK: 'Sederhana', HIGH: 'Terlalu banyak', LOW: 'Terlalu sikit' },
    flag: { fried: 'Goreng', salty: 'Masin', sugary: 'Manis', wholeGrain: 'Bijirin penuh' },
  },
  zh: {
    title: '健康详情', plate: '你的餐食', note: '按一般份量估算。', ofDay: '每日', tsp: '茶匙', fried: '油炸',
    label: { ENERGY: '热量', SALT: '盐', SUGAR: '糖', PROTEIN: '蛋白质', FIBRE: '纤维', OIL: '油' },
    level: { GOOD: '很好', OK: '还好', HIGH: '太多', LOW: '太少' },
    flag: { fried: '油炸', salty: '咸', sugary: '甜', wholeGrain: '全谷' },
  },
  ta: {
    title: 'உடல்நல விவரம்', plate: 'உங்கள் தட்டில்', note: 'வழக்கமான அளவுக்கான மதிப்பீடு.', ofDay: 'நாளில்', tsp: 'தேக்கரண்டி', fried: 'வறுத்தது',
    label: { ENERGY: 'ஆற்றல்', SALT: 'உப்பு', SUGAR: 'சர்க்கரை', PROTEIN: 'புரதம்', FIBRE: 'நார்ச்சத்து', OIL: 'எண்ணெய்' },
    level: { GOOD: 'நன்று', OK: 'பரவாயில்லை', HIGH: 'அதிகம்', LOW: 'குறைவு' },
    flag: { fried: 'வறுத்தது', salty: 'உப்பு', sugary: 'இனிப்பு', wholeGrain: 'முழு தானியம்' },
  },
}

const LEVEL_COLOUR: Record<MealMeasureView['level'], string> = { GOOD: '#16a34a', OK: '#d97706', HIGH: '#dc2626', LOW: '#0284c7' }
const LEVEL_ICON: Record<MealMeasureView['level'], string> = { GOOD: '✓', OK: '•', HIGH: '▲', LOW: '▼' }

/** The meal's six health numbers as picture tiles, each with a coloured bar and one word. */
export function MealHealth({ health, lang }: { health: MealMeasureView[]; lang: Lang }) {
  const x = HT[lang]
  return (
    <section className="space-y-2">
      <h3 className="text-lg font-extrabold">❤️ {x.title}</h3>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {health.map((m, i) => {
          const c = LEVEL_COLOUR[m.level]
          return (
            <motion.li key={m.key} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 * i }}
              className="flex flex-col gap-1.5 rounded-2xl border-2 p-3" style={{ borderColor: c + '55', background: c + '12' }}>
              <div className="flex items-center gap-2">
                <span className="text-3xl leading-none" aria-hidden>{m.picture}</span>
                <span className="min-w-0 text-base font-bold leading-tight">{x.label[m.key]}</span>
              </div>
              <Value m={m} lang={lang} />
              <div className="h-3 overflow-hidden rounded-full bg-line" aria-hidden>
                <motion.div className="h-full rounded-full" style={{ background: c }}
                  initial={{ width: 0 }} animate={{ width: `${Math.max(4, m.bar)}%` }} transition={{ duration: 0.8, delay: 0.1 + 0.05 * i }} />
              </div>
              <span className="text-base font-extrabold leading-tight" style={{ color: c }}>
                <span aria-hidden>{LEVEL_ICON[m.level]} </span>{x.level[m.level]}
              </span>
            </motion.li>
          )
        })}
      </ul>
      <p className="text-sm text-muted">{x.note}</p>
    </section>
  )
}

function Value({ m, lang }: { m: MealMeasureView; lang: Lang }) {
  const x = HT[lang]
  const big = 'text-2xl font-extrabold tabular-nums leading-none'
  if (m.key === 'SALT') {
    return (
      <p><span className={big}>{m.value}%</span> <span className="text-sm font-semibold text-muted">{x.ofDay}</span>
        {m.detail && <span className="block text-sm text-muted">{m.detail}</span>}</p>
    )
  }
  if (m.key === 'SUGAR') {
    return (
      <div>
        <p><span className={big}>{m.value}</span> <span className="text-sm font-semibold text-muted">{x.tsp}</span></p>
        {/* one little sugar cube per teaspoon */}
        {m.value > 0 && (
          <div className="mt-1 flex flex-wrap gap-0.5" aria-hidden>
            {Array.from({ length: Math.min(m.value, 12) }, (_, i) => <span key={i} className="size-3 rounded-[3px] border border-line bg-white" />)}
          </div>
        )}
      </div>
    )
  }
  if (m.key === 'OIL') {
    return (
      <p className="flex items-center gap-1">
        <span className={big}>{m.value}</span> <span className="text-sm font-semibold text-muted">{x.fried}</span>
        <span className="ml-1 text-lg leading-none" aria-hidden>{'💧'.repeat(Math.min(m.value, 4))}</span>
      </p>
    )
  }
  return <p><span className={big}>{m.value}</span> <span className="text-sm font-semibold text-muted">{m.unit}</span></p>
}

/** Each food on the plate: its picture, energy, and small picture flags for fried, salty, sweet and whole grain. */
export function MealFoodList({ foods, lang }: { foods: MealFood[]; lang: Lang }) {
  const x = HT[lang]
  const flags = (f: MealFood) => [
    f.fried && ['💧', x.flag.fried, '#dc2626'], f.salty && ['🧂', x.flag.salty, '#d97706'],
    f.sugary && ['🍬', x.flag.sugary, '#db2777'], f.wholeGrain && ['🌾', x.flag.wholeGrain, '#16a34a'],
  ].filter(Boolean) as [string, string, string][]
  return (
    <section className="space-y-2">
      <h3 className="text-lg font-extrabold">🍽️ {x.plate}</h3>
      <ul className="space-y-2">
        {foods.map((f) => (
          <li key={f.key} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-2.5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-surface-2 text-3xl" aria-hidden>{f.picture}</span>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold leading-tight">{f.name}</p>
              {flags(f).length > 0 && (
                <p className="mt-1 flex flex-wrap gap-1">
                  {flags(f).map(([icon, word, c]) => (
                    <span key={word} className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-bold')} style={{ color: c, background: c + '1a' }}>
                      <span aria-hidden>{icon}</span> {word}
                    </span>
                  ))}
                </p>
              )}
            </div>
            <span className="shrink-0 text-right">
              <span className="block text-lg font-extrabold tabular-nums">{f.kcal}</span>
              <span className="block text-xs font-semibold text-muted">kcal</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
