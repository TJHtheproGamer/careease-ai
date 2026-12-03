import type { Lang } from '../lib/api'

/** Words for the stage screens: hero, "Try it live" and Impact. */
export interface StageText {
  eyebrow: string
  head1: string
  head2: string
  sub: string
  tryLive: string
  watchDemo: string
  openApp: string
  /** one line under Open my CareEase */
  openAppSub: string
  /** label over the two smaller buttons */
  orFirst: string
  proof: string[]
  tryTitle: string
  tryIntro: string
  pasteLabel: string
  pastePlaceholder: string
  tryExample: string
  explain: string
  steps: string[]
  thinking: string
  found: string
  resultTitle: string
  inRange: (within: number, total: number) => string
  toAsk: (n: number) => string
  allFine: string
  explainIn: string
  askDoctor: string
  again: string
  seeImpact: string
  demoMode: string
  demoRunning: string
  stop: string
  preview: string
  rulesNote: string
  light: string
  dark: string
  home: string
  impactTitle: string
  impactIntro: string
  people: string
  yourSoFar: string
  perPerson: string
  impactCta: string
  outside: string
  within: string
  noRange: string
  mockPrinted: string
  mockSays: string
  mockPlain: string
}

export const STAGE_TEXT: Record<Lang, StageText> = {
  en: {
    eyebrow: 'Healthcare in words everyone understands',
    head1: 'Your lab report,',
    head2: 'in words you understand.',
    sub: 'CareEase reads a medical report, checks every value against the lab’s own range and explains it in plain English, Malay, Chinese or Tamil. In seconds, without ever guessing a diagnosis.',
    tryLive: 'Try it live',
    watchDemo: 'Watch the 60-second demo',
    openApp: 'Open my CareEase',
    openAppSub: 'Your medicines, reports and reminders',
    orFirst: 'Or see how it works first',
    proof: ['4 languages', 'Works offline', 'Never diagnoses'],
    tryTitle: 'Turn a lab report into plain words',
    tryIntro: 'Paste the lines from a blood test, or try our example.',
    pasteLabel: 'Lab report text',
    pastePlaceholder: 'Haemoglobin 10.5 g/dL (12.0 - 15.0)\nHbA1c 7.8 % (4.0 - 6.0) H',
    tryExample: 'Try an example',
    explain: 'Explain my report',
    steps: ['Reading your report', 'Finding key values', 'Explaining in simple words'],
    thinking: 'Ease is reading your report',
    found: 'found',
    resultTitle: 'Here is what your report says',
    inRange: (w, t) => `${w} of ${t} results are inside the lab’s range`,
    toAsk: (n) => (n === 1 ? '1 result to ask your doctor about' : `${n} results to ask your doctor about`),
    allFine: 'Nothing outside the printed ranges',
    explainIn: 'Explain it in',
    askDoctor: 'Questions to ask your doctor',
    again: 'Try another report',
    seeImpact: 'See the impact',
    demoMode: 'Demo mode',
    demoRunning: 'Demo running',
    stop: 'Stop',
    preview: 'Preview · nothing is saved',
    rulesNote: 'Read by CareEase’s Java rules and compared only with the ranges printed on the report. It is not a diagnosis. Always talk to your doctor.',
    light: 'Light',
    dark: 'Dark',
    home: 'Home',
    impactTitle: 'The difference CareEase makes',
    impactIntro: 'Your real numbers, and what the same help could add up to for more people.',
    people: 'People using CareEase',
    yourSoFar: 'You so far',
    perPerson: 'per person a year',
    impactCta: 'Start using CareEase',
    outside: 'Outside range',
    within: 'In range',
    noRange: 'No range',
    mockPrinted: 'The lab printed',
    mockSays: 'CareEase says',
    mockPlain: 'Your HbA1c (your average blood sugar over about 3 months) is above the lab’s range. Ask your doctor what this means for you.',
  },
  ms: {
    eyebrow: 'Penjagaan kesihatan dalam bahasa yang semua faham',
    head1: 'Laporan makmal anda,',
    head2: 'dalam kata-kata yang anda faham.',
    sub: 'CareEase membaca laporan perubatan, menyemak setiap nilai dengan julat makmal sendiri dan menerangkannya dalam Bahasa Inggeris, Melayu, Cina atau Tamil. Dalam beberapa saat, tanpa meneka diagnosis.',
    tryLive: 'Cuba sekarang',
    watchDemo: 'Tonton demo 60 saat',
    openApp: 'Buka CareEase saya',
    openAppSub: 'Ubat, laporan dan peringatan anda',
    orFirst: 'Atau lihat cara ia berfungsi dahulu',
    proof: ['4 bahasa', 'Berfungsi luar talian', 'Tidak mendiagnosis'],
    tryTitle: 'Tukar laporan makmal kepada kata-kata mudah',
    tryIntro: 'Tampal baris daripada ujian darah, atau cuba contoh kami.',
    pasteLabel: 'Teks laporan makmal',
    pastePlaceholder: 'Haemoglobin 10.5 g/dL (12.0 - 15.0)\nHbA1c 7.8 % (4.0 - 6.0) H',
    tryExample: 'Cuba contoh',
    explain: 'Terangkan laporan saya',
    steps: ['Membaca laporan anda', 'Mencari nilai penting', 'Menerangkan dengan mudah'],
    thinking: 'Ease sedang membaca laporan anda',
    found: 'dijumpai',
    resultTitle: 'Inilah maksud laporan anda',
    inRange: (w, t) => `${w} daripada ${t} keputusan dalam julat makmal`,
    toAsk: (n) => `${n} keputusan untuk ditanya kepada doktor`,
    allFine: 'Tiada yang di luar julat bercetak',
    explainIn: 'Terangkan dalam',
    askDoctor: 'Soalan untuk doktor anda',
    again: 'Cuba laporan lain',
    seeImpact: 'Lihat impaknya',
    demoMode: 'Mod demo',
    demoRunning: 'Demo sedang berjalan',
    stop: 'Henti',
    preview: 'Pratonton · tiada yang disimpan',
    rulesNote: 'Dibaca oleh peraturan Java CareEase dan dibandingkan hanya dengan julat yang dicetak pada laporan. Ini bukan diagnosis. Sentiasa berbincang dengan doktor anda.',
    light: 'Cerah',
    dark: 'Gelap',
    home: 'Utama',
    impactTitle: 'Perbezaan yang dibawa CareEase',
    impactIntro: 'Nombor sebenar anda, dan apa yang bantuan sama boleh capai untuk lebih ramai orang.',
    people: 'Orang yang menggunakan CareEase',
    yourSoFar: 'Anda setakat ini',
    perPerson: 'setiap orang setahun',
    impactCta: 'Mula guna CareEase',
    outside: 'Luar julat',
    within: 'Dalam julat',
    noRange: 'Tiada julat',
    mockPrinted: 'Makmal mencetak',
    mockSays: 'CareEase berkata',
    mockPlain: 'HbA1c anda (purata gula darah kira-kira 3 bulan) di atas julat makmal. Tanya doktor apa maksudnya untuk anda.',
  },
  zh: {
    eyebrow: '人人都看得懂的医疗信息',
    head1: '您的化验报告，',
    head2: '用您听得懂的话说明。',
    sub: 'CareEase 读取医疗报告，按化验室自己的参考范围检查每一项数值，并用英文、马来文、中文或淡米尔文简单说明。几秒钟完成，绝不猜测诊断。',
    tryLive: '立即试用',
    watchDemo: '观看60秒演示',
    openApp: '打开我的 CareEase',
    openAppSub: '您的药物、报告和提醒',
    orFirst: '或者先看看如何使用',
    proof: ['4种语言', '可离线使用', '绝不诊断'],
    tryTitle: '把化验报告变成简单的话',
    tryIntro: '粘贴验血报告的内容，或试试我们的例子。',
    pasteLabel: '化验报告文字',
    pastePlaceholder: 'Haemoglobin 10.5 g/dL (12.0 - 15.0)\nHbA1c 7.8 % (4.0 - 6.0) H',
    tryExample: '试试例子',
    explain: '解释我的报告',
    steps: ['正在读取报告', '寻找关键数值', '用简单的话解释'],
    thinking: 'Ease 正在读取您的报告',
    found: '已找到',
    resultTitle: '您的报告是这样说的',
    inRange: (w, t) => `${t} 项结果中有 ${w} 项在化验室范围内`,
    toAsk: (n) => `${n} 项结果可以问医生`,
    allFine: '没有超出印出的范围',
    explainIn: '用这种语言解释',
    askDoctor: '可以问医生的问题',
    again: '试另一份报告',
    seeImpact: '查看影响',
    demoMode: '演示模式',
    demoRunning: '演示进行中',
    stop: '停止',
    preview: '预览 · 不会保存任何内容',
    rulesNote: '由 CareEase 的 Java 规则读取，只与报告上印出的范围比较。这不是诊断。请务必咨询医生。',
    light: '浅色',
    dark: '深色',
    home: '首页',
    impactTitle: 'CareEase 带来的改变',
    impactIntro: '您的真实数字，以及同样的帮助对更多人可能带来的效果。',
    people: '使用 CareEase 的人数',
    yourSoFar: '您目前',
    perPerson: '每人每年',
    impactCta: '开始使用 CareEase',
    outside: '超出范围',
    within: '在范围内',
    noRange: '无范围',
    mockPrinted: '化验室印出',
    mockSays: 'CareEase 说',
    mockPlain: '您的 HbA1c（约3个月的平均血糖）高于化验室的范围。请问医生这对您意味着什么。',
  },
  ta: {
    eyebrow: 'அனைவருக்கும் புரியும் சுகாதாரம்',
    head1: 'உங்கள் ஆய்வக அறிக்கை,',
    head2: 'உங்களுக்குப் புரியும் வார்த்தைகளில்.',
    sub: 'CareEase மருத்துவ அறிக்கையைப் படித்து, ஒவ்வொரு மதிப்பையும் ஆய்வகத்தின் சொந்த வரம்புடன் ஒப்பிட்டு, ஆங்கிலம், மலாய், சீனம் அல்லது தமிழில் எளிதாக விளக்குகிறது. சில நொடிகளில், நோயறிதலை ஊகிக்காமல்.',
    tryLive: 'இப்போதே முயலுங்கள்',
    watchDemo: '60 நொடி டெமோ பாருங்கள்',
    openApp: 'என் CareEase திற',
    openAppSub: 'உங்கள் மருந்துகள், அறிக்கைகள், நினைவூட்டல்கள்',
    orFirst: 'அல்லது முதலில் இது எப்படி வேலை செய்கிறது என்று பாருங்கள்',
    proof: ['4 மொழிகள்', 'இணையமின்றி இயங்கும்', 'நோயறிதல் இல்லை'],
    tryTitle: 'ஆய்வக அறிக்கையை எளிய வார்த்தைகளாக மாற்றுங்கள்',
    tryIntro: 'இரத்த பரிசோதனை வரிகளை ஒட்டுங்கள், அல்லது எங்கள் உதாரணத்தை முயலுங்கள்.',
    pasteLabel: 'ஆய்வக அறிக்கை உரை',
    pastePlaceholder: 'Haemoglobin 10.5 g/dL (12.0 - 15.0)\nHbA1c 7.8 % (4.0 - 6.0) H',
    tryExample: 'உதாரணம் முயல்க',
    explain: 'என் அறிக்கையை விளக்கு',
    steps: ['அறிக்கையைப் படிக்கிறது', 'முக்கிய மதிப்புகளைக் கண்டறிகிறது', 'எளிதாக விளக்குகிறது'],
    thinking: 'Ease உங்கள் அறிக்கையைப் படிக்கிறது',
    found: 'கண்டறியப்பட்டது',
    resultTitle: 'உங்கள் அறிக்கை சொல்வது இதுதான்',
    inRange: (w, t) => `${t} முடிவுகளில் ${w} ஆய்வக வரம்பிற்குள் உள்ளன`,
    toAsk: (n) => `மருத்துவரிடம் கேட்க ${n} முடிவுகள்`,
    allFine: 'அச்சிட்ட வரம்பிற்கு வெளியே எதுவும் இல்லை',
    explainIn: 'இந்த மொழியில் விளக்கு',
    askDoctor: 'மருத்துவரிடம் கேட்க வேண்டிய கேள்விகள்',
    again: 'வேறு அறிக்கை முயல்க',
    seeImpact: 'தாக்கத்தைப் பாருங்கள்',
    demoMode: 'டெமோ முறை',
    demoRunning: 'டெமோ இயங்குகிறது',
    stop: 'நிறுத்து',
    preview: 'முன்னோட்டம் · எதுவும் சேமிக்கப்படாது',
    rulesNote: 'CareEase-இன் Java விதிகளால் படிக்கப்பட்டு, அறிக்கையில் அச்சிட்ட வரம்புகளுடன் மட்டுமே ஒப்பிடப்பட்டது. இது நோயறிதல் அல்ல. எப்போதும் மருத்துவரிடம் பேசுங்கள்.',
    light: 'வெளிர்',
    dark: 'இருள்',
    home: 'முகப்பு',
    impactTitle: 'CareEase ஏற்படுத்தும் மாற்றம்',
    impactIntro: 'உங்கள் உண்மையான எண்கள், மேலும் இதே உதவி பலருக்கு எவ்வளவு சேர்க்கும் என்பது.',
    people: 'CareEase பயன்படுத்துவோர்',
    yourSoFar: 'இதுவரை நீங்கள்',
    perPerson: 'ஒருவருக்கு ஆண்டுக்கு',
    impactCta: 'CareEase பயன்படுத்தத் தொடங்குங்கள்',
    outside: 'வரம்பிற்கு வெளியே',
    within: 'வரம்பிற்குள்',
    noRange: 'வரம்பு இல்லை',
    mockPrinted: 'ஆய்வகம் அச்சிட்டது',
    mockSays: 'CareEase சொல்வது',
    mockPlain: 'உங்கள் HbA1c (சுமார் 3 மாத சராசரி இரத்த சர்க்கரை) ஆய்வக வரம்பை விட அதிகம். இது உங்களுக்கு என்ன பொருள் என்று மருத்துவரிடம் கேளுங்கள்.',
  },
}
