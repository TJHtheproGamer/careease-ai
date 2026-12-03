import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { CalendarCheck, Clock, MapPin, Plus } from 'lucide-react'
import { api, type Lang } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { LOCALE } from '../i18n/care'
import { Card, ErrorNote, PageHeader, Skeleton, SpeakButton } from '../components/ui'

export const APPT_TEXT: Record<Lang, {
  tile: string; title: string; subtitle: string; none: string; book: string; next: string; at: (when: string, place: string) => string
}> = {
  en: { tile: 'My appointments', title: 'My appointments', subtitle: 'Your coming doctor visits, the soonest first.', none: 'You have no upcoming appointments.', book: 'Book a doctor visit', next: 'Next', at: (w, p) => `${w}, at ${p}.` },
  ms: { tile: 'Temujanji saya', title: 'Temujanji saya', subtitle: 'Lawatan doktor anda yang akan datang, yang terdekat dahulu.', none: 'Anda tiada temujanji akan datang.', book: 'Buat temujanji doktor', next: 'Seterusnya', at: (w, p) => `${w}, di ${p}.` },
  zh: { tile: '我的预约', title: '我的预约', subtitle: '您即将到来的看诊，最近的排在前面。', none: '您没有即将到来的预约。', book: '预约看医生', next: '下一个', at: (w, p) => `${w}，在${p}。` },
  ta: { tile: 'என் சந்திப்புகள்', title: 'என் சந்திப்புகள்', subtitle: 'வரவிருக்கும் மருத்துவர் சந்திப்புகள், அருகிலுள்ளது முதலில்.', none: 'உங்களுக்கு வரவிருக்கும் சந்திப்புகள் இல்லை.', book: 'மருத்துவரைப் பார்க்க முன்பதிவு', next: 'அடுத்தது', at: (w, p) => `${w}, ${p} இல்.` },
}

/** The person's upcoming appointments, read from the Java AppointmentBook (soonest first). */
export default function MyAppointments() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const x = APPT_TEXT[lang]
  const list = useAsync(api.upcomingAppointments, [])
  const day = (iso: string) => new Date(iso).toLocaleDateString(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long' })
  const time = (iso: string) => new Date(iso).toLocaleTimeString(LOCALE[lang], { hour: 'numeric', minute: '2-digit' })

  return (
    <>
      <PageHeader back="/dashboard" icon={<CalendarCheck className="size-6" />} title={x.title} subtitle={x.subtitle} />
      {list.error && <ErrorNote message={list.error} onRetry={list.reload} />}
      {!list.data && !list.error && <Skeleton className="h-40" />}
      {list.data && list.data.length === 0 && (
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <span className="grid size-14 place-items-center rounded-2xl tone-amber"><CalendarCheck className="size-7" aria-hidden /></span>
          <p className="text-lg font-semibold">{x.none}</p>
          <Link to="/medibridge/book" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-5 font-extrabold text-white hover:bg-brand-strong">
            <Plus className="size-5" aria-hidden /> {x.book}
          </Link>
        </Card>
      )}
      {list.data && list.data.length > 0 && (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-3">
            {list.data.map((a, i) => (
              <motion.li key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className={i === 0 ? 'border-brand/50 p-5' : 'p-5'}>
                  <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl tone-amber"><CalendarCheck className="size-6" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      {i === 0 && <span className="mb-1 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-extrabold text-brand">{x.next}</span>}
                      <h2 className="text-lg font-extrabold">{a.title}</h2>
                      <p className="mt-1 flex items-center gap-2 font-semibold"><Clock className="size-4 shrink-0 text-muted" aria-hidden />{day(a.when)} · {time(a.when)}</p>
                      <p className="mt-1 flex items-center gap-2 text-muted"><MapPin className="size-4 shrink-0" aria-hidden />{a.place}</p>
                      {a.notes && <p className="mt-2 text-sm text-muted">{a.notes}</p>}
                    </div>
                    <SpeakButton text={`${a.title}. ${x.at(`${day(a.when)} ${time(a.when)}`, a.place)}`} />
                  </div>
                </Card>
              </motion.li>
            ))}
          </ul>
          <Link to="/medibridge/book" className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-2xl border border-line px-5 font-bold hover:bg-surface-2">
            <Plus className="size-5" aria-hidden /> {x.book}
          </Link>
        </div>
      )}
    </>
  )
}
