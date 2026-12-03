import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { CalendarCheck, Check, ChevronRight, ListChecks, MapPin, Pill, Plus } from 'lucide-react'
import { api, formatTime, type Appointment, type Lang, type ScheduleItem } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { Card, Skeleton, SpeakButton } from './ui'
import { PhoneReminders } from './PhoneReminders'

const TEXT: Record<Lang, {
  title: string; done: (d: number, n: number) => string; allDone: string; nothing: string; medicines: string
  appointments: string; nextUp: string; due: string; visitDone: string; take: string; taken: string; undo: string
}> = {
  en: { title: "Today's to-do", done: (d, n) => `${d} of ${n} done`, allDone: 'All done for today. Well done!', nothing: 'Nothing planned for today.', medicines: 'Medicines', appointments: 'Appointments', nextUp: 'Next up', due: 'Due now', visitDone: 'Visit time has passed', take: 'Mark taken', taken: 'Taken', undo: 'Undo' },
  ms: { title: 'Senarai tugas hari ini', done: (d, n) => `${d} daripada ${n} selesai`, allDone: 'Semua selesai hari ini. Syabas!', nothing: 'Tiada apa-apa dirancang hari ini.', medicines: 'Ubat', appointments: 'Temujanji', nextUp: 'Seterusnya', due: 'Masa sekarang', visitDone: 'Masa lawatan sudah lepas', take: 'Tanda diambil', taken: 'Diambil', undo: 'Batal' },
  zh: { title: '今天要做的事', done: (d, n) => `已完成 ${d}/${n}`, allDone: '今天的事都做完了，做得好！', nothing: '今天没有安排。', medicines: '药物', appointments: '预约', nextUp: '下一项', due: '现在该做', visitDone: '看诊时间已过', take: '标记已服', taken: '已服', undo: '撤销' },
  ta: { title: 'இன்று செய்ய வேண்டியவை', done: (d, n) => `${n} இல் ${d} முடிந்தது`, allDone: 'இன்று எல்லாம் முடிந்தது. நன்று!', nothing: 'இன்று எதுவும் திட்டமிடப்படவில்லை.', medicines: 'மருந்துகள்', appointments: 'சந்திப்புகள்', nextUp: 'அடுத்தது', due: 'இப்போது', visitDone: 'சந்திப்பு நேரம் கடந்தது', take: 'எடுத்ததாகக் குறி', taken: 'எடுத்தது', undo: 'செயல்தவிர்' },
}

type Item =
  | { kind: 'dose'; at: number; done: boolean; dose: ScheduleItem }
  | { kind: 'visit'; at: number; done: boolean; visit: Appointment }

/**
 * Today's medicines and doctor visits as one timeline, in time order: a time column, a line with a dot for
 * each step (a tick once it is done) and the step itself. The first step not yet done is marked "Next up".
 */
export function TodayTodo({ doses, totalDoses, visits, loading, onDose }: {
  doses: ScheduleItem[]
  totalDoses: ScheduleItem[]
  visits: Appointment[]
  loading: boolean
  onDose: (d: ScheduleItem) => void
}) {
  const { prefs, speak, t } = usePreferences()
  const x = TEXT[prefs.language]
  const now = new Date()
  const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))

  const items: Item[] = [
    ...doses.map((dose): Item => ({ kind: 'dose', at: minutes(dose.time), done: dose.status === 'TAKEN', dose })),
    ...visits.map((visit): Item => {
      const w = new Date(visit.when)
      return { kind: 'visit', at: w.getHours() * 60 + w.getMinutes(), done: w < now, visit }
    }),
  ].sort((a, b) => a.at - b.at)

  const total = totalDoses.length + visits.length
  const done = totalDoses.filter((d) => d.status === 'TAKEN').length + visits.filter((v) => new Date(v.when) < now).length
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  const nextIndex = items.findIndex((i) => !i.done)

  return (
    <Card className="p-4 sm:p-5 lg:col-span-3">
      {/* header: title, progress and the two places to see everything */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand sm:size-11 sm:rounded-2xl"><ListChecks className="size-5 sm:size-6" aria-hidden /></span>
          <div>
            <h2 className="text-lg font-extrabold leading-tight">{x.title}</h2>
            <p className="text-sm font-semibold text-muted">{total === 0 ? x.nothing : done === total ? x.allDone : x.done(done, total)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Link to="/medibridge/reminders" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-bold text-ink hover:border-brand/50 sm:px-3 sm:text-sm hover:text-brand">
            <Pill className="size-3.5" aria-hidden />{x.medicines}
          </Link>
          <Link to="/medibridge/appointments" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-bold text-ink hover:border-amber-400/60 sm:px-3 sm:text-sm hover:text-amber-300">
            <CalendarCheck className="size-3.5" aria-hidden />{x.appointments}
          </Link>
        </div>
      </div>
      {total > 0 && (
        <div className="mt-3 h-2 overflow-hidden sm:mt-4 rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={x.done(done, total)}>
          <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-emerald-300" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
        </div>
      )}

      <div className="mt-3 sm:mt-5">
        {loading ? (
          <div className="flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface-2/60 p-6 text-center">
            <p className="text-muted">{x.nothing}</p>
            <Link to="/medibridge/reminders" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand px-4 font-bold text-white hover:bg-brand-strong">
              <Plus className="size-4" aria-hidden /> {t('addMedicine')}
            </Link>
          </div>
        ) : (
          <ol className="relative">
            {items.map((item, i) => {
              const last = i === items.length - 1
              const isNext = i === nextIndex
              const time = item.kind === 'dose'
                ? formatTime(item.dose.time)
                : formatTime(item.visit.when.slice(11, 16) + ':00')
              return (
                <motion.li key={item.kind + (item.kind === 'dose' ? item.dose.reminderId : item.visit.id)}
                  layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-[3.4rem_1.5rem_1fr] gap-x-1.5 sm:grid-cols-[5rem_2rem_1fr] sm:gap-x-2">
                  {/* time */}
                  <p className={clsx('pt-2.5 text-right text-xs font-bold tabular-nums sm:pt-3 sm:text-sm', item.done ? 'text-muted' : isNext ? 'text-ink' : 'text-muted')}>{time}</p>
                  {/* rail */}
                  <div className="relative flex justify-center">
                    {!last && <span className={clsx('absolute top-9 bottom-0 w-0.5', item.done ? 'bg-ok/50' : 'bg-line')} aria-hidden />}
                    <span className={clsx('relative mt-2.5 grid size-7 place-items-center rounded-full ring-4 ring-surface',
                      item.done ? 'bg-ok text-white'
                        : item.kind === 'visit' ? 'tone-amber'
                          : isNext ? 'bg-brand text-white' : 'border-2 border-line bg-surface')}>
                      {item.done ? <Check className="size-4" aria-hidden />
                        : item.kind === 'visit' ? <CalendarCheck className="size-3.5" aria-hidden />
                          : isNext ? <Pill className="size-3.5" aria-hidden /> : null}
                      {isNext && !item.done && <span className="absolute inset-0 animate-ping rounded-full bg-brand/30" aria-hidden />}
                    </span>
                  </div>
                  {/* the step */}
                  <div className={clsx('pb-3', last && 'pb-0')}>
                    {item.kind === 'dose'
                      ? <DoseStep dose={item.dose} isNext={isNext} onChange={onDose} text={x} speakTaken={(name) => prefs.voiceMode && speak(`${name}: ${t('taken')}`)} />
                      : <VisitStep visit={item.visit} done={item.done} isNext={isNext} text={x} time={time} />}
                  </div>
                </motion.li>
              )
            })}
          </ol>
        )}
      </div>
      {!loading && items.length > 0 && <PhoneReminders href="/api/calendar.ics" lang={prefs.language} className="mt-3 sm:mt-4" />}
    </Card>
  )
}

function DoseStep({ dose, isNext, onChange, text: x, speakTaken }: {
  dose: ScheduleItem; isNext: boolean; onChange: (d: ScheduleItem) => void; text: typeof TEXT.en; speakTaken: (name: string) => void
}) {
  const [busy, setBusy] = useState(false)
  const taken = dose.status === 'TAKEN'
  const toggle = async () => {
    setBusy(true)
    try {
      onChange(await api.markTaken(dose.reminderId, !taken))
      if (!taken) speakTaken(dose.medicationName)
    } finally {
      setBusy(false)
    }
  }
  const spoken = [formatTime(dose.time), dose.medicationName, dose.dosage, dose.instructions].filter(Boolean).join('. ')
  return (
    <div className={clsx('flex items-center gap-2 rounded-2xl border p-2.5 transition-colors sm:gap-3 sm:p-3',
      taken ? 'border-transparent bg-ok-soft/60'
        : dose.status === 'DUE' ? 'border-warn/40 bg-warn-soft'
          : isNext ? 'border-brand/40 bg-brand-soft/40' : 'border-line bg-surface-2/50')}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {isNext && !taken && <span className="rounded-full bg-brand px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wide text-white">{dose.status === 'DUE' ? x.due : x.nextUp}</span>}
          <span className={clsx('font-bold', taken && 'text-muted line-through decoration-2')}>{dose.medicationName}</span>
          {dose.dosage && <span className="text-sm text-muted">{dose.dosage}</span>}
        </div>
        {(dose.label || dose.instructions) && <p className="mt-0.5 truncate text-sm text-muted">{[dose.label, dose.instructions].filter(Boolean).join(' · ')}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <SpeakButton text={spoken} />
        <button onClick={toggle} disabled={busy} aria-pressed={taken}
          className={clsx('inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-sm font-bold transition-colors disabled:opacity-60 sm:px-3.5',
            taken ? 'text-ok hover:bg-surface' : 'bg-brand text-white hover:bg-brand-strong')}>
          {taken ? x.undo : <><Check className="size-5 sm:size-4" aria-hidden /><span className="sr-only sm:not-sr-only">{x.take}</span></>}
        </button>
      </div>
    </div>
  )
}

function VisitStep({ visit, done, isNext, text: x, time }: { visit: Appointment; done: boolean; isNext: boolean; text: typeof TEXT.en; time: string }) {
  return (
    <Link to="/medibridge/appointments"
      className={clsx('group flex items-center gap-2 rounded-2xl border p-2.5 transition-colors sm:gap-3 sm:p-3',
        done ? 'border-transparent bg-surface-2/50' : 'border-amber-400/35 bg-amber-400/[0.07] hover:border-amber-400/60')}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {isNext && !done && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wide text-[#3a2600]">{x.nextUp}</span>}
          <span className={clsx('min-w-0 truncate font-bold', done && 'text-muted')}>{visit.title}</span>
        </div>
        <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{done ? x.visitDone : visit.place}</span>
        </p>
      </div>
      <span onClick={(e) => e.preventDefault()}><SpeakButton text={`${time}. ${visit.title}. ${visit.place}`} /></span>
      <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  )
}
