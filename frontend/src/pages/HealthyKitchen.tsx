import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import {
  AlertTriangle, CalendarDays, Check, ChefHat, Clock, CookingPot, HeartPulse, Minus, Pill, Plus, Share2, ShoppingBasket, Sparkles,
  Trash2, Users, Volume2, Wand2, X,
} from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import {
  api, ApiError, type Kitchen, type Lang, type MealPlanView, type MealSlotKey, type Recipe, type ShoppingListView,
} from '../lib/api'
import { LOCALE } from '../i18n/care'
import { speak } from '../lib/speech'
import { Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'
import { Orb } from '../components/Orb'
import { Photo, PhotoCredits } from '../components/Photo'
import { photoSlug } from '../lib/photos'
import { CookAlong } from '../components/CookAlong'
import { RecipeHealth } from '../components/RecipeHealth'

type Tab = 'recipes' | 'week' | 'shop'

const HUE: Record<MealSlotKey, string> = { BREAKFAST: '#f59e0b', LUNCH: '#10b981', DINNER: '#6366f1', SNACK: '#ec4899' }
const SALT = { LOW: 'var(--ok)', MEDIUM: '#d97706', HIGH: 'var(--danger)' } as const
const PEOPLE_KEY = 'careease.kitchenPeople'
const TICKS_KEY = 'careease.shoppingTicks'

const KT: Record<Lang, {
  title: string; intro: string; recipes: string; week: string; shop: string; all: string; min: string; goodForYou: string
  hasAllergen: string; notesHint: string; notesUsed: string; ingredients: string; steps: string; readAloud: string
  forPeople: string; addToWeek: string; whichDay: string; added: string; cooked: string; cookedDone: string
  fillWeek: string; clearWeek: string; clearAsk: string; choose: string; pickRecipe: string; remove: string
  planned: string; emptyShop: string; planFirst: string; share: string; shopTitle: string; meals: string; usedIn: string
  safety: string; cookedWeek: string; close: string; startCooking: string; today: string; nothingToday: string; cook: string
  medsHint: string; medsUsed: string; medsNote: string; salt: Record<'LOW' | 'MEDIUM' | 'HIGH', string>
}> = {
  en: {
    title: 'Healthy Kitchen', intro: 'Healthy Malaysian home cooking, step by step.',
    recipes: 'Recipes', week: 'My week', shop: 'Shopping list', all: 'All', min: 'min', goodForYou: 'Good for you',
    hasAllergen: 'Has', notesHint: 'Add your health notes and allergies in your profile to see which recipes suit you.',
    notesUsed: '"Good for you" uses the health notes and allergies in your profile.',
    ingredients: 'You need', steps: 'How to cook it', readAloud: 'Read aloud', forPeople: 'People eating',
    addToWeek: 'Add to my week', whichDay: 'Which day?', added: 'Added to your week.', cooked: 'I cooked this',
    cookedDone: 'Well done! Home-cooked meals this week:', fillWeek: 'Fill my week for me', clearWeek: 'Clear the week',
    clearAsk: 'Tap again to clear', choose: 'Choose a dish', pickRecipe: 'Pick a dish for', remove: 'Remove',
    planned: 'meals planned', emptyShop: 'Nothing to buy yet.', planFirst: 'Plan my week', share: 'Send on WhatsApp',
    shopTitle: 'Shopping list for the week', meals: 'meals', usedIn: 'for', safety: 'These are general healthy cooking ideas, not a diet made for you. Ask your doctor or dietitian what is right for you, especially with kidney problems or diabetes.',
    cookedWeek: 'cooked this week', close: 'Close', startCooking: 'Start cooking, step by step', today: 'Today', nothingToday: 'Nothing planned for today yet.', cook: 'Cook',
    medsHint: 'Add your medicines in Reminders to see how each dish goes with them.', medsUsed: 'Each dish is checked against your medicines.', medsNote: 'Medicine tip', salt: { LOW: 'Low salt', MEDIUM: 'Some salt', HIGH: 'Salty' },
  },
  ms: {
    title: 'Dapur Sihat', intro: 'Masakan rumah Malaysia yang sihat, langkah demi langkah.',
    recipes: 'Resipi', week: 'Minggu saya', shop: 'Senarai belian', all: 'Semua', min: 'min', goodForYou: 'Baik untuk anda',
    hasAllergen: 'Ada', notesHint: 'Tambah nota kesihatan dan alahan dalam profil untuk melihat resipi yang sesuai.',
    notesUsed: '"Baik untuk anda" menggunakan nota kesihatan dan alahan dalam profil anda.',
    ingredients: 'Bahan', steps: 'Cara memasak', readAloud: 'Baca kuat', forPeople: 'Bilangan orang',
    addToWeek: 'Tambah ke minggu saya', whichDay: 'Hari apa?', added: 'Ditambah ke minggu anda.', cooked: 'Saya sudah masak',
    cookedDone: 'Syabas! Masakan rumah minggu ini:', fillWeek: 'Isikan minggu saya', clearWeek: 'Kosongkan minggu',
    clearAsk: 'Tekan lagi untuk kosongkan', choose: 'Pilih hidangan', pickRecipe: 'Pilih hidangan untuk', remove: 'Buang',
    planned: 'hidangan dirancang', emptyShop: 'Belum ada apa-apa untuk dibeli.', planFirst: 'Rancang minggu saya', share: 'Hantar di WhatsApp',
    shopTitle: 'Senarai belian untuk minggu ini', meals: 'hidangan', usedIn: 'untuk', safety: 'Ini idea masakan sihat umum, bukan diet khas untuk anda. Tanya doktor atau pakar diet anda, terutamanya jika ada masalah buah pinggang atau kencing manis.',
    cookedWeek: 'dimasak minggu ini', close: 'Tutup', startCooking: 'Mula memasak, langkah demi langkah', today: 'Hari ini', nothingToday: 'Belum ada rancangan untuk hari ini.', cook: 'Masak',
    medsHint: 'Tambah ubat anda dalam Peringatan untuk melihat kesesuaian setiap hidangan dengannya.', medsUsed: 'Setiap hidangan disemak dengan ubat anda.', medsNote: 'Tip ubat', salt: { LOW: 'Rendah garam', MEDIUM: 'Sederhana garam', HIGH: 'Masin' },
  },
  zh: {
    title: '健康厨房', intro: '健康的马来西亚家常菜，一步一步教您做。',
    recipes: '食谱', week: '我的一周', shop: '购物清单', all: '全部', min: '分钟', goodForYou: '适合您',
    hasAllergen: '含有', notesHint: '在个人资料里填写健康情况和过敏，就能看到哪些食谱适合您。',
    notesUsed: '"适合您"根据您个人资料里的健康情况和过敏判断。',
    ingredients: '材料', steps: '做法', readAloud: '朗读', forPeople: '吃饭人数',
    addToWeek: '加入我的一周', whichDay: '哪一天？', added: '已加入您的一周。', cooked: '我做了这道菜',
    cookedDone: '太棒了！本周自己做的饭：', fillWeek: '帮我排好一周', clearWeek: '清空这一周',
    clearAsk: '再按一次清空', choose: '选一道菜', pickRecipe: '选一道菜：', remove: '删除',
    planned: '餐已安排', emptyShop: '还没有要买的东西。', planFirst: '安排我的一周', share: '用 WhatsApp 发送',
    shopTitle: '本周购物清单', meals: '餐', usedIn: '用于', safety: '这些是一般的健康烹饪建议，不是为您定制的饮食。请问您的医生或营养师什么最适合您，尤其是有肾病或糖尿病时。',
    cookedWeek: '本周已做', close: '关闭', startCooking: '开始做菜，一步一步来', today: '今天', nothingToday: '今天还没有安排。', cook: '去做',
    medsHint: '在“提醒”里加入您的药物，就能看到每道菜和药物的注意事项。', medsUsed: '每道菜都已对照您的药物检查。', medsNote: '用药提示', salt: { LOW: '少盐', MEDIUM: '盐适中', HIGH: '偏咸' },
  },
  ta: {
    title: 'ஆரோக்கிய சமையலறை', intro: 'ஆரோக்கியமான மலேசிய வீட்டுச் சமையல், படிப்படியாக.',
    recipes: 'சமையல் குறிப்புகள்', week: 'என் வாரம்', shop: 'வாங்கும் பட்டியல்', all: 'அனைத்தும்', min: 'நிமி', goodForYou: 'உங்களுக்கு நல்லது',
    hasAllergen: 'இதில் உள்ளது', notesHint: 'எந்த உணவு உங்களுக்குப் பொருந்தும் என்று பார்க்க, சுயவிவரத்தில் உடல்நலக் குறிப்புகளையும் ஒவ்வாமைகளையும் சேருங்கள்.',
    notesUsed: '"உங்களுக்கு நல்லது" என்பது உங்கள் சுயவிவரக் குறிப்புகளையும் ஒவ்வாமைகளையும் பயன்படுத்துகிறது.',
    ingredients: 'தேவையானவை', steps: 'செய்முறை', readAloud: 'சத்தமாகப் படி', forPeople: 'சாப்பிடுபவர்கள்',
    addToWeek: 'என் வாரத்தில் சேர்', whichDay: 'எந்த நாள்?', added: 'உங்கள் வாரத்தில் சேர்க்கப்பட்டது.', cooked: 'இதைச் சமைத்தேன்',
    cookedDone: 'அருமை! இந்த வாரம் வீட்டில் சமைத்தவை:', fillWeek: 'என் வாரத்தை நிரப்பு', clearWeek: 'வாரத்தை அழி',
    clearAsk: 'அழிக்க மீண்டும் தட்டுங்கள்', choose: 'ஒரு உணவைத் தேர்ந்தெடு', pickRecipe: 'உணவைத் தேர்ந்தெடுங்கள்:', remove: 'நீக்கு',
    planned: 'உணவுகள் திட்டமிடப்பட்டன', emptyShop: 'இன்னும் வாங்க எதுவும் இல்லை.', planFirst: 'என் வாரத்தைத் திட்டமிடு', share: 'WhatsApp-இல் அனுப்பு',
    shopTitle: 'இந்த வாரத்துக்கான வாங்கும் பட்டியல்', meals: 'உணவுகள்', usedIn: '', safety: 'இவை பொதுவான ஆரோக்கிய சமையல் யோசனைகள், உங்களுக்கென உருவாக்கப்பட்ட உணவுமுறை அல்ல. குறிப்பாக சிறுநீரகப் பிரச்சினை அல்லது நீரிழிவு இருந்தால், உங்கள் மருத்துவர் அல்லது உணவியல் நிபுணரிடம் கேளுங்கள்.',
    cookedWeek: 'இந்த வாரம் சமைத்தவை', close: 'மூடு', startCooking: 'படிப்படியாகச் சமைக்கத் தொடங்கு', today: 'இன்று', nothingToday: 'இன்றைக்கு இன்னும் எதுவும் திட்டமிடவில்லை.', cook: 'சமை',
    medsHint: 'ஒவ்வொரு உணவும் உங்கள் மருந்துகளுடன் எப்படி என்று பார்க்க, நினைவூட்டல்களில் மருந்துகளைச் சேருங்கள்.', medsUsed: 'ஒவ்வொரு உணவும் உங்கள் மருந்துகளுடன் சரிபார்க்கப்படுகிறது.', medsNote: 'மருந்துக் குறிப்பு', salt: { LOW: 'உப்பு குறைவு', MEDIUM: 'சிறிது உப்பு', HIGH: 'உப்பு அதிகம்' },
  },
}

/** Monday = 0 ... Sunday = 6, as Java numbers the days. */
const todayIndex = () => (new Date().getDay() + 6) % 7
function dayName(day: number, lang: Lang, style: 'short' | 'long') {
  const monday = new Date(2024, 0, 1) // a Monday
  return new Date(monday.getFullYear(), 0, 1 + day).toLocaleDateString(LOCALE[lang], { weekday: style })
}

function Stepper({ value, set, min, max, label }: { value: number; set: (n: number) => void; min: number; max: number; label: string }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" aria-label="-1" disabled={value <= min} onClick={() => set(value - 1)}
        className="grid size-10 place-items-center rounded-full border border-line bg-surface-2 disabled:opacity-40"><Minus className="size-4" aria-hidden /></button>
      <span className="w-7 text-center text-xl font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="+1" disabled={value >= max} onClick={() => set(value + 1)}
        className="grid size-10 place-items-center rounded-full border border-line bg-surface-2 disabled:opacity-40"><Plus className="size-4" aria-hidden /></button>
    </div>
  )
}

export default function HealthyKitchen() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const x = KT[lang]
  const [tab, setTab] = useState<Tab>('recipes')
  const [people, setPeopleState] = useState(() => Number(localStorage.getItem(PEOPLE_KEY)) || 2)
  const [kitchen, setKitchen] = useState<Kitchen | null>(null)
  const [plan, setPlan] = useState<MealPlanView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<Recipe | null>(null)
  const [picking, setPicking] = useState<{ day: number; slot: MealSlotKey } | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [cooking, setCooking] = useState<Recipe | null>(null)

  const setPeople = (n: number) => { setPeopleState(n); localStorage.setItem(PEOPLE_KEY, String(n)) }
  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : String(e))
  const say = (m: string) => { setToast(m); window.setTimeout(() => setToast(null), 3500) }

  useEffect(() => { api.kitchen(lang, people).then(setKitchen).catch(fail) }, [lang, people])
  useEffect(() => { api.mealPlan().then(setPlan).catch(fail) }, [])
  // keep the open recipe in step with the number of people and the language
  useEffect(() => { setOpen((o) => (o && kitchen ? kitchen.recipes.find((r) => r.key === o.key) ?? null : o)) }, [kitchen])

  const markCooked = async (r: Recipe) => {
    try {
      const res = await api.cooked(r.key)
      setPlan((p) => (p ? { ...p, cookedThisWeek: res.cookedThisWeek } : p))
      say(`${x.cookedDone} ${res.cookedThisWeek}`)
      setOpen(null)
      setCooking(null)
    } catch (e) { fail(e) }
  }

  const byKey = useCallback((k: string | null) => (k ? kitchen?.recipes.find((r) => r.key === k) ?? null : null), [kitchen])

  const tabs: { key: Tab; label: string; icon: typeof ChefHat }[] = [
    { key: 'recipes', label: x.recipes, icon: ChefHat },
    { key: 'week', label: x.week, icon: CalendarDays },
    { key: 'shop', label: x.shop, icon: ShoppingBasket },
  ]

  return (
    <div className="space-y-5">
      <PageHeader back="/mind-motion" icon={<ChefHat className="size-6" />} title={x.title} subtitle={x.intro} />

      {/* three big plain tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-2 p-1" role="tablist">
        {tabs.map((tb) => (
          <button key={tb.key} role="tab" aria-selected={tab === tb.key} onClick={() => setTab(tb.key)}
            className={clsx('flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-sm font-bold leading-tight transition-colors sm:flex-row sm:gap-2 sm:text-base',
              tab === tb.key ? 'bg-surface text-brand shadow-sm' : 'text-muted hover:text-ink')}>
            <tb.icon className="size-6 shrink-0 sm:size-5" aria-hidden /> <span className="text-center">{tb.label}</span>
          </button>
        ))}
      </div>

      {error && <ErrorNote message={error} />}
      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-2xl bg-ok-soft p-3 font-semibold text-ok">
          <Check className="size-5" aria-hidden /> {toast}
        </div>
      )}

      {!kitchen ? <Skeleton className="h-64" /> : tab === 'recipes' ? (
        <>
          <TodayCard plan={plan} kitchen={kitchen} lang={lang} byKey={byKey} onCook={setCooking} onOpen={setOpen} goPlan={() => setTab('week')} />
          <RecipesTab kitchen={kitchen} lang={lang} onOpen={setOpen} />
        </>
      ) : tab === 'week' ? (
        <WeekTab plan={plan} kitchen={kitchen} lang={lang} byKey={byKey} setPlan={setPlan} fail={fail}
          onPick={setPicking} onOpen={setOpen} />
      ) : (
        <ShopTab lang={lang} people={people} setPeople={setPeople} plan={plan} fail={fail} goPlan={() => setTab('week')} />
      )}

      <SafetyNote>{x.safety}</SafetyNote>
      <PhotoCredits kind="food" lang={lang} names={Object.fromEntries((kitchen?.recipes ?? []).map((r) => [photoSlug(r.key), r.name]))} />

      <AnimatePresence>
        {open && (
          <RecipeSheet key="sheet" recipe={open} kitchen={kitchen!} lang={lang} people={people} setPeople={setPeople}
            onClose={() => setOpen(null)}
            onAdd={async (day) => {
              try { setPlan(await api.planMeal(day, open.slot, open.key)); say(`${x.added} ${dayName(day, lang, 'long')}`) } catch (e) { fail(e) }
            }}
            onCook={() => setCooking(open)}
            onCooked={() => markCooked(open)} />
        )}
        {cooking && (
          <CookAlong key="cook" recipe={cooking} lang={lang} hue={HUE[cooking.slot]} onClose={() => setCooking(null)}
            onCooked={() => markCooked(cooking)} />
        )}
        {picking && kitchen && (
          <PickSheet key="pick" kitchen={kitchen} lang={lang} day={picking.day} slot={picking.slot} onClose={() => setPicking(null)}
            onPick={async (recipe) => {
              try { setPlan(await api.planMeal(picking.day, picking.slot, recipe)); setPicking(null) } catch (e) { fail(e) }
            }} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ------------------------------------------------------------------ recipes

/** What to cook today, from "My week": one big row per meal with a Cook button that starts the step-by-step mode. */
function TodayCard({ plan, kitchen, lang, byKey, onCook, onOpen, goPlan }: {
  plan: MealPlanView | null; kitchen: Kitchen; lang: Lang; byKey: (k: string | null) => Recipe | null
  onCook: (r: Recipe) => void; onOpen: (r: Recipe) => void; goPlan: () => void
}) {
  const x = KT[lang]
  if (!plan) return null
  const d = todayIndex()
  const meals = kitchen.slots.map((s, i) => ({ s, r: byKey(plan.days[d][i]) })).filter((m) => m.r)
  if (meals.length === 0) return null
  return (
    <Card className="p-3 sm:p-4">
      <h2 className="mb-2 text-xl font-extrabold">{x.today} · {dayName(d, lang, 'long')}</h2>
      {meals.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg text-muted">{x.nothingToday}</p>
          <Button variant="secondary" icon={<CalendarDays className="size-5" />} onClick={goPlan}>{x.planFirst}</Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {meals.map(({ s, r }) => (
            <li key={s.key} className="flex items-center gap-3 rounded-2xl bg-surface-2/60 p-2 pr-2.5">
              <button type="button" onClick={() => onOpen(r!)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <Photo kind="food" id={r!.key} alt="" className="size-14 rounded-xl" fallback={<Orb emoji={r!.emoji} hue={HUE[s.key]} size="sm" />} />
                <span className="min-w-0">
                  <span className="block text-sm font-bold" style={{ color: HUE[s.key] }}>{s.name} · {s.time}</span>
                  <span className="block text-lg font-bold leading-tight">{r!.name}</span>
                </span>
              </button>
              <button type="button" onClick={() => onCook(r!)}
                className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl px-4 text-lg font-extrabold text-white" style={{ background: HUE[s.key] }}>
                <CookingPot className="size-5" aria-hidden /> {x.cook}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function RecipeCard({ r, onOpen, lang, i }: { r: Recipe; onOpen: () => void; lang: Lang; i: number }) {
  const x = KT[lang]
  return (
    <motion.button type="button" onClick={onOpen} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
      className="lift flex flex-col items-center overflow-hidden rounded-3xl border border-line/80 bg-surface pb-3 text-center shadow-card">
      <Photo kind="food" id={r.key} alt="" className="aspect-[4/3] w-full" fallback={<Orb emoji={r.emoji} hue={HUE[r.slot]} size="md" />} />
      <span className="mt-2 px-2 text-[1.05rem] font-bold leading-tight sm:text-lg">{r.name}</span>
      <span className="mt-1 flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted">
        <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden /> {r.minutes} {x.min}</span>
        <span className="inline-flex items-center gap-1 font-bold" style={{ color: SALT[r.nutrition.saltLevel] }}>
          <span className="size-2.5 rounded-full" style={{ background: SALT[r.nutrition.saltLevel] }} aria-hidden /> {x.salt[r.nutrition.saltLevel]}
        </span>
      </span>
      {(r.allergyWarnings.length > 0 || r.medicineNotes.length > 0) && (
        <span className={clsx('mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold',
          r.allergyWarnings.length > 0 ? 'bg-danger-soft text-danger' : 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200')}>
          {r.allergyWarnings.length > 0
            ? <><AlertTriangle className="size-3.5" aria-hidden /> {x.hasAllergen} {r.allergyWarnings.join(', ')}</>
            : <><Pill className="size-3.5" aria-hidden /> {x.medsNote}</>}
        </span>
      )}
    </motion.button>
  )
}

function RecipesTab({ kitchen, lang, onOpen }: { kitchen: Kitchen; lang: Lang; onOpen: (r: Recipe) => void }) {
  const x = KT[lang]
  const [slot, setSlot] = useState<MealSlotKey | 'ALL'>('ALL')
  const shown = kitchen.recipes.filter((r) => slot === 'ALL' || r.slot === slot)
  const chip = (on: boolean) => clsx('min-h-12 shrink-0 rounded-full border px-4 text-base font-bold transition-colors',
    on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:bg-surface-2')
  return (
    <div className="space-y-3">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button type="button" className={chip(slot === 'ALL')} onClick={() => setSlot('ALL')}>{x.all}</button>
        {kitchen.slots.map((s) => (
          <button key={s.key} type="button" className={chip(slot === s.key)} onClick={() => setSlot(s.key)}>{s.name}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {shown.map((r, i) => <RecipeCard key={r.key} r={r} i={i} lang={lang} onOpen={() => onOpen(r)} />)}
      </div>
    </div>
  )
}

function Sheet({ onClose, children, label }: { onClose: () => void; children: React.ReactNode; label: string }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6" onClick={onClose}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-surface p-4 shadow-lift sm:max-w-2xl sm:rounded-3xl sm:p-6">
        {children}
      </motion.div>
    </motion.div>
  )
}

function RecipeSheet({ recipe: r, kitchen, lang, people, setPeople, onClose, onAdd, onCook, onCooked }: {
  recipe: Recipe; kitchen: Kitchen; lang: Lang; people: number; setPeople: (n: number) => void
  onClose: () => void; onAdd: (day: number) => void; onCook: () => void; onCooked: () => void
}) {
  const x = KT[lang]
  const [day, setDay] = useState(todayIndex())
  const [have, setHave] = useState<string[]>([])
  const slotName = kitchen.slots.find((s) => s.key === r.slot)?.name
  return (
    <Sheet onClose={onClose} label={r.name}>
      <div className="flex items-start gap-4">
        <Photo kind="food" id={r.key} alt="" className="size-24 rounded-2xl sm:size-28" fallback={<Orb emoji={r.emoji} hue={HUE[r.slot]} size="lg" />} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold uppercase tracking-wide" style={{ color: HUE[r.slot] }}>{slotName}</p>
          <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{r.name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-lg text-muted"><Clock className="size-5" aria-hidden /> {r.minutes} {x.min}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={x.close} className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-2"><X className="size-5" aria-hidden /></button>
      </div>

      <button type="button" onClick={onCook}
        className="mt-4 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-4 text-xl font-extrabold text-white shadow-lift"
        style={{ background: HUE[r.slot] }}>
        <CookingPot className="size-7" aria-hidden /> {x.startCooking}
      </button>

      {r.allergyWarnings.length > 0 && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-danger-soft p-3 font-semibold text-danger">
          <AlertTriangle className="size-5 shrink-0" aria-hidden /> {x.hasAllergen}: {r.allergyWarnings.join(', ')}
        </p>
      )}

      <RecipeHealth recipe={r} lang={lang} />

      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold">{x.ingredients}</h3>
          <div className="flex items-center gap-2 text-sm text-muted"><Users className="size-4" aria-hidden /><Stepper value={people} set={setPeople} min={1} max={8} label={x.forPeople} /></div>
        </div>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {r.ingredients.map((g) => {
            const on = have.includes(g.key)
            return (
              <li key={g.key}>
                <button type="button" aria-pressed={on} onClick={() => setHave(on ? have.filter((k) => k !== g.key) : [...have, g.key])}
                  className={clsx('flex min-h-12 w-full items-center gap-3 rounded-2xl border p-2.5 text-left text-[1.05rem] transition-colors',
                    on ? 'border-ok/40 bg-ok-soft' : g.allergen ? 'border-danger/40 bg-danger-soft' : 'border-line bg-surface-2/60')}>
                  <span className={clsx('grid size-6 shrink-0 place-items-center rounded-full border-2', on ? 'border-ok bg-ok text-white' : 'border-line')}>
                    {on && <Check className="size-4" aria-hidden />}
                  </span>
                  <span className={clsx('flex-1', on && 'text-muted line-through')}>{g.name}</span>
                  <b className="shrink-0 tabular-nums">{g.amount} {g.unit}</b>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold">{x.steps}</h3>
          <Button variant="secondary" icon={<Volume2 className="size-4" />} onClick={() => speak(r.steps.join(' '), lang)}>{x.readAloud}</Button>
        </div>
        <ol className="space-y-2">
          {r.steps.map((s, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-surface-2/60 p-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full font-extrabold text-white" style={{ background: HUE[r.slot] }}>{i + 1}</span>
              <span className="pt-1 text-[1.05rem] leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-5 rounded-2xl border border-line p-3">
        <p className="mb-2 font-bold">{x.whichDay}</p>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }, (_, d) => (
            <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)}
              className={clsx('min-h-11 rounded-xl text-sm font-bold', day === d ? 'bg-brand text-white' : 'bg-surface-2')}>
              {dayName(d, lang, 'short')}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button icon={<CalendarDays className="size-5" />} onClick={() => onAdd(day)}>{x.addToWeek}</Button>
          <Button variant="secondary" icon={<ChefHat className="size-5" />} onClick={onCooked}>{x.cooked}</Button>
        </div>
      </section>
    </Sheet>
  )
}

// ------------------------------------------------------------------ my week

function WeekTab({ plan, kitchen, lang, byKey, setPlan, fail, onPick, onOpen }: {
  plan: MealPlanView | null; kitchen: Kitchen; lang: Lang; byKey: (k: string | null) => Recipe | null
  setPlan: (p: MealPlanView) => void; fail: (e: unknown) => void
  onPick: (p: { day: number; slot: MealSlotKey }) => void; onOpen: (r: Recipe) => void
}) {
  const x = KT[lang]
  const [day, setDay] = useState(todayIndex())
  const [busy, setBusy] = useState(false)
  const [armed, setArmed] = useState(false)
  if (!plan) return <Skeleton className="h-64" />
  const run = async (f: () => Promise<MealPlanView>) => {
    setBusy(true)
    try { setPlan(await f()) } catch (e) { fail(e) } finally { setBusy(false) }
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button icon={<Wand2 className="size-5" />} loading={busy} onClick={() => run(api.autoPlanMeals)}>{x.fillWeek}</Button>
        {plan.filled > 0 && (
          <Button variant={armed ? 'danger' : 'ghost'} icon={<Trash2 className="size-5" />}
            onClick={() => { if (armed) { setArmed(false); run(api.clearMealPlan) } else { setArmed(true); window.setTimeout(() => setArmed(false), 4000) } }}>
            {armed ? x.clearAsk : x.clearWeek}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-7 gap-1 rounded-2xl bg-surface-2 p-1" role="tablist">
        {Array.from({ length: 7 }, (_, d) => {
          const n = plan.days[d].filter(Boolean).length
          return (
            <button key={d} role="tab" aria-selected={day === d} onClick={() => setDay(d)}
              className={clsx('flex min-h-14 flex-col items-center justify-center rounded-xl text-sm font-bold',
                day === d ? 'bg-surface text-brand shadow-sm' : 'text-muted')}>
              <span>{dayName(d, lang, 'short')}</span>
              <span className="mt-1 flex gap-0.5" aria-hidden>
                {kitchen.slots.map((s, i) => <span key={s.key} className="size-1.5 rounded-full" style={{ background: plan.days[d][i] ? HUE[s.key] : 'var(--line)' }} />)}
              </span>
              <span className="sr-only">{n}/4</span>
            </button>
          )
        })}
      </div>

      <h2 className="pt-1 text-xl font-extrabold">{dayName(day, lang, 'long')}{day === todayIndex() && ' ✨'}</h2>
      <div className="space-y-2.5">
        {kitchen.slots.map((s, i) => {
          const r = byKey(plan.days[day][i])
          return (
            <Card key={s.key} className="flex items-center gap-3 p-3 sm:p-4">
              <div className="w-20 shrink-0 sm:w-28">
                <p className="font-bold" style={{ color: HUE[s.key] }}>{s.name}</p>
                <p className="text-sm text-muted tabular-nums">{s.time}</p>
              </div>
              {r ? (
                <>
                  <button type="button" onClick={() => onOpen(r)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <Photo kind="food" id={r.key} alt="" className="size-14 rounded-xl" fallback={<Orb emoji={r.emoji} hue={HUE[s.key]} size="sm" />} />
                    <span className="min-w-0">
                      <span className="block text-[1.05rem] font-bold leading-tight">{r.name}</span>
                      <span className="text-sm text-muted">{r.minutes} {x.min}</span>
                    </span>
                  </button>
                  <button type="button" aria-label={`${x.remove} ${r.name}`} onClick={() => run(() => api.removeMeal(day, s.key))}
                    className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2"><X className="size-5" aria-hidden /></button>
                </>
              ) : (
                <button type="button" onClick={() => onPick({ day, slot: s.key })}
                  className="flex min-h-12 flex-1 items-center gap-2 rounded-2xl border-2 border-dashed border-line px-3 text-left font-semibold text-muted hover:border-brand hover:text-brand">
                  <Plus className="size-5" aria-hidden /> {x.choose}
                  <span className="ml-auto hidden text-sm font-normal sm:inline">{s.tip}</span>
                </button>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function PickSheet({ kitchen, lang, day, slot, onClose, onPick }: {
  kitchen: Kitchen; lang: Lang; day: number; slot: MealSlotKey; onClose: () => void; onPick: (recipe: string) => void
}) {
  const x = KT[lang]
  const slotName = kitchen.slots.find((s) => s.key === slot)?.name
  // dishes for this meal first, then the rest
  const list = useMemo(() => [...kitchen.recipes].sort((a, b) => Number(b.slot === slot) - Number(a.slot === slot)), [kitchen, slot])
  return (
    <Sheet onClose={onClose} label={x.choose}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold">{x.pickRecipe} {slotName}, {dayName(day, lang, 'long')}</h2>
        <button type="button" onClick={onClose} aria-label={x.close} className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-2"><X className="size-5" aria-hidden /></button>
      </div>
      <ul className="space-y-1.5">
        {list.map((r) => (
          <li key={r.key}>
            <button type="button" onClick={() => onPick(r.key)}
              className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-surface-2">
              <Photo kind="food" id={r.key} alt="" className="size-14 rounded-xl" fallback={<Orb emoji={r.emoji} hue={HUE[r.slot]} size="sm" />} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-tight">{r.name}</span>
                <span className="text-sm text-muted">{r.minutes} {x.min}</span>
              </span>
              {r.allergyWarnings.length > 0 ? <AlertTriangle className="size-5 shrink-0 text-danger" aria-label={x.hasAllergen} />
                : r.goodFor.length > 0 && <HeartPulse className="size-5 shrink-0 text-ok" aria-label={x.goodForYou} />}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

// ------------------------------------------------------------------ shopping list

function ShopTab({ lang, people, setPeople, plan, fail, goPlan }: {
  lang: Lang; people: number; setPeople: (n: number) => void; plan: MealPlanView | null; fail: (e: unknown) => void; goPlan: () => void
}) {
  const x = KT[lang]
  const [list, setList] = useState<ShoppingListView | null>(null)
  const [ticks, setTicks] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(TICKS_KEY) ?? '[]') } catch { return [] } })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { api.shoppingList(lang, people).then(setList).catch(fail) }, [lang, people, plan])
  const tick = (k: string) => {
    const next = ticks.includes(k) ? ticks.filter((t) => t !== k) : [...ticks, k]
    setTicks(next)
    localStorage.setItem(TICKS_KEY, JSON.stringify(next))
  }
  if (!list) return <Skeleton className="h-64" />
  if (list.sections.length === 0) {
    return (
      <Card className="grid place-items-center gap-3 p-8 text-center">
        <span className="text-5xl" aria-hidden>🧺</span>
        <p className="text-lg font-semibold">{x.emptyShop}</p>
        <Button icon={<Sparkles className="size-5" />} onClick={goPlan}>{x.planFirst}</Button>
      </Card>
    )
  }
  const text = `${x.shopTitle} (${people} 👤)\n` + list.sections.map((s) =>
    `\n${s.name}\n` + s.items.map((i) => `- ${i.name}: ${i.amount} ${i.unit}`.trimEnd()).join('\n')).join('\n')
  return (
    <div className="space-y-3">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
        <div>
          <h2 className="text-lg font-extrabold">{x.shopTitle}</h2>
          <p className="text-sm text-muted">{list.plannedMeals} {x.meals}</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold"><Users className="size-4 text-muted" aria-hidden /> <Stepper value={people} set={setPeople} min={1} max={8} label={x.forPeople} /></div>
      </Card>
      {list.sections.map((s) => (
        <Card key={s.key} className="p-3 sm:p-4">
          <h3 className="mb-2 font-bold text-muted">{s.name}</h3>
          <ul className="divide-y divide-line">
            {s.items.map((i) => {
              const on = ticks.includes(i.key)
              return (
                <li key={i.key}>
                  <button type="button" aria-pressed={on} onClick={() => tick(i.key)} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left">
                    <span className={clsx('grid size-7 shrink-0 place-items-center rounded-lg border-2', on ? 'border-ok bg-ok text-white' : 'border-line')}>
                      {on && <Check className="size-4" aria-hidden />}
                    </span>
                    <span className={clsx('flex-1 text-[1.05rem]', on && 'text-muted line-through')}>{i.name}</span>
                    <b className={clsx('shrink-0 tabular-nums', on && 'text-muted')}>{i.amount} {i.unit}</b>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      ))}
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"
        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 font-bold text-white">
        <Share2 className="size-5" aria-hidden /> {x.share}
      </a>
    </div>
  )
}
