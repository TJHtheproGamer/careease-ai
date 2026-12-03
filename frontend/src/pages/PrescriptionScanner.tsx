import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { AlertTriangle, Bell, Camera, Check, ClipboardType, FileText, RotateCcw, ScanLine, Sparkles } from 'lucide-react'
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

function ItemCard({ item, lang, index }: { item: RxItem; lang: Lang; index: number }) {
  const { t } = usePreferences()
  const [state, setState] = useState<'idle' | 'saving' | 'added' | 'error'>('idle')
  const [error, setError] = useState('')
  const unclear = item.flags.length > 0

  const addReminders = async () => {
    setState('saving')
    try {
      await api.addMedication({
        name: item.name,
        dosage: [item.strength, item.form].filter(Boolean).join(' '),
        instructions: item.originalText.replace(/\s+/g, ' ').slice(0, 300),
        source: 'PRESCRIPTION',
        reminders: item.suggestedReminders,
      })
      setState('added')
    } catch (e) {
      setError((e as Error).message)
      setState('error')
    }
  }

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
              {item.frequency && <Badge tone="accent">{item.frequency}</Badge>}
              {item.durationDays > 0 && <Badge tone="neutral">{item.durationDays} d</Badge>}
            </div>

            {item.simplified ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-2 p-4">
                <p className="flex-1 text-lg font-semibold leading-relaxed">{item.simplified}</p>
                <SpeakButton text={`${item.name}. ${item.simplified}`} />
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-warn-soft p-4 font-semibold text-warn">{t('checkWithPharmacist')}</p>
            )}
            {lang !== 'en' && item.simplifiedEnglish && (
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

            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-muted">{t('originalText')}</summary>
              <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-surface-2 p-3 font-mono text-[0.85rem]">{item.originalText}</pre>
            </details>
          </div>
        </div>

        {item.suggestedReminders.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-surface-2/60 px-5 py-3">
            <div className="flex-1 text-sm text-muted">
              {t('suggestedTimes')}:{' '}
              <span className="font-semibold text-ink">{item.suggestedReminders.map((r) => formatTime(r.time)).join(' · ')}</span>
            </div>
            {state === 'added' ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ok"><Check className="size-5" /> {t('added')}</span>
            ) : (
              <Button variant="secondary" icon={<Bell className="size-4" />} loading={state === 'saving'} onClick={addReminders}>
                {t('addToReminders')}
              </Button>
            )}
            {state === 'error' && <span className="w-full text-sm text-danger">{error}</span>}
          </div>
        )}
      </Card>
    </motion.div>
  )
}

function ResultView({ rx, lang, onLang, onReset }: { rx: Prescription; lang: Lang; onLang: (l: Lang) => void; onReset: () => void }) {
  const noAi = useNoAiKey()
  const { t } = usePreferences()
  const status = useSystemStatus()
  const sourceLabel = rx.source === 'PHOTO' ? 'Photo read by AI' : rx.source === 'SAMPLE' ? 'Sample prescription (fictional)' : 'Typed text'
  const allSimple = rx.items.map((i) => (i.simplified ? `${i.name}. ${i.simplified}` : `${i.name}. ${t('checkWithPharmacist')}`)).join(' ')

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-wrap items-center gap-4 p-5">
        <div className="grid size-12 place-items-center rounded-2xl bg-brand text-white"><FileText className="size-6" /></div>
        <div className="flex-1">
          <div className="text-xl font-bold">{rx.items.length} {t('medicinesFound')}</div>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge tone={rx.source === 'SAMPLE' ? 'warn' : 'neutral'}>{sourceLabel}</Badge>
            {rx.unclearCount > 0 && <Badge tone="warn"><AlertTriangle className="size-3" /> {rx.unclearCount} {t('needsChecking')}</Badge>}
          </div>
        </div>
        <SpeakButton text={allSimple} label={t('readAloud')} />
        <Button variant="ghost" icon={<RotateCcw className="size-4" />} onClick={onReset}>{t('scanAnother')}</Button>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold">{t('explainIn')}:</span>
        <LanguageChips value={lang} onChange={onLang} />
      </div>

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

      {rx.otherText && (
        <details className="rounded-2xl border border-line bg-surface p-5 text-sm">
          <summary className="cursor-pointer font-semibold">{t('originalText')}</summary>
          <pre className="mt-3 whitespace-pre-wrap font-mono">{rx.originalText}</pre>
        </details>
      )}

      <SafetyNote>{rx.confirmNote}</SafetyNote>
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

  // open a saved prescription, e.g. from the voice assistant (?id=3)
  const idParam = params.get('id')
  useEffect(() => {
    if (idParam) api.prescription(Number(idParam), lang).then(setRx).catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idParam])

  const changeLang = async (l: Lang) => {
    setLang(l)
    if (rx) setRx(await api.prescription(rx.id, l))
  }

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
      <PageHeader back="/medibridge" icon={<ScanLine className="size-6" />} title={t('scanTitle')} subtitle={t('scanIntro')} />

      <AnimatePresence mode="wait">
        {rx ? (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ResultView rx={rx} lang={lang} onLang={changeLang} onReset={reset} />
          </motion.div>
        ) : (
          <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-6 lg:grid-cols-3">
            <Card className="flex flex-col gap-5 p-5 lg:col-span-2">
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

            <div className="flex flex-col gap-4">
              <SafetyNote>{t('safetyNote')}</SafetyNote>
              {recent.data && recent.data.length > 0 && (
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
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
