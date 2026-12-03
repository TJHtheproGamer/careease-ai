import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import {
  BookOpenText, Languages, ListChecks, Loader2, Mic, MicOff, Play, Plus, Printer, Send, Sparkles, Square,
  Stethoscope, Undo2, User, Volume2,
} from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { LANGUAGES } from '../i18n/strings'
import {
  api, ApiError, type Lang, type Phrase, type Speaker, type Term, type TermLookup, type Utterance, type Visit,
  type VisitReport, type VisitSummary,
} from '../lib/api'
import { listen, recognitionSupported } from '../lib/recognition'
import { speak } from '../lib/speech'
import { Badge, Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'
import { useNoAiKey } from '../lib/SystemStatus'

type Tab = 'talk' | 'summary' | 'terms'

const nativeName = (l: Lang) => LANGUAGES.find((x) => x.code === l)?.native ?? l
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function MediTranslate() {
  const { t, prefs } = usePreferences()
  const [tab, setTab] = useState<Tab>('talk')
  const [visit, setVisit] = useState<Visit | null>(null)
  const [visits, setVisits] = useState<VisitSummary[]>([])
  const [phrases, setPhrases] = useState<Phrase[]>([])
  const [script, setScript] = useState<string[]>([])
  const [doctorLang, setDoctorLang] = useState<Lang>('en')
  const [patientLang, setPatientLang] = useState<Lang>(prefs.language === 'en' ? 'ms' : prefs.language)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [playing, setPlaying] = useState(false)
  const stopDemo = useRef(false)
  const endRef = useRef<HTMLDivElement>(null)

  const refreshVisits = useCallback(() => api.visits().then(setVisits).catch(() => {}), [])

  const startVisit = useCallback(async (d: Lang, p: Lang, previous: Visit | null = null) => {
    // an empty visit is replaced instead of being kept in the history
    if (previous && previous.utterances.length === 0) await api.deleteVisit(previous.id).catch(() => {})
    const v = await api.startVisit(d, p)
    setVisit(v)
    refreshVisits()
    return v
  }, [refreshVisits])

  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current) return // React dev mode runs effects twice; only create one visit
    loaded.current = true
    api.phrases().then((r) => { setPhrases(r.phrases); setScript(r.demoScript) }).catch((e) => setError(e.message))
    api.visits().then(async (list) => {
      setVisits(list)
      if (list.length > 0) {
        const v = await api.visit(list[0].id)
        setVisit(v)
        setDoctorLang(v.doctorLang)
        setPatientLang(v.patientLang)
      } else {
        await startVisit('en', prefs.language === 'en' ? 'ms' : prefs.language)
      }
    }).catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [visit?.utterances.length])

  const say = async (speaker: Speaker, text: string, current = visit) => {
    if (!current || !text.trim()) return null
    setError(null)
    try {
      const u = await api.say(current.id, speaker, text)
      setVisit((v) => (v && v.id === current.id ? { ...v, utterances: [...v.utterances, u], utteranceCount: v.utteranceCount + 1 } : v))
      if (u.translated && prefs.voiceMode) speak(u.translated, u.toLang)
      return u
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
      return null
    }
  }

  const newVisit = async (d = doctorLang, p = patientLang) => {
    setBusy(true)
    try {
      await startVisit(d, p, visit)
      setTab('talk')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const changeLang = (side: Speaker, l: Lang) => {
    const d = side === 'DOCTOR' ? l : doctorLang
    const p = side === 'PATIENT' ? l : patientLang
    setDoctorLang(d)
    setPatientLang(p)
    newVisit(d, p)
  }

  const playDemo = async () => {
    stopDemo.current = false
    setPlaying(true)
    setTab('talk')
    try {
      const v = await startVisit(doctorLang, patientLang, visit)
      for (const id of script) {
        if (stopDemo.current) break
        const ph = phrases.find((x) => x.id === id)
        if (!ph) continue
        await say(ph.side, ph.side === 'DOCTOR' ? ph[doctorLang] : ph[patientLang], v)
        await wait(prefs.reduceMotion ? 150 : 900)
      }
    } finally {
      setPlaying(false)
      refreshVisits()
    }
  }

  const undo = async () => {
    if (!visit || visit.utterances.length === 0) return
    try {
      await api.undo(visit.id)
      setVisit({ ...visit, utterances: visit.utterances.slice(0, -1), utteranceCount: visit.utteranceCount - 1 })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    }
  }

  const openVisit = async (id: number) => {
    const v = await api.visit(id)
    setVisit(v)
    setDoctorLang(v.doctorLang)
    setPatientLang(v.patientLang)
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden">
      <PageHeader
        back="/dashboard"
        icon={<Languages className="size-6" />}
        title="MediTranslate"
        subtitle={t('mtIntro')}
        actions={
          <div className="flex flex-wrap gap-2">
            {playing ? (
              <Button variant="secondary" icon={<Square className="size-4" />} onClick={() => { stopDemo.current = true }}>{t('mgStop')}</Button>
            ) : (
              <Button variant="secondary" icon={<Play className="size-4" />} onClick={playDemo} disabled={!script.length}>
                {t('mtDemoVisit')}
              </Button>
            )}
            <Button icon={<Plus className="size-4" />} onClick={() => newVisit()} loading={busy} disabled={playing}>
              {t('mtNewVisit')}
            </Button>
          </div>
        }
      />
      </div>

      {/* languages + past visits */}
      <Card className="flex flex-wrap items-end gap-4 p-4 print:hidden">
        <LangSelect label={t('mtDoctor')} icon={<Stethoscope className="size-4" />} value={doctorLang} disabled={playing}
          onChange={(l) => changeLang('DOCTOR', l)} />
        <span className="hidden pb-2.5 text-xl text-muted sm:block" aria-hidden>⇄</span>
        <LangSelect label={t('mtPatient')} icon={<User className="size-4" />} value={patientLang} disabled={playing}
          onChange={(l) => changeLang('PATIENT', l)} />
        {visits.filter((v) => v.utteranceCount > 0).length > 1 && (
          <label className="flex w-full min-w-0 flex-col gap-1 text-sm font-semibold text-muted sm:ml-auto sm:w-auto">
            {t('mtPastVisits')}
            <select
              className="min-h-11 w-full max-w-full truncate rounded-xl border border-line bg-surface px-3 text-ink sm:max-w-80"
              value={visit?.id ?? ''}
              disabled={playing}
              onChange={(e) => openVisit(Number(e.target.value))}
            >
              {visits.filter((v) => v.utteranceCount > 0 || v.id === visit?.id).map((v) => (
                <option key={v.id} value={v.id}>
                  {new Date(v.startedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · {v.title} ({v.utteranceCount})
                </option>
              ))}
            </select>
          </label>
        )}
      </Card>

      {/* tabs */}
      <div role="tablist" className="print:hidden flex gap-1 rounded-2xl bg-surface-2 p-1">
        {([
          ['talk', t('mtConversation'), Languages],
          ['summary', t('mtSummary'), ListChecks],
          ['terms', t('mtTerms'), BookOpenText],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={clsx('flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-center text-sm font-semibold leading-tight transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-base',
              tab === key ? 'bg-surface text-brand shadow-sm' : 'text-muted hover:text-ink')}
          >
            <Icon className="size-4 shrink-0" aria-hidden /> <span className="min-w-0 break-words">{label}</span>
          </button>
        ))}
      </div>

      {error && <ErrorNote message={error} />}

      {tab === 'talk' && (
        <>
          <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <SpeakerPanel speaker="DOCTOR" lang={doctorLang} phrases={phrases} disabled={!visit || playing}
              onSend={(text) => say('DOCTOR', text)} />
            <SpeakerPanel speaker="PATIENT" lang={patientLang} phrases={phrases} disabled={!visit || playing}
              onSend={(text) => say('PATIENT', text)} />
          </div>

          <Card className="p-4 md:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">{t('mtConversation')}</h2>
              <Button variant="ghost" icon={<Undo2 className="size-4" />} onClick={undo}
                disabled={!visit || visit.utterances.length === 0 || playing}>{t('mtUndo')}</Button>
            </div>
            {!visit ? (
              <Skeleton className="h-32" />
            ) : visit.utterances.length === 0 ? (
              <p className="rounded-xl bg-surface-2 p-6 text-center text-muted">{t('mtEmpty')}</p>
            ) : (
              <ol className="space-y-3">
                <AnimatePresence initial={false}>
                  {visit.utterances.map((u) => <Bubble key={u.id} u={u} />)}
                </AnimatePresence>
              </ol>
            )}
            <div ref={endRef} />
          </Card>
          <SafetyNote>{t('mtSafety')}</SafetyNote>
        </>
      )}

      {tab === 'summary' && visit && <SummaryTab visit={visit} lang={visit.patientLang} />}
      {tab === 'terms' && <TermsTab />}
    </div>
  )
}

function LangSelect({ label, icon, value, onChange, disabled }: {
  label: string; icon: ReactNode; value: Lang; onChange: (l: Lang) => void; disabled?: boolean
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
      <span className="flex items-center gap-1.5">{icon}{label}</span>
      <select
        className="min-h-11 min-w-44 rounded-xl border border-line bg-surface px-3 text-base text-ink"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as Lang)}
      >
        {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
      </select>
    </label>
  )
}

function SpeakerPanel({ speaker, lang, phrases, onSend, disabled }: {
  speaker: Speaker; lang: Lang; phrases: Phrase[]; onSend: (text: string) => Promise<Utterance | null>; disabled: boolean
}) {
  const { t } = usePreferences()
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const [sending, setSending] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const stopRef = useRef<() => void>(() => {})
  const doctor = speaker === 'DOCTOR'
  const mine = phrases.filter((p) => p.side === speaker)
  const shown = showAll ? mine : mine.slice(0, 5)

  const send = async (value = text) => {
    if (!value.trim()) return
    setSending(true)
    const u = await onSend(value)
    setSending(false)
    if (u) setText('')
  }

  const toggleMic = () => {
    if (listening) {
      stopRef.current()
      return
    }
    setMicError(null)
    setListening(true)
    stopRef.current = listen(lang, setText, (final) => {
      setListening(false)
      if (final) send(final)
    }, (msg) => {
      setListening(false)
      setMicError(msg === 'unsupported' ? t('speechUnsupported') : msg)
    })
  }

  return (
    <Card className={clsx('flex flex-col gap-3 border-t-4 p-4 md:p-5', doctor ? 'border-t-brand' : 'border-t-accent')}>
      <div className="flex items-center gap-2">
        <span className={clsx('grid size-9 place-items-center rounded-xl', doctor ? 'bg-brand-soft text-brand' : 'bg-accent-soft text-accent')}>
          {doctor ? <Stethoscope className="size-5" aria-hidden /> : <User className="size-5" aria-hidden />}
        </span>
        <h2 className="text-lg font-bold">{doctor ? t('mtDoctor') : t('mtPatient')}</h2>
        <Badge className="ml-auto">{nativeName(lang)}</Badge>
      </div>

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send() }}>
        <button
          type="button"
          onClick={toggleMic}
          disabled={disabled || !recognitionSupported}
          aria-label={listening ? t('mtListening') : 'Microphone'}
          title={recognitionSupported ? undefined : t('speechUnsupported')}
          className={clsx('grid size-12 shrink-0 place-items-center rounded-xl text-white transition-colors disabled:opacity-50',
            listening ? 'animate-pulse bg-danger' : doctor ? 'bg-brand hover:bg-brand-strong' : 'bg-accent hover:brightness-95')}
        >
          {listening ? <MicOff className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={listening ? t('mtListening') : t('mtTypeHere')}
          lang={lang}
          disabled={disabled}
          maxLength={500}
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-base"
        />
        <Button type="submit" disabled={disabled || !text.trim()} loading={sending} aria-label={t('send')} icon={<Send className="size-4" />} />
      </form>
      {micError && <p className="text-sm text-danger">{micError}</p>}

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t('mtQuickPhrases')}</p>
        <div className="flex flex-wrap gap-2">
          {shown.map((p) => (
            <button
              key={p.id}
              disabled={disabled}
              onClick={() => send(p[lang])}
              lang={lang}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-left text-sm hover:border-brand hover:text-brand disabled:opacity-50"
            >
              {p[lang]}
            </button>
          ))}
          {mine.length > 5 && (
            <button onClick={() => setShowAll(!showAll)} className="px-2 text-sm font-semibold text-brand">
              {showAll ? '−' : `+${mine.length - 5}`}
            </button>
          )}
        </div>
      </div>
    </Card>
  )
}

function Bubble({ u }: { u: Utterance }) {
  const { t } = usePreferences()
  const doctor = u.speaker === 'DOCTOR'
  const translated = u.method !== 'NONE' && u.translated
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={clsx('flex', doctor ? 'justify-start' : 'justify-end')}
    >
      <div className={clsx('max-w-[85%] rounded-2xl p-4', doctor ? 'rounded-tl-sm bg-brand-soft' : 'rounded-tr-sm bg-accent-soft')}>
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
          {doctor ? <Stethoscope className="size-3.5" aria-hidden /> : <User className="size-3.5" aria-hidden />}
          {doctor ? t('mtDoctor') : t('mtPatient')}
          {u.method === 'PHRASEBOOK' && <Badge tone="ok">{t('mtViaPhrasebook')}</Badge>}
          {u.method === 'AI' && <Badge tone="brand"><Sparkles className="size-3" aria-hidden />{t('mtViaAi')}</Badge>}
          {u.method === 'NONE' && <Badge tone="warn">{t('mtNotTranslated')}</Badge>}
        </div>
        {translated ? (
          <>
            <p className="text-lg font-semibold leading-snug" lang={u.toLang}>{u.translated}</p>
            <p className="mt-1 text-sm text-muted" lang={u.fromLang}>{u.original}</p>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold leading-snug" lang={u.fromLang}>{u.original}</p>
            {u.method === 'NONE' && <p className="mt-1 text-sm text-warn">{t('mtNotTranslatedHelp')}</p>}
          </>
        )}
        {translated && (
          <button
            onClick={() => speak(u.translated!, u.toLang)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-accent hover:bg-surface"
          >
            <Volume2 className="size-4" aria-hidden /> {nativeName(u.toLang)}
          </button>
        )}
      </div>
    </motion.li>
  )
}

function SummaryTab({ visit, lang }: { visit: Visit; lang: Lang }) {
  const noAi = useNoAiKey()
  const { t } = usePreferences()
  const [report, setReport] = useState<VisitReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [writing, setWriting] = useState(false)

  useEffect(() => {
    setReport(null)
    api.visitSummary(visit.id, lang).then(setReport).catch((e) => setError(e.message))
  }, [visit.id, visit.utterances.length, lang])

  const writeAi = async () => {
    setWriting(true)
    setError(null)
    try {
      setReport(await api.writeAiSummary(visit.id, lang))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    } finally {
      setWriting(false)
    }
  }

  if (error) return <ErrorNote message={error} />
  if (!report) return <Skeleton className="h-64" />
  if (report.utteranceCount === 0) return <p className="rounded-xl bg-surface-2 p-6 text-center text-muted">{t('mtSummaryEmpty')}</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{report.title}</h2>
          <p className="text-sm text-muted">
            {new Date(report.startedAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })} · {t('mtSummaryIntro')}
          </p>
        </div>
        <Button variant="secondary" className="print:hidden" icon={<Printer className="size-4" />} onClick={() => window.print()}>{t('mtPrint')}</Button>
      </div>

      {report.untranslatedCount > 0 && (
        <SafetyNote>{report.untranslatedCount} × {t('mtNotTranslated')}. {t('mtNotTranslatedHelp')}</SafetyNote>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {report.sections.map((s) => (
          <Card key={s.key} className={clsx('p-5', s.key === 'WARNING' && 'border-danger/40 bg-danger-soft')}>
            <h3 className={clsx('text-lg font-bold', s.key === 'WARNING' && 'text-danger')}>{s.title}</h3>
            <p className="mb-3 text-sm text-muted">{s.tip}</p>
            <ul className="space-y-2">
              {s.items.map((it, i) => (
                <li key={i} className="rounded-xl bg-surface-2 p-3">
                  <p className="font-semibold" lang={lang}>“{it.text}”</p>
                  {it.original && <p className="text-sm text-muted">{it.original}</p>}
                  <p className="mt-1 text-xs text-muted">
                    {it.speaker === 'DOCTOR' ? t('mtDoctor') : t('mtPatient')}
                    {it.method === 'NONE' && ` · ${t('mtNotTranslated')}`}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      {report.terms.length > 0 && (
        <Card className="p-5">
          <h3 className="mb-3 text-lg font-bold">{t('mtTermsUsed')}</h3>
          <TermList terms={report.terms} />
        </Card>
      )}

      <Card className="p-5">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="size-5 text-brand" aria-hidden />
          <h3 className="text-lg font-bold">{t('mtAiSummary')}</h3>
          {!report.aiLive && <Badge tone="warn">{t(noAi)}</Badge>}
        </div>
        {report.aiSummary ? (
          <p className="whitespace-pre-line" lang={lang}>{report.aiSummary}</p>
        ) : report.aiLive ? (
          <Button onClick={writeAi} loading={writing} icon={<Sparkles className="size-4" />}>{t('mtWriteAiSummary')}</Button>
        ) : (
          <p className="text-sm text-muted">{t('mtAiSummaryDemo')}</p>
        )}
        {report.aiSummary && report.aiLive && (
          <Button variant="ghost" className="mt-2" onClick={writeAi} loading={writing}>{t('mtWriteAiSummary')}</Button>
        )}
      </Card>
      <SafetyNote>{t('mtSafety')}</SafetyNote>
    </div>
  )
}

function TermList({ terms }: { terms: Term[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {terms.map((x) => (
        <div key={x.term} className="rounded-xl border border-line p-3">
          <dt className="font-bold text-brand">{x.term}</dt>
          <dd className="mt-1">{x.plain}</dd>
          <button onClick={() => speak(x.plain)} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-accent">
            <Volume2 className="size-4" aria-hidden />
          </button>
        </div>
      ))}
    </dl>
  )
}

function TermsTab() {
  const noAi = useNoAiKey()
  const { t, prefs } = usePreferences()
  const [text, setText] = useState('')
  const [glossary, setGlossary] = useState<Term[]>([])
  const [result, setResult] = useState<TermLookup | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.glossary(prefs.language).then(setGlossary).catch(() => {})
  }, [prefs.language])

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
    <div className="space-y-4">
      <Card className="p-5">
        <p className="mb-3 text-muted">{t('mtTermsIntro')}</p>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); explain() }}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder="e.g. HbA1c, hypertension, 高血压, kencing manis"
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-base"
          />
          <Button type="submit" loading={loading} disabled={!text.trim()}>{t('mtExplain')}</Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {glossary.map((g) => (
            <button key={g.term} onClick={() => explain(g.term)}
              className="rounded-full bg-surface-2 px-3 py-1 text-sm font-medium hover:bg-brand-soft hover:text-brand">
              {g.term}
            </button>
          ))}
        </div>
      </Card>

      {error && <ErrorNote message={error} />}
      {loading && <div className="flex justify-center p-6"><Loader2 className="size-6 animate-spin text-brand" /></div>}
      {result && !loading && (
        <Card className="p-5">
          {result.terms.length > 0 && <TermList terms={result.terms} />}
          {result.aiExplanation && (
            <div className="mt-3 rounded-xl bg-brand-soft p-4">
              <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-brand">
                <Sparkles className="size-4" aria-hidden /> {t('mtAiExplanation')}
              </p>
              <p>{result.aiExplanation}</p>
            </div>
          )}
          {result.terms.length === 0 && !result.aiExplanation && (
            <p className="text-muted">{t('mtNoTerms')}{!result.aiLive && ` (${t(noAi)})`}</p>
          )}
        </Card>
      )}
      <SafetyNote>{t('mtSafety')}</SafetyNote>
    </div>
  )
}
