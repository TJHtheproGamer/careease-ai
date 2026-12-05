import clsx from 'clsx'
import { Flame, Info, Pill, Utensils, Wheat } from 'lucide-react'
import type { Lang, Recipe } from '../lib/api'

const HT: Record<Lang, {
  title: string; perServing: string; energy: string; carbs: string; portions: (n: string) => string; salt: string
  ofDay: (n: number) => string; level: Record<'LOW' | 'MEDIUM' | 'HIGH', string>; protein: string; fibre: string
  plate: string; plateGuide: string; grain: string; proteinPart: string; veg: string; yourDish: string; guide: string
  meds: string; source: string; more: string
}> = {
  en: {
    more: 'More health details', title: 'Health check', perServing: 'One serving', energy: 'Energy', carbs: 'Carbs', portions: (n) => `${n} carb portions`,
    salt: 'Salt', ofDay: (n) => `${n}% of the day's limit`, level: { LOW: 'Low salt', MEDIUM: 'Some salt', HIGH: 'Salty' },
    protein: 'Protein', fibre: 'Fibre', plate: 'Malaysian Healthy Plate', plateGuide: '"Suku-Suku Separuh": ¼ grains, ¼ protein, ½ vegetables and fruit',
    grain: 'Rice and grains', proteinPart: 'Fish, meat, eggs, tofu, beans', veg: 'Vegetables and fruit', yourDish: 'This dish', guide: 'Guide',
    meds: 'With your medicines',
    source: 'Estimated from food composition tables (USDA, Malaysian Food Composition Database). General information, not a diet made for you.',
  },
  ms: {
    more: 'Butiran kesihatan lanjut', title: 'Semakan kesihatan', perServing: 'Satu hidangan', energy: 'Tenaga', carbs: 'Karbohidrat', portions: (n) => `${n} tukaran karbohidrat`,
    salt: 'Garam', ofDay: (n) => `${n}% had sehari`, level: { LOW: 'Rendah garam', MEDIUM: 'Sederhana garam', HIGH: 'Masin' },
    protein: 'Protein', fibre: 'Serat', plate: 'Pinggan Sihat Malaysia', plateGuide: '"Suku-Suku Separuh": ¼ bijirin, ¼ protein, ½ sayur dan buah',
    grain: 'Nasi dan bijirin', proteinPart: 'Ikan, daging, telur, tauhu, kekacang', veg: 'Sayur dan buah', yourDish: 'Hidangan ini', guide: 'Panduan',
    meds: 'Dengan ubat anda',
    source: 'Anggaran daripada jadual komposisi makanan (USDA, Pangkalan Data Komposisi Makanan Malaysia). Maklumat umum, bukan diet khas untuk anda.',
  },
  zh: {
    more: '更多健康资料', title: '健康检查', perServing: '每份', energy: '热量', carbs: '碳水化合物', portions: (n) => `${n} 份碳水`,
    salt: '盐', ofDay: (n) => `占每日上限的 ${n}%`, level: { LOW: '少盐', MEDIUM: '盐适中', HIGH: '偏咸' },
    protein: '蛋白质', fibre: '纤维', plate: '马来西亚健康餐盘', plateGuide: '“四分之一、四分之一、一半”：¼ 谷物，¼ 蛋白质，½ 蔬果',
    grain: '米饭和谷物', proteinPart: '鱼、肉、蛋、豆腐、豆类', veg: '蔬菜和水果', yourDish: '这道菜', guide: '建议',
    meds: '和您的药物',
    source: '根据食物成分表估算（USDA、马来西亚食物成分数据库）。一般资讯，不是为您定制的饮食。',
  },
  ta: {
    more: 'மேலும் உடல்நல விவரங்கள்', title: 'உடல்நலச் சோதனை', perServing: 'ஒரு பரிமாறல்', energy: 'ஆற்றல்', carbs: 'கார்போஹைட்ரேட்', portions: (n) => `${n} கார்ப் பங்குகள்`,
    salt: 'உப்பு', ofDay: (n) => `நாள் வரம்பில் ${n}%`, level: { LOW: 'உப்பு குறைவு', MEDIUM: 'சிறிது உப்பு', HIGH: 'உப்பு அதிகம்' },
    protein: 'புரதம்', fibre: 'நார்ச்சத்து', plate: 'மலேசிய ஆரோக்கியத் தட்டு', plateGuide: '"சுகு-சுகு செபாருஹ்": ¼ தானியம், ¼ புரதம், ½ காய்கறி, பழம்',
    grain: 'சாதம், தானியம்', proteinPart: 'மீன், இறைச்சி, முட்டை, டோஃபு, பருப்பு', veg: 'காய்கறி, பழம்', yourDish: 'இந்த உணவு', guide: 'வழிகாட்டி',
    meds: 'உங்கள் மருந்துகளுடன்',
    source: 'உணவுக் கலவை அட்டவணைகளிலிருந்து மதிப்பிடப்பட்டது (USDA, மலேசிய உணவுக் கலவைத் தரவுத்தளம்). பொதுத் தகவல், உங்களுக்கான உணவுமுறை அல்ல.',
  },
}

const PART = { grain: '#f59e0b', protein: '#ef4444', veg: '#22c55e' }

/** A plate seen from above: three slices for grains, protein and vegetables. */
function PlatePie({ grain, protein, veg, size }: { grain: number; protein: number; veg: number; size: number }) {
  const r = 40
  const parts: [number, string][] = [[veg, PART.veg], [grain, PART.grain], [protein, PART.protein]]
  let start = -90
  const slices = parts.filter(([p]) => p > 0).map(([p, color]) => {
    const sweep = (p / 100) * 360
    const a0 = (start * Math.PI) / 180, a1 = ((start + sweep) * Math.PI) / 180
    start += sweep
    if (p >= 99.5) return <circle key={color} cx="50" cy="50" r={r} fill={color} />
    const large = sweep > 180 ? 1 : 0
    return <path key={color} fill={color}
      d={`M50 50 L${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)} Z`} />
  })
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="shrink-0" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
      {slices}
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface)" strokeWidth="1.5" />
    </svg>
  )
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

/**
 * A recipe's health check, all worked out in Java: nutrition per serving (carb portions and salt against the day's
 * limit), the Malaysian Healthy Plate for meals, and notes for the person's own medicines.
 */
export function RecipeHealth({ recipe: r, lang }: { recipe: Recipe; lang: Lang }) {
  const x = HT[lang]
  const n = r.nutrition
  const saltColor = n.saltLevel === 'LOW' ? 'var(--ok)' : n.saltLevel === 'MEDIUM' ? '#f59e0b' : 'var(--danger)'
  const tile = 'rounded-2xl bg-surface-2/70 p-3 text-center'
  return (
    <section className="mt-5" aria-labelledby={`health-${r.key}`}>
      <h3 id={`health-${r.key}`} className="mb-2 flex flex-wrap items-center gap-2 text-xl font-extrabold">
        <span aria-hidden>❤️</span> {x.title} <span className="text-sm font-semibold text-muted">· {x.perServing}</span>
      </h3>

      {r.medicineNotes.map((m) => (
        <p key={m} className="mb-2 flex gap-2.5 rounded-2xl border border-amber-400/50 bg-amber-50 p-3 text-[1.05rem] leading-snug text-amber-950 dark:bg-amber-400/10 dark:text-amber-100">
          <Pill className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden /> {m}
        </p>
      ))}

      {/* the three things that matter most, big and plain */}
      <div className="grid grid-cols-3 gap-2">
        <div className={tile}>
          <p className="text-3xl leading-none" aria-hidden>🔥</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{n.kcal}</p>
          <p className="text-sm font-semibold text-muted">kcal</p>
        </div>
        <div className={tile}>
          <p className="text-3xl leading-none" aria-hidden>🍚</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{fmt(n.carbPortions)}</p>
          <p className="text-sm font-semibold leading-tight text-muted">{x.portions('').trim()}</p>
        </div>
        <div className={tile}>
          <p className="text-3xl leading-none" aria-hidden>🧂</p>
          <p className="mx-auto mt-2 size-4 rounded-full" style={{ background: saltColor }} aria-hidden />
          <p className="mt-1 text-base font-extrabold leading-tight" style={{ color: saltColor }}>{x.level[n.saltLevel]}</p>
        </div>
      </div>

      {r.plate && (
        <p className={clsx('mt-2 flex items-center gap-3 rounded-2xl p-2.5 font-semibold', r.plate.tip === 'BALANCED' ? 'bg-ok-soft text-ok' : 'bg-brand-soft text-brand')}>
          <PlatePie grain={r.plate.grain} protein={r.plate.protein} veg={r.plate.vegFruit} size={56} />
          <span className="text-lg leading-snug">{r.plate.tipText}</span>
        </p>
      )}

      <details className="mt-2 rounded-2xl border border-line">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-3 font-bold text-muted hover:text-ink">
          <Info className="size-5" aria-hidden /> {x.more}
        </summary>
        <div className="space-y-3 px-3 pb-3">
          <div>
            <p className="text-sm font-semibold text-muted">{x.salt}: {n.sodiumMg} mg sodium · {x.ofDay(n.saltPercentOfDay)}</p>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-line" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, n.saltPercentOfDay)} aria-label={x.salt}>
              <div className="h-full rounded-full" style={{ width: `${Math.max(3, Math.min(100, n.saltPercentOfDay))}%`, background: saltColor }} />
            </div>
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span><Wheat className="mr-1 inline size-4 text-muted" aria-hidden />{x.carbs} <b>{Math.round(n.carbs)} g</b></span>
            <span><Flame className="mr-1 inline size-4 text-muted" aria-hidden />{x.protein} <b>{Math.round(n.protein)} g</b></span>
            <span>{x.fibre} <b>{Math.round(n.fibre)} g</b></span>
          </p>
          {r.plate && (
            <div>
              <p className="flex items-center gap-2 font-bold"><Utensils className="size-5 text-brand" aria-hidden /> {x.plate}</p>
              <p className="text-sm text-muted">{x.plateGuide}</p>
              <ul className="mt-2 space-y-1 text-sm">
                {([[x.veg, r.plate.vegFruit, PART.veg, 50], [x.grain, r.plate.grain, PART.grain, 25], [x.proteinPart, r.plate.protein, PART.protein, 25]] as const).map(([label, v, c, goal]) => (
                  <li key={label} className="flex items-center gap-2">
                    <span className="size-3.5 shrink-0 rounded-full" style={{ background: c }} aria-hidden />
                    <span className="flex-1">{label}</span>
                    <b className="tabular-nums">{v}%</b><span className="w-14 text-right text-muted tabular-nums">{x.guide} {goal}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-sm leading-snug text-muted">{x.source}</p>
        </div>
      </details>
    </section>
  )
}
