import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { AlertTriangle, Bell, Camera, Check, ClipboardType, FileText, Hand, Moon, Pill, RotateCcw, ScanLine, Sparkles, Sun, Sunrise, Sunset, UtensilsCrossed } from 'lucide-react'
import { api, ApiError, formatTime, type Lang, type Prescription, type RxItem } from '../lib/api'
import { shrinkImage } from '../lib/image'
import { useDraft } from '../lib/useDraft'
import { useAsync } from '../lib/useAsync'
import { useNoAiKey, useSystemStatus } from '../lib/SystemStatus'
import { usePreferences } from '../context/Preferences'
import { LANGUAGES } from '../i18n/strings'
import { Badge, Button, Card, ErrorNote, PageHeader, SafetyNote, SpeakButton } from '../components/ui'

type Mode = 'photo' | 'text'

function LanguageChips({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          role="radio"
          aria-checked={value === l.code}
          onClick={() => onChange(l.code)}
          className={clsx('min-h-10 rounded-full border-2 px-4 text-sm font-semibold transition-colors',
            value === l.code ? 'border-brand bg-brand-soft text-brand' : 'border-line text-muted hover:border-muted')}
        >
          {l.native}
        </button>
      ))}
    </div>
  )
}

const ADD_ALL = {
  en: { add: 'Add all to reminders', added: 'Added to reminders', skipped: 'not added: please check it first' },
  ms: { add: 'Tambah semua ke peringatan', added: 'Ditambah ke peringatan', skipped: 'tidak ditambah: sila semak dahulu' },
  zh: { add: '全部加入提醒', added: '已加入提醒', skipped: '未加入：请先核对' },
  ta: { add: 'அனைத்தையும் நினைவூட்டலில் சேர்', added: 'நினைவூட்டலில் சேர்க்கப்பட்டது', skipped: 'சேர்க்கப்படவில்லை: முதலில் சரிபார்க்கவும்' },
} as const

/**
 * One button that turns every clear medicine on the scan into a reminder, at the suggested times (changeable later).
 * Anything marked unclear is left out on purpose, so a misread dose never becomes a reminder by itself.
 */
function AddAllReminders({ rx }: { rx: Prescription }) {
  const { prefs } = usePreferences()
  const x = ADD_ALL[prefs.language]
  const [state, setState] = useState<'idle' | 'saving' | 'added' | 'error'>('idle')
  const [error, setError] = useState('')
  const ready = rx.items.filter((i) => i.flags.length === 0 && i.suggestedReminders.length > 0)
  const skipped = rx.items.filter((i) => !ready.includes(i))
  if (ready.length === 0) return null

  const addAll = async () => {
    setState('saving')
    try {
      for (const item of ready) {
        await api.addMedication({
          name: item.name,
          dosage: [item.strength, item.form].filter(Boolean).join(' '),
          instructions: item.originalText.replace(/\s+/g, ' ').slice(0, 300),
          source: 'PRESCRIPTION',
          reminders: item.suggestedReminders,
        })
      }
      setState('added')
    } catch (e) {
      setError((e as Error).message)
      setState('error')
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {state === 'added' ? (
        <span className="inline-flex min-h-11 items-center gap-1.5 px-2 font-bold text-ok"><Check className="size-5" aria-hidden /> {x.added}</span>
      ) : (
        <Button icon={<Bell className="size-4" />} loading={state === 'saving'} onClick={addAll}>{x.add}</Button>
      )}
      {state === 'added' && skipped.length > 0 && (
        <span className="text-sm font-semibold text-warn">{skipped.map((i) => i.name).join(', ')}: {x.skipped}</span>
      )}
      {state === 'error' && <span className="text-sm text-danger" role="alert">{error}</span>}
    </div>
  )
}

const PICTURE_TEXT = {
  en: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night', needed: 'Only when needed', AFTER: 'After food', BEFORE: 'Before food', WITH: 'With food', EMPTY_STOMACH: 'Empty stomach' },
  ms: { morning: 'Pagi', afternoon: 'Tengah hari', evening: 'Petang', night: 'Malam', needed: 'Bila perlu sahaja', AFTER: 'Selepas makan', BEFORE: 'Sebelum makan', WITH: 'Semasa makan', EMPTY_STOMACH: 'Perut kosong' },
  zh: { morning: '早上', afternoon: '中午', evening: '傍晚', night: '晚上', needed: '需要时才吃', AFTER: '饭后', BEFORE: '饭前', WITH: '随餐', EMPTY_STOMACH: '空腹' },
  ta: { morning: 'காலை', afternoon: 'மதியம்', evening: 'மாலை', night: 'இரவு', needed: 'தேவைப்படும்போது மட்டும்', AFTER: 'உணவுக்குப் பின்', BEFORE: 'உணவுக்கு முன்', WITH: 'உணவுடன்', EMPTY_STOMACH: 'வெறும் வயிற்றில்' },
} as const

/** The time of day as a picture: sunrise, sun, sunset or moon, each with its own colour. */
function partOfDay(time: string) {
  const h = Number(time.slice(0, 2))
  if (h < 11) return { key: 'morning', Icon: Sunrise, colour: '#f59e0b' } as const
  if (h < 16) return { key: 'afternoon', Icon: Sun, colour: '#f97316' } as const
  if (h < 20) return { key: 'evening', Icon: Sunset, colour: '#e05d44' } as const
  return { key: 'night', Icon: Moon, colour: '#6366f1' } as const
}

/** How many to take, drawn: a capsule picture for capsules, a round tablet for everything else (at most 4 drawn). */
function DosePills({ dose, form }: { dose: string | null; form: string | null }) {
  const n = Math.min(4, Math.max(1, Math.round(Number(/\d+(\.\d+)?/.exec(dose ?? '')?.[0] ?? 1))))
  const capsule = /caps/i.test(form ?? '')
  return (
    <span className="flex items-center gap-1">
      {Array.from({ length: n }, (_, i) => capsule
        ? <Pill key={i} className="size-6 -rotate-45 text-brand" aria-hidden />
        : <span key={i} aria-hidden className="relative size-6 rounded-full bg-gradient-to-br from-white to-slate-200 shadow-[inset_0_-2px_0_rgba(0,0,0,0.15)] ring-1 ring-black/10">
            <span className="absolute left-1/2 top-1 bottom-1 w-px -translate-x-1/2 bg-slate-400/70" />
          </span>)}
      <span className="ml-0.5 text-sm font-extrabold">×{n}</span>
    </span>
  )
}

/** A picture strip for one medicine: when to take it (sun / moon), how many (pills) and food (plate). */
function DoseStrip({ item }: { item: RxItem }) {
  const { prefs } = usePreferences()
  const x = PICTURE_TEXT[prefs.language]
  const asNeeded = item.frequencyCode === 'PRN'
  if (item.suggestedReminders.length === 0 && !asNeeded) return null
  return (
    <div className="mt-3 flex flex-wrap items-stretch gap-2">
      {asNeeded ? (
        <div className="flex min-w-32 flex-col items-center gap-1.5 rounded-2xl border-2 border-line bg-surface-2 px-4 py-3 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-[#0ea5e9] text-white"><Hand className="size-6" aria-hidden /></span>
          <span className="text-sm font-bold">{x.needed}</span>
          <DosePills dose={item.dose} form={item.form} />
        </div>
      ) : item.suggestedReminders.map((r) => {
        const { key, Icon, colour } = partOfDay(r.time)
        return (
          <div key={r.time} className="flex min-w-28 flex-col items-center gap-1.5 rounded-2xl border-2 px-4 py-3 text-center"
            style={{ background: `${colour}14`, borderColor: `${colour}40` }}>
            <span className="grid size-11 place-items-center rounded-full text-white" style={{ background: colour }}><Icon className="size-6" aria-hidden /></span>
            <span className="text-sm font-bold leading-tight">{x[key]}<span className="block text-xs font-semibold text-muted">{formatTime(r.time)}</span></span>
            <DosePills dose={item.dose} form={item.form} />
          </div>
        )
      })}
      {item.mealTiming !== 'NONE' && (
        <div className="flex min-w-28 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-surface-2 px-4 py-3 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-[#16a34a] text-white"><UtensilsCrossed className="size-6" aria-hidden /></span>
          <span className="text-sm font-bold">{x[item.mealTiming]}</span>
        </div>
      )}
    </div>
  )
}

function ItemCard({ item, lang, index }: { item: RxItem; lang: Lang; index: number }) {
  const { t } = usePreferences()
  const unclear = item.flags.length > 0
  const hasPictures = item.suggestedReminders.length > 0 || item.frequencyCode === 'PRN'

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
      <Card className={clsx('overflow-hidden', unclear && 'border-warn/50')}>
        <div className="flex flex-wrap items-start gap-3 p-5">
          <div className={clsx('grid size-11 shrink-0 place-items-center rounded-xl font-bold', unclear ? 'bg-warn-soft text-warn' : 'bg-brand-soft text-brand')}>
            {index + 1}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold">{item.name}</h3>
              {item.strength && <span className="text-muted">{item.strength}</span>}
              {item.durationDays > 0 && <Badge tone="neutral">{item.durationDays} d</Badge>}
            </div>

            {/* the pictures replace the sentence; a medicine with no pictures keeps its sentence (or the check-first note) */}
            {hasPictures ? null : item.simplified ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-2 p-4">
                <p className="flex-1 text-lg font-semibold leading-relaxed">{item.simplified}</p>
                <SpeakButton text={`${item.name}. ${item.simplified}`} />
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-warn-soft p-4 font-semibold text-warn">{t('checkWithPharmacist')}</p>
            )}
            <DoseStrip item={item} />
            {!hasPictures && lang !== 'en' && item.simplifiedEnglish && (
              <p className="mt-2 text-sm text-muted">English: {item.simplifiedEnglish}</p>
            )}

            {unclear && (
              <ul className="mt-3 flex flex-col gap-1.5">
                {item.flags.map((f) => (
                  <li key={f.code} className="flex items-start gap-2 text-sm text-warn">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {f.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </Card>
    </motion.div>
  )
}

function ResultView({ rx, lang, onReset }: { rx: Prescription; lang: Lang; onReset: () => void }) {
  const noAi = useNoAiKey()
  const { t } = usePreferences()
  const status = useSystemStatus()

  return (
    <div className="flex flex-col gap-5">
      {rx.items.map((item, i) => <ItemCard key={`${rx.id}-${i}-${lang}`} item={item} lang={lang} index={i} />)}

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-accent" />
          <h3 className="font-bold">{t('aiExplanation')}</h3>
          {rx.aiExplanation ? <Badge tone="accent">{status?.aiModel ?? 'AI'}</Badge> : <Badge tone="warn">{t(noAi)}</Badge>}
        </div>
        {rx.aiExplanation ? (
          <>
            <p className="mt-3 whitespace-pre-line leading-relaxed">{rx.aiExplanation}</p>
            <p className="mt-2 text-xs text-muted">{t('aiGeneratedNote')}</p>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">{t('aiExplanationDemo')}</p>
        )}
      </Card>



      {/* scan another (reading every medicine aloud sits up by the title) */}
      <div className="flex flex-wrap items-center gap-3">
        <Button icon={<RotateCcw className="size-4" />} onClick={onReset}>{t('scanAnother')}</Button>
      </div>
    </div>
  )
}

export default function PrescriptionScanner() {
  const { t, prefs } = usePreferences()
  const status = useSystemStatus()
  const [params, setParams] = useSearchParams()
  const [mode, setMode] = useState<Mode>('text')
  const [text, setText, clearDraft] = useDraft('prescription') // kept on this device until it is read
  const [isSample, setIsSample] = useState(false)
  const [photo, setPhoto] = useState<string | null>(null)
  const [lang, setLang] = useState<Lang>(prefs.language)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rx, setRx] = useState<Prescription | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const recent = useAsync(api.prescriptions)
  const hasRecent = (recent.data?.length ?? 0) > 0

  // open a saved prescription, e.g. from the voice assistant (?id=3)
  const idParam = params.get('id')
  useEffect(() => {
    if (idParam) api.prescription(Number(idParam), lang).then(setRx).catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idParam])

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    try {
      setPhoto(await shrinkImage(file))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const loadSample = async () => {
    const s = await api.samplePrescription()
    setMode('text')
    setText(s.text)
    setIsSample(true)
  }

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const result = mode === 'photo' && photo ? await api.scanImage(photo, lang) : await api.scanText(text, lang, isSample)
      setRx(result)
      clearDraft()
      setParams({ id: String(result.id) }, { replace: true })
      recent.reload()
    } catch (e) {
      setError(e instanceof ApiError && e.status === 503 ? t('photoNeedsAi') : (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setRx(null)
    setText('')
    setPhoto(null)
    setIsSample(false)
    setParams({}, { replace: true })
  }

  const canSubmit = mode === 'photo' ? !!photo : text.trim().length > 0

  return (
    <>
      <PageHeader back="/dashboard" icon={<ScanLine className="size-6" />} title={t('scanTitle')}
        actions={rx ? <>
          <SpeakButton label={t('readAloud')} className="min-h-11 px-4 text-base"
            text={rx.items.map((i) => (i.simplified ? `${i.name}. ${i.simplified}` : `${i.name}. ${t('checkWithPharmacist')}`)).join(' ')} />
          <AddAllReminders key={rx.id} rx={rx} />
        </> : undefined} />

      <AnimatePresence mode="wait">
        {rx ? (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ResultView rx={rx} lang={lang} onReset={reset} />
          </motion.div>
        ) : (
          <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={clsx('grid gap-6', hasRecent && 'lg:grid-cols-3')}>
            {/* the form fills the page; it only shares the row when there are recent scans to list beside it */}
            <Card className={clsx('flex flex-col gap-5 p-5 sm:p-6', hasRecent && 'lg:col-span-2')}>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-2 p-1">
                {([['photo', Camera, t('scanPhoto')], ['text', ClipboardType, t('scanType')]] as const).map(([m, Icon, label]) => (
                  <button key={m} onClick={() => setMode(m)}
                    className={clsx('flex min-h-11 items-center justify-center gap-2 rounded-lg font-semibold transition-colors',
                      mode === m ? 'bg-surface text-ink shadow-sm' : 'text-muted')}>
                    <Icon className="size-5" /> {label}
                  </button>
                ))}
              </div>

              {mode === 'photo' ? (
                <div className="flex flex-col gap-3">
                  {status?.demoMode && <SafetyNote>{t('photoNeedsAi')}</SafetyNote>}
                  <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden"
                    onChange={(e) => pickPhoto(e.target.files?.[0])} />
                  <button onClick={() => fileRef.current?.click()}
                    className="grid min-h-56 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-2 hover:border-brand">
                    {photo ? (
                      <img src={photo} alt="Prescription preview" className="max-h-80 object-contain" />
                    ) : (
                      <span className="flex flex-col items-center gap-2 p-6 text-muted">
                        <Camera className="size-10" /> <span className="font-semibold">{t('choosePhoto')}</span>
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={text}
                    onChange={(e) => { setText(e.target.value); setIsSample(false) }}
                    rows={9}
                    placeholder={t('pasteHere')}
                    className="w-full rounded-xl border border-line bg-surface p-4 font-mono text-[0.95rem] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                  <button onClick={loadSample} className="w-fit rounded-lg px-2 py-1.5 text-sm font-semibold text-brand hover:bg-brand-soft">
                    {t('trySample')}
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <span className="font-semibold">{t('explainIn')}</span>
                <LanguageChips value={lang} onChange={setLang} />
              </div>

              {error && <ErrorNote message={error} />}

              <Button size="lg" icon={<ScanLine className="size-5" />} disabled={!canSubmit} loading={busy} onClick={submit}>
                {busy ? t('reading') : t('readPrescription')}
              </Button>
            </Card>

            {hasRecent && recent.data && (
            <div className="flex flex-col gap-4">
              {(
                <Card className="p-5">
                  <h2 className="mb-3 font-bold">{t('recentScans')}</h2>
                  <ul className="flex flex-col gap-1">
                    {recent.data.map((r) => (
                      <li key={r.id}>
                        <button onClick={() => setParams({ id: String(r.id) })}
                          className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-surface-2">
                          <FileText className="size-4 text-muted" />
                          <span className="flex-1 text-sm font-medium">{r.firstMedicine} {r.itemCount > 1 && `+${r.itemCount - 1}`}</span>
                          {r.unclearCount > 0 && <AlertTriangle className="size-4 text-warn" />}
                          <span className="text-xs text-muted">{new Date(r.createdAt).toLocaleDateString()}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
