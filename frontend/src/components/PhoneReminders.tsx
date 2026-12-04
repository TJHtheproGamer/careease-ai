import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { BellOff, BellRing, CalendarPlus, Check, ChevronDown, Share, Smartphone } from 'lucide-react'
import { api, type Lang } from '../lib/api'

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

const POP: Record<Lang, {
  turnOn: string; why: string; on: string; onNote: string; test: string; testSent: (n: number) => string; off: string
  blocked: string; blockedHow: string; unsupported: string; ios: string; iosSteps: string[]; other: string; failed: string
}> = {
  en: {
    turnOn: 'Turn on pop-up reminders',
    why: 'Your phone will pop up at every medicine time, and a day and an hour before each doctor visit. Nothing to add by hand.',
    on: 'Pop-up reminders are on',
    onNote: 'Medicines and doctor visits will pop up on this device, even when CareEase is closed.',
    test: 'Send a test', testSent: (n) => (n > 0 ? 'Test sent. It should pop up in a few seconds.' : 'The test could not reach this device. Try turning it off and on.'),
    off: 'Turn off',
    blocked: 'Pop-ups are blocked for this site',
    blockedHow: 'Tap the lock or settings icon next to the web address, allow Notifications, then reload this page.',
    unsupported: 'This browser cannot show pop-up reminders. Try Chrome, Edge, Firefox or Samsung Internet, or use the calendar below.',
    ios: 'On iPhone, add CareEase to your Home Screen first',
    iosSteps: ['Tap the Share button at the bottom of Safari.', 'Tap "Add to Home Screen", then "Add".', 'Open CareEase from the new icon and tap "Turn on pop-up reminders".'],
    other: 'Other way: add to my phone calendar',
    failed: 'Could not turn on pop-ups. Please try again.',
  },
  ms: {
    turnOn: 'Hidupkan peringatan pop-up',
    why: 'Telefon anda akan memaparkan peringatan pada setiap masa ubat, dan sehari serta sejam sebelum setiap lawatan doktor. Tiada apa-apa perlu ditambah sendiri.',
    on: 'Peringatan pop-up dihidupkan',
    onNote: 'Ubat dan lawatan doktor akan muncul pada peranti ini, walaupun CareEase ditutup.',
    test: 'Hantar ujian', testSent: (n) => (n > 0 ? 'Ujian dihantar. Ia akan muncul dalam beberapa saat.' : 'Ujian tidak sampai ke peranti ini. Cuba matikan dan hidupkan semula.'),
    off: 'Matikan',
    blocked: 'Pop-up disekat untuk laman ini',
    blockedHow: 'Tekan ikon kunci atau tetapan di sebelah alamat web, benarkan Pemberitahuan, kemudian muat semula halaman ini.',
    unsupported: 'Pelayar ini tidak boleh memaparkan peringatan pop-up. Cuba Chrome, Edge, Firefox atau Samsung Internet, atau guna kalendar di bawah.',
    ios: 'Pada iPhone, tambah CareEase ke Skrin Utama dahulu',
    iosSteps: ['Tekan butang Kongsi di bahagian bawah Safari.', 'Tekan "Add to Home Screen", kemudian "Add".', 'Buka CareEase dari ikon baharu dan tekan "Hidupkan peringatan pop-up".'],
    other: 'Cara lain: tambah ke kalendar telefon',
    failed: 'Tidak dapat menghidupkan pop-up. Sila cuba lagi.',
  },
  zh: {
    turnOn: '开启弹出提醒',
    why: '每到吃药时间，以及每次看诊前一天和前一小时，手机都会弹出提醒。不需要自己手动添加。',
    on: '弹出提醒已开启',
    onNote: '吃药和看诊时间会在这台设备上弹出，即使 CareEase 没有打开。',
    test: '发送测试', testSent: (n) => (n > 0 ? '测试已发送，几秒内会弹出。' : '测试没有送达这台设备。请关闭后再重新开启。'),
    off: '关闭',
    blocked: '这个网站的弹出通知被阻止了',
    blockedHow: '点网址旁边的锁或设置图标，允许“通知”，然后重新载入此页。',
    unsupported: '这个浏览器不能显示弹出提醒。请改用 Chrome、Edge、Firefox 或三星浏览器，或使用下方的日历。',
    ios: '在 iPhone 上，请先把 CareEase 添加到主屏幕',
    iosSteps: ['点 Safari 底部的“分享”按钮。', '点“添加到主屏幕”，再点“添加”。', '从新图标打开 CareEase，再点“开启弹出提醒”。'],
    other: '其他方法：加到手机日历',
    failed: '无法开启弹出提醒，请再试一次。',
  },
  ta: {
    turnOn: 'பாப்-அப் நினைவூட்டல்களை இயக்கு',
    why: 'ஒவ்வொரு மருந்து நேரத்திலும், ஒவ்வொரு மருத்துவர் சந்திப்புக்கு ஒரு நாள் மற்றும் ஒரு மணி நேரம் முன்பும் தொலைபேசி நினைவூட்டும். நீங்களே எதையும் சேர்க்க வேண்டாம்.',
    on: 'பாப்-அப் நினைவூட்டல்கள் இயக்கத்தில் உள்ளன',
    onNote: 'CareEase மூடியிருந்தாலும் மருந்துகளும் மருத்துவர் சந்திப்புகளும் இந்தச் சாதனத்தில் தோன்றும்.',
    test: 'சோதனை அனுப்பு', testSent: (n) => (n > 0 ? 'சோதனை அனுப்பப்பட்டது. சில விநாடிகளில் தோன்றும்.' : 'சோதனை இந்தச் சாதனத்தை அடையவில்லை. அணைத்து மீண்டும் இயக்கவும்.'),
    off: 'அணை',
    blocked: 'இந்தத் தளத்துக்கு பாப்-அப்கள் தடுக்கப்பட்டுள்ளன',
    blockedHow: 'இணைய முகவரிக்கு அருகிலுள்ள பூட்டு அல்லது அமைப்பு ஐகானைத் தட்டி, அறிவிப்புகளை அனுமதித்து, இந்தப் பக்கத்தை மீண்டும் ஏற்றவும்.',
    unsupported: 'இந்த உலாவியால் பாப்-அப் நினைவூட்டல்களைக் காட்ட முடியாது. Chrome, Edge, Firefox அல்லது Samsung Internet ஐ முயற்சிக்கவும், அல்லது கீழே உள்ள நாட்காட்டியைப் பயன்படுத்தவும்.',
    ios: 'iPhone இல், முதலில் CareEase ஐ முகப்புத் திரையில் சேர்க்கவும்',
    iosSteps: ['Safari இன் கீழே உள்ள பகிர் பொத்தானைத் தட்டவும்.', '"Add to Home Screen", பிறகு "Add" ஐத் தட்டவும்.', 'புதிய ஐகானிலிருந்து CareEase ஐத் திறந்து "பாப்-அப் நினைவூட்டல்களை இயக்கு" என்பதைத் தட்டவும்.'],
    other: 'வேறு வழி: தொலைபேசி நாட்காட்டியில் சேர்',
    failed: 'பாப்-அப்களை இயக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  },
}

type PopState = 'checking' | 'unsupported' | 'ios' | 'off' | 'on' | 'blocked'

const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const b64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(b64)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

function keyText(buf: ArrayBuffer | null): string {
  if (!buf) return ''
  let s = ''
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kuala_Lumpur'

/** Tells Java about this browser, so its reminder clock can send pop-ups here in this device's time zone. */
async function register(sub: PushSubscription, lang: Lang) {
  const j = sub.toJSON()
  return api.pushSubscribe({ endpoint: sub.endpoint, p256dh: j.keys?.p256dh ?? '', auth: j.keys?.auth ?? '', zone: zone() }, lang)
}

/**
 * One tap to get pop-up reminders: the browser asks for permission, subscribes to Web Push with the server's key,
 * and Java's reminder clock then sends each medicine time and doctor visit (see ReminderScheduler.java).
 * Every time the page loads it re-sends the subscription, so a new time zone, language or server key is picked up.
 */
function PopupReminders({ href, lang, className }: { href: string; lang: Lang; className?: string }) {
  const x = POP[lang]
  const [state, setState] = useState<PopState>('checking')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    ;(async () => {
      if (!pushSupported()) return setState(isIos() ? 'ios' : 'unsupported')
      if (Notification.permission === 'denied') return setState('blocked')
      const reg = await navigator.serviceWorker.getRegistration('/')
      let sub = reg ? await reg.pushManager.getSubscription() : null
      if (!reg || !sub || Notification.permission !== 'granted') return live && setState('off')
      try {
        const { publicKey } = await api.pushKey()
        if (keyText(sub.options.applicationServerKey) !== publicKey) {
          await sub.unsubscribe()
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) })
        }
        await register(sub, lang)
        if (live) setState('on')
      } catch {
        if (live) setState('on') // still subscribed in the browser; the server will catch up next time
      }
    })()
    return () => { live = false }
  }, [lang])

  async function turnOn() {
    setBusy(true); setNote(null)
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') { setState(permission === 'denied' ? 'blocked' : 'off'); return }
      await navigator.serviceWorker.register('/sw.js', { scope: '/' })
      const reg = await navigator.serviceWorker.ready
      const { publicKey } = await api.pushKey()
      let sub = await reg.pushManager.getSubscription()
      if (sub && keyText(sub.options.applicationServerKey) !== publicKey) { await sub.unsubscribe(); sub = null }
      sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) })
      await register(sub, lang)
      setState('on')
      const r = await api.pushTest(lang)
      setNote(x.testSent(r.sent ?? 0))
    } catch {
      setNote(x.failed)
    } finally {
      setBusy(false)
    }
  }

  async function sendTest() {
    setBusy(true); setNote(null)
    try { setNote(x.testSent((await api.pushTest(lang)).sent ?? 0)) } catch { setNote(x.failed) } finally { setBusy(false) }
  }

  async function turnOff() {
    setBusy(true); setNote(null)
    try {
      const reg = await navigator.serviceWorker.getRegistration('/')
      const sub = reg ? await reg.pushManager.getSubscription() : null
      if (sub) { await api.pushUnsubscribe(sub.endpoint).catch(() => {}); await sub.unsubscribe() }
      setState('off')
    } finally {
      setBusy(false)
    }
  }

  const small = 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-sm font-bold text-ink hover:bg-surface-2 disabled:opacity-60'
  return (
    <div className={clsx('rounded-2xl border border-line bg-surface-2/50 p-2 sm:p-3', className)} aria-live="polite">
      {state === 'on' ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Check className="size-5" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold text-ink">{x.on}</p>
            <p className="text-sm text-muted">{x.onNote}</p>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={sendTest} disabled={busy} className={small}><BellRing className="size-4" aria-hidden /> {x.test}</button>
            <button type="button" onClick={turnOff} disabled={busy} className={small}><BellOff className="size-4" aria-hidden /> {x.off}</button>
          </div>
        </div>
      ) : state === 'blocked' ? (
        <div className="flex items-start gap-2 p-1">
          <BellOff className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
          <div><p className="font-extrabold text-ink">{x.blocked}</p><p className="text-sm text-muted">{x.blockedHow}</p></div>
        </div>
      ) : state === 'ios' ? (
        <div className="p-1">
          <p className="flex items-center gap-2 font-extrabold text-ink"><Share className="size-5 text-brand" aria-hidden /> {x.ios}</p>
          <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5 text-sm text-muted">{x.iosSteps.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
      ) : state === 'unsupported' ? (
        <p className="p-1 text-sm text-muted">{x.unsupported}</p>
      ) : (
        <div>
          <button type="button" onClick={turnOn} disabled={busy || state === 'checking'}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-extrabold text-white shadow-[0_8px_20px_-10px_var(--brand)] hover:bg-brand-strong disabled:opacity-70">
            <BellRing className={clsx('size-5', busy && 'animate-pulse')} aria-hidden /> {x.turnOn}
          </button>
          <p className="mt-2 px-1 text-sm text-muted">{x.why}</p>
        </div>
      )}
      {note && <p className="mt-2 px-1 text-sm font-bold text-ink">{note}</p>}
      <details className="mt-2 px-1">
        <summary className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-bold text-muted hover:text-ink">
          <CalendarPlus className="size-4" aria-hidden /> {x.other}
        </summary>
        <CalendarReminders href={href} lang={lang} className="mt-2" />
      </details>
    </div>
  )
}

/**
 * Pop-up reminders for the signed-in person; on the family site (forName given) the carer has no account here,
 * so it offers the calendar file instead.
 */
export function PhoneReminders({ href, lang, forName, className }: { href: string; lang: Lang; forName?: string; className?: string }) {
  return forName ? <CalendarReminders href={href} lang={lang} forName={forName} className={className} />
    : <PopupReminders href={href} lang={lang} className={className} />
}

/**
 * Opens the calendar file Java builds from today's to-do, so the phone's own calendar pops up each medicine time
 * and doctor visit. `href` is /api/calendar.ics (own phone) or /api/family/{link}/calendar.ics (a carer's phone).
 */
function CalendarReminders({ href, lang, forName, className }: { href: string; lang: Lang; forName?: string; className?: string }) {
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
