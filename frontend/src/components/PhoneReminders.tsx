import { useState } from 'react'
import clsx from 'clsx'
import { BellRing, ChevronDown, Smartphone } from 'lucide-react'
import type { Lang } from '../lib/api'

const TEXT: Record<Lang, { button: string; family: (name: string) => string; how: string; steps: string[] }> = {
  en: {
    button: 'Add reminders to my phone',
    family: (n) => `Get ${n}'s reminders on my phone`,
    how: 'How does it work?',
    steps: [
      'Your phone will pop up at every medicine time, and a day and an hour before each doctor visit, even when CareEase is closed. No SMS fees.',
      'iPhone: tap the button, then "Add All".',
      'Android: tap the button, open the file with Calendar, then Import.',
      'Changed a medicine or booked a new visit? Tap the button again.',
    ],
  },
  ms: {
    button: 'Tambah peringatan ke telefon saya',
    family: (n) => `Dapatkan peringatan ${n} di telefon saya`,
    how: 'Bagaimana ia berfungsi?',
    steps: [
      'Telefon anda akan memaparkan peringatan pada setiap masa ubat, dan sehari serta sejam sebelum setiap lawatan doktor, walaupun CareEase ditutup. Tiada caj SMS.',
      'iPhone: tekan butang, kemudian "Add All".',
      'Android: tekan butang, buka fail dengan Calendar, kemudian Import.',
      'Ubah ubat atau buat temujanji baharu? Tekan butang sekali lagi.',
    ],
  },
  zh: {
    button: '把提醒加到我的手机',
    family: (n) => `在我的手机上接收${n}的提醒`,
    how: '怎么用？',
    steps: [
      '每到吃药时间，以及每次看诊前一天和前一小时，手机都会弹出提醒，即使 CareEase 没有打开。不需要短信费。',
      'iPhone：点按钮，再点“全部添加”。',
      'Android：点按钮，用“日历”打开文件，再点“导入”。',
      '改了药物或预约了新的看诊？再点一次按钮。',
    ],
  },
  ta: {
    button: 'நினைவூட்டல்களை என் தொலைபேசியில் சேர்',
    family: (n) => `${n} இன் நினைவூட்டல்களை என் தொலைபேசியில் பெறு`,
    how: 'இது எப்படி வேலை செய்கிறது?',
    steps: [
      'ஒவ்வொரு மருந்து நேரத்திலும், ஒவ்வொரு மருத்துவர் சந்திப்புக்கு ஒரு நாள் மற்றும் ஒரு மணி நேரம் முன்பும், CareEase மூடியிருந்தாலும் தொலைபேசி நினைவூட்டும். SMS கட்டணம் இல்லை.',
      'iPhone: பொத்தானைத் தட்டி, "Add All" ஐத் தட்டவும்.',
      'Android: பொத்தானைத் தட்டி, கோப்பை Calendar இல் திறந்து Import செய்யவும்.',
      'மருந்தை மாற்றினீர்களா அல்லது புதிய சந்திப்பு பதிவு செய்தீர்களா? மீண்டும் பொத்தானைத் தட்டவும்.',
    ],
  },
}

/**
 * Opens the calendar file Java builds from today's to-do, so the phone's own calendar pops up each medicine time
 * and doctor visit. `href` is /api/calendar.ics (own phone) or /api/family/{link}/calendar.ics (a carer's phone).
 */
export function PhoneReminders({ href, lang, forName, className }: { href: string; lang: Lang; forName?: string; className?: string }) {
  const x = TEXT[lang]
  const [open, setOpen] = useState(false)
  return (
    <div className={clsx('rounded-2xl border border-line bg-surface-2/50 p-2 sm:p-3', className)}>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <a href={`${href}?lang=${lang}`}
          className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-3 text-sm font-extrabold text-white sm:min-h-12 sm:px-4 sm:text-base shadow-[0_8px_20px_-10px_var(--brand)] hover:bg-brand-strong">
          <BellRing className="size-5" aria-hidden /> {forName ? x.family(forName) : x.button}
        </a>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-2 text-sm font-bold text-muted hover:bg-surface hover:text-ink sm:min-h-12 sm:px-3">
          <Smartphone className="size-4" aria-hidden /> <span className="sr-only sm:not-sr-only">{x.how}</span>
          <ChevronDown className={clsx('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
      </div>
      {open && (
        <ol className="mt-3 flex list-decimal flex-col gap-1.5 pl-5 text-sm text-muted">
          {x.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      )}
    </div>
  )
}
