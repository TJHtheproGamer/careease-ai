import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import {
  Camera, Check, ChefHat, CookingPot, Minus, Pill, Plus,
  Users, Volume2, X,
} from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import {
  api, ApiError, type Kitchen, type Lang, type MealSlotKey, type Recipe,
} from '../lib/api'
import { speak } from '../lib/speech'
import { ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'
import { Orb } from '../components/Orb'
import { Photo, PhotoCredits } from '../components/Photo'
import { photoSlug } from '../lib/photos'
import { CookAlong } from '../components/CookAlong'
import { RecipeHealth } from '../components/RecipeHealth'
import { MealCheck } from '../components/MealCheck'
import { SLOT_EMOJI, ingredientEmoji, minutesIn, stepEmoji } from '../lib/foodEmoji'

type Tab = 'check' | 'recipes'

const HUE: Record<MealSlotKey, string> = { BREAKFAST: '#f59e0b', LUNCH: '#10b981', DINNER: '#6366f1', SNACK: '#ec4899' }
const SALT = { LOW: 'var(--ok)', MEDIUM: '#d97706', HIGH: 'var(--danger)' } as const
const CHECK_LABEL: Record<Lang, string> = { en: 'Check meal', ms: 'Semak', zh: '检查餐食', ta: 'சோதனை' }
const PEOPLE_KEY = 'careease.kitchenPeople'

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
    ingredients: 'You need', steps: 'How to cook', readAloud: 'Read aloud', forPeople: 'People eating',
    addToWeek: 'Add to my week', whichDay: 'Which day?', added: 'Added to your week.', cooked: 'I cooked this',
    cookedDone: 'Well done! Home-cooked meals this week:', fillWeek: 'Fill my week for me', clearWeek: 'Clear the week',
    clearAsk: 'Tap again to clear', choose: 'Choose a dish', pickRecipe: 'Pick a dish for', remove: 'Remove',
    planned: 'meals planned', emptyShop: 'Nothing to buy yet.', planFirst: 'Plan my week', share: 'Send on WhatsApp',
    shopTitle: 'Shopping list for the week', meals: 'meals', usedIn: 'for', safety: 'These are general healthy cooking ideas, not a diet made for you. Ask your doctor or dietitian what is right for you, especially with kidney problems or diabetes.',
    cookedWeek: 'cooked this week', close: 'Close', startCooking: 'Start cooking', today: 'Today', nothingToday: 'Nothing planned for today yet.', cook: 'Cook',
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
    cookedWeek: 'dimasak minggu ini', close: 'Tutup', startCooking: 'Mula masak', today: 'Hari ini', nothingToday: 'Belum ada rancangan untuk hari ini.', cook: 'Masak',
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
    cookedWeek: '本周已做', close: '关闭', startCooking: '开始做菜', today: '今天', nothingToday: '今天还没有安排。', cook: '去做',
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
    cookedWeek: 'இந்த வாரம் சமைத்தவை', close: 'மூடு', startCooking: 'சமைக்கத் தொடங்கு', today: 'இன்று', nothingToday: 'இன்றைக்கு இன்னும் எதுவும் திட்டமிடவில்லை.', cook: 'சமை',
    medsHint: 'ஒவ்வொரு உணவும் உங்கள் மருந்துகளுடன் எப்படி என்று பார்க்க, நினைவூட்டல்களில் மருந்துகளைச் சேருங்கள்.', medsUsed: 'ஒவ்வொரு உணவும் உங்கள் மருந்துகளுடன் சரிபார்க்கப்படுகிறது.', medsNote: 'மருந்துக் குறிப்பு', salt: { LOW: 'உப்பு குறைவு', MEDIUM: 'சிறிது உப்பு', HIGH: 'உப்பு அதிகம்' },
  },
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
  const [tab, setTab] = useState<Tab>('check')
  const [people, setPeopleState] = useState(() => Number(localStorage.getItem(PEOPLE_KEY)) || 2)
  const [kitchen, setKitchen] = useState<Kitchen | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<Recipe | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [cooking, setCooking] = useState<Recipe | null>(null)

  const setPeople = (n: number) => { setPeopleState(n); localStorage.setItem(PEOPLE_KEY, String(n)) }
  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : String(e))
  const say = (m: string) => { setToast(m); window.setTimeout(() => setToast(null), 3500) }

  useEffect(() => { api.kitchen(lang, people).then(setKitchen).catch(fail) }, [lang, people])
  // keep the open recipe in step with the number of people and the language
  useEffect(() => { setOpen((o) => (o && kitchen ? kitchen.recipes.find((r) => r.key === o.key) ?? null : o)) }, [kitchen])

  const markCooked = async (r: Recipe) => {
    try {
      const res = await api.cooked(r.key)
      say(`${x.cookedDone} ${res.cookedThisWeek}`)
      setOpen(null)
      setCooking(null)
    } catch (e) { fail(e) }
  }

  const tabs: { key: Tab; label: string; icon: typeof ChefHat }[] = [
    { key: 'check', label: CHECK_LABEL[lang], icon: Camera },
    { key: 'recipes', label: x.recipes, icon: ChefHat },
  ]

  return (
    <div className="space-y-5">
      <PageHeader back="/mind-motion" icon={<ChefHat className="size-6" />} title={x.title} subtitle={x.intro} />

      {/* two big plain tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-surface-2 p-1" role="tablist">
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

      {tab === 'check' ? <MealCheck lang={lang} /> : !kitchen ? <Skeleton className="h-64" /> : (
        <RecipesTab kitchen={kitchen} lang={lang} onOpen={setOpen} />
      )}

      <SafetyNote>{x.safety}</SafetyNote>
      <PhotoCredits kind="food" lang={lang} names={Object.fromEntries((kitchen?.recipes ?? []).map((r) => [photoSlug(r.key), r.name]))} />

      <AnimatePresence>
        {open && (
          <RecipeSheet key="sheet" recipe={open} kitchen={kitchen!} lang={lang} people={people} setPeople={setPeople}
            onClose={() => setOpen(null)}
            onCook={() => setCooking(open)}
            onCooked={() => markCooked(open)} />
        )}
        {cooking && (
          <CookAlong key="cook" recipe={cooking} lang={lang} hue={HUE[cooking.slot]} onClose={() => setCooking(null)}
            onCooked={() => markCooked(cooking)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ------------------------------------------------------------------ recipes

function RecipeCard({ r, onOpen, lang, i }: { r: Recipe; onOpen: () => void; lang: Lang; i: number }) {
  const x = KT[lang]
  return (
    <motion.button type="button" onClick={onOpen} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
      className="lift flex flex-col overflow-hidden rounded-3xl border border-line/80 bg-surface pb-3 text-center shadow-card">
      <span className="relative block">
        <Photo kind="food" id={r.key} alt="" className="aspect-[4/3] w-full" fallback={<Orb emoji={r.emoji} hue={HUE[r.slot]} size="md" />} />
        <span className="absolute left-2 top-2 grid size-10 place-items-center rounded-full bg-surface/90 text-xl shadow-card" aria-hidden>{SLOT_EMOJI[r.slot]}</span>
        {r.medicineNotes.length > 0 && (
          <span className="absolute right-2 top-2 grid size-10 place-items-center rounded-full bg-amber-400 text-white shadow-card" title={x.medsNote}>
            <Pill className="size-5" aria-label={x.medsNote} />
          </span>
        )}
      </span>
      <span className="mt-2 px-2 text-lg font-extrabold leading-tight">{r.name}</span>
      <span className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 px-2 text-base font-bold">
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5"><span aria-hidden>⏱️</span> {r.minutes} {x.min}</span>
        <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5" style={{ color: SALT[r.nutrition.saltLevel], background: 'var(--surface-2)' }}>
          <span aria-hidden>🧂</span> {x.salt[r.nutrition.saltLevel]}
        </span>
      </span>
      {r.allergyWarnings.length > 0 && (
        <span className="mx-2 mt-2 inline-flex items-center justify-center gap-1 rounded-full bg-danger-soft px-2.5 py-0.5 text-base font-bold text-danger">
          <span aria-hidden>⚠️</span> {r.allergyWarnings.join(', ')}
        </span>
      )}
    </motion.button>
  )
}

function RecipesTab({ kitchen, lang, onOpen }: { kitchen: Kitchen; lang: Lang; onOpen: (r: Recipe) => void }) {
  const x = KT[lang]
  const [slot, setSlot] = useState<MealSlotKey | 'ALL'>('ALL')
  const shown = kitchen.recipes.filter((r) => slot === 'ALL' || r.slot === slot)
  const chip = (on: boolean) => clsx('inline-flex min-h-14 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-lg font-bold transition-colors',
    on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:bg-surface-2')
  return (
    <div className="space-y-3">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button type="button" className={chip(slot === 'ALL')} onClick={() => setSlot('ALL')}><span className="text-2xl" aria-hidden>🍽️</span> {x.all}</button>
        {kitchen.slots.map((s) => (
          <button key={s.key} type="button" className={chip(slot === s.key)} onClick={() => setSlot(s.key)}>
            <span className="text-2xl" aria-hidden>{SLOT_EMOJI[s.key]}</span> {s.name}
          </button>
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

function RecipeSheet({ recipe: r, kitchen, lang, people, setPeople, onClose, onCook, onCooked }: {
  recipe: Recipe; kitchen: Kitchen; lang: Lang; people: number; setPeople: (n: number) => void
  onClose: () => void; onCook: () => void; onCooked: () => void
}) {
  const x = KT[lang]
  const [have, setHave] = useState<string[]>([])
  const slotName = kitchen.slots.find((s) => s.key === r.slot)?.name
  return (
    <Sheet onClose={onClose} label={r.name}>
      {/* the dish, big */}
      <div className="relative -mx-4 -mt-4 sm:-mx-6 sm:-mt-6">
        <Photo kind="food" id={r.key} alt="" className="h-52 w-full sm:h-64" fallback={<Orb emoji={r.emoji} hue={HUE[r.slot]} size="lg" />} />
        <button type="button" onClick={onClose} aria-label={x.close}
          className="absolute right-3 top-3 grid size-12 place-items-center rounded-full bg-surface/95 shadow-card"><X className="size-6" aria-hidden /></button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-base font-bold">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1" style={{ background: HUE[r.slot] + '22', color: HUE[r.slot] }}>
          <span aria-hidden>{SLOT_EMOJI[r.slot]}</span> {slotName}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1"><span aria-hidden>⏱️</span> {r.minutes} {x.min}</span>
      </div>
      <h2 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">{r.name}</h2>

      <button type="button" onClick={onCook}
        className="mt-4 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-4 text-xl font-extrabold text-white shadow-lift"
        style={{ background: HUE[r.slot] }}>
        <CookingPot className="size-7" aria-hidden /> {x.startCooking}
      </button>

      {r.allergyWarnings.length > 0 && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-danger-soft p-3 text-lg font-bold text-danger">
          <span className="text-2xl" aria-hidden>⚠️</span> {r.allergyWarnings.join(', ')}
        </p>
      )}

      <RecipeHealth recipe={r} lang={lang} />

      {/* what you need, as pictures */}
      <section className="mt-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xl font-extrabold"><span aria-hidden>🛒</span> {x.ingredients}</h3>
          <div className="flex items-center gap-2 rounded-full bg-surface-2 py-1 pl-3 pr-1">
            <Users className="size-5 text-muted" aria-label={x.forPeople} />
            <Stepper value={people} set={setPeople} min={1} max={8} label={x.forPeople} />
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {r.ingredients.map((g) => {
            const on = have.includes(g.key)
            return (
              <li key={g.key}>
                <button type="button" aria-pressed={on} onClick={() => setHave(on ? have.filter((k) => k !== g.key) : [...have, g.key])}
                  className={clsx('relative flex h-full min-h-32 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-center transition-colors',
                    on ? 'border-ok/50 bg-ok-soft' : g.allergen ? 'border-danger/50 bg-danger-soft' : 'border-line bg-surface-2/60')}>
                  {on && <span className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-ok text-white"><Check className="size-4" strokeWidth={3} aria-hidden /></span>}
                  {g.allergen && !on && <span className="absolute left-1.5 top-1.5 text-lg" aria-hidden>⚠️</span>}
                  <span className={clsx('text-4xl leading-none', on && 'opacity-50')} aria-hidden>{ingredientEmoji(g.key)}</span>
                  <span className={clsx('text-base font-bold leading-tight [overflow-wrap:anywhere]', on && 'text-muted line-through')}>{g.name}</span>
                  <span className="text-base font-extrabold tabular-nums" style={{ color: HUE[r.slot] }}>{g.amount} {g.unit}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* the steps, each with a picture */}
      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xl font-extrabold"><span aria-hidden>👩‍🍳</span> {x.steps}</h3>
          <button type="button" onClick={() => speak(r.steps.join(' '), lang)} aria-label={x.readAloud} title={x.readAloud}
            className="grid size-12 place-items-center rounded-full bg-accent-soft text-accent hover:brightness-95">
            <Volume2 className="size-5" aria-hidden />
          </button>
        </div>
        <ol className="space-y-2">
          {r.steps.map((s, i) => {
            const mins = minutesIn(s)
            return (
              <li key={i} className="flex items-start gap-3 rounded-2xl bg-surface-2/60 p-3">
                <span className="relative shrink-0">
                  <span className="grid size-14 place-items-center rounded-2xl bg-surface text-3xl shadow-sm" aria-hidden>{stepEmoji(s)}</span>
                  <span className="absolute -left-1.5 -top-1.5 grid size-7 place-items-center rounded-full text-sm font-extrabold text-white" style={{ background: HUE[r.slot] }}>{i + 1}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block pt-1 text-lg leading-snug">{s}</span>
                  {mins && <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-base font-bold"><span aria-hidden>⏱️</span> {mins} {x.min}</span>}
                </span>
              </li>
            )
          })}
        </ol>
      </section>

      <button type="button" onClick={onCooked}
        className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-ok/40 bg-ok-soft text-lg font-extrabold text-ok">
        <span className="text-2xl" aria-hidden>✅</span> {x.cooked}
      </button>
    </Sheet>
  )
}
