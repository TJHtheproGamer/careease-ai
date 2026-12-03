import type { Lang } from '../lib/api'

/** Text for the landing page in the four supported languages. Numbers are facts about the app itself. */
export interface LandingText {
  navFeatures: string
  navHow: string
  open: string
  trust: string[]
  mockDoctor: string
  mockCareEase: string
  mockReminder: string
  mockFlag: string
  stats: { value: string; label: string }[]
  bridgesTitle: string
  bridgesBody: string
  bridges: { name: string; points: string[] }[]
  howTitle: string
  steps: { title: string; body: string }[]
  a11yTitle: string
  a11yBody: string
  a11y: { title: string; body: string }[]
  safetyTitle: string
  safety: string[]
  ctaTitle: string
  ctaBody: string
}

export const LANDING_TEXT: Record<Lang, LandingText> = {
  en: {
    navFeatures: 'Features',
    navHow: 'How it works',
    open: 'Open CareEase',
    trust: ['4 languages', 'Never diagnoses', 'Works without AI', 'Elderly Mode'],
    mockDoctor: 'The doctor wrote',
    mockCareEase: 'CareEase explains',
    mockReminder: 'Reminders set · 8:30 AM & 7:30 PM',
    mockFlag: 'Unclear dose? We flag it, never guess.',
    stats: [
      { value: '4', label: 'languages: English, Malay, Chinese, Tamil' },
      { value: '28', label: 'checked clinic phrases for doctor visits' },
      { value: '22', label: 'lab tests explained in plain words' },
      { value: '1 tap', label: 'to call 999 or alert your family' },
    ],
    bridgesTitle: 'Three bridges to better care',
    bridgesBody: 'One app for the moments that are hardest when language, age or ability get in the way.',
    bridges: [
      { name: 'MediBridge', points: ['Scan a prescription into simple steps', 'Lab reports in plain words', 'Medicine reminders that tell your family', 'Book a doctor visit, step by step'] },
      { name: 'Term simplifier', points: ['Type any medical word', 'Get a plain explanation', 'Hear it read aloud'] },
      { name: 'Mind & Motion', points: ['Home exercises with live movement feedback', 'A digital twin that shows good form', 'MindGarden, a calming wellbeing game'] },
    ],
    howTitle: 'How it works',
    steps: [
      { title: 'Choose your way', body: 'Pick your language, bigger text or voice. Everything follows.' },
      { title: 'Scan, speak or type', body: 'Show a prescription, ask a question or talk with your doctor.' },
      { title: 'Get clear next steps', body: 'Simple instructions, reminders and help when you need it.' },
    ],
    a11yTitle: 'Designed for every ability',
    a11yBody: 'Accessibility is the product, not a setting buried in a menu.',
    a11y: [
      { title: 'Elderly Mode', body: 'Larger text, bigger buttons, fewer choices.' },
      { title: 'Voice Mode', body: 'Speak commands and hear every answer read aloud.' },
      { title: 'High contrast', body: 'Strong colours for low vision.' },
      { title: 'Your language', body: 'The whole app switches in one tap.' },
    ],
    safetyTitle: 'Safe by design',
    safety: [
      'Unclear doses are flagged, never guessed',
      'No diagnosis and no treatment advice, ever',
      'Emergency help and 999 always one tap away',
      'Built-in rules keep working without AI',
    ],
    ctaTitle: 'Care that speaks your language',
    ctaBody: 'No account needed. Just your name, and you are ready.',
  },
  ms: {
    navFeatures: 'Ciri',
    navHow: 'Cara ia berfungsi',
    open: 'Buka CareEase',
    trust: ['4 bahasa', 'Tidak mendiagnosis', 'Berfungsi tanpa AI', 'Mod Warga Emas'],
    mockDoctor: 'Doktor menulis',
    mockCareEase: 'CareEase menerangkan',
    mockReminder: 'Peringatan ditetapkan · 8:30 pagi & 7:30 malam',
    mockFlag: 'Dos tidak jelas? Kami tandakan, bukan meneka.',
    stats: [
      { value: '4', label: 'bahasa: Inggeris, Melayu, Cina, Tamil' },
      { value: '28', label: 'frasa klinik yang disemak untuk lawatan doktor' },
      { value: '22', label: 'ujian makmal diterangkan dengan mudah' },
      { value: '1 sentuh', label: 'untuk hubungi 999 atau maklumkan keluarga' },
    ],
    bridgesTitle: 'Tiga jambatan ke penjagaan lebih baik',
    bridgesBody: 'Satu aplikasi untuk saat paling sukar apabila bahasa, usia atau keupayaan menjadi halangan.',
    bridges: [
      { name: 'MediBridge', points: ['Imbas preskripsi menjadi langkah mudah', 'Laporan makmal dalam bahasa mudah', 'Peringatan ubat yang memaklumkan keluarga', 'Buat temujanji doktor, langkah demi langkah'] },
      { name: 'Penerang istilah', points: ['Taip apa-apa istilah perubatan', 'Dapatkan penerangan mudah', 'Dengar ia dibacakan'] },
      { name: 'Mind & Motion', points: ['Senaman di rumah dengan maklum balas gerakan', 'Kembar digital menunjukkan postur betul', 'MindGarden, permainan kesejahteraan yang menenangkan'] },
    ],
    howTitle: 'Cara ia berfungsi',
    steps: [
      { title: 'Pilih cara anda', body: 'Pilih bahasa, teks lebih besar atau suara. Semuanya ikut.' },
      { title: 'Imbas, cakap atau taip', body: 'Tunjukkan preskripsi, tanya soalan atau bercakap dengan doktor.' },
      { title: 'Dapat langkah seterusnya', body: 'Arahan mudah, peringatan dan bantuan bila perlu.' },
    ],
    a11yTitle: 'Direka untuk semua keupayaan',
    a11yBody: 'Kebolehcapaian ialah produk ini, bukan tetapan tersorok dalam menu.',
    a11y: [
      { title: 'Mod Warga Emas', body: 'Teks lebih besar, butang lebih besar, pilihan lebih sedikit.' },
      { title: 'Mod Suara', body: 'Beri arahan dengan suara dan dengar setiap jawapan.' },
      { title: 'Kontras tinggi', body: 'Warna kuat untuk penglihatan rendah.' },
      { title: 'Bahasa anda', body: 'Seluruh aplikasi bertukar dengan satu sentuhan.' },
    ],
    safetyTitle: 'Selamat dari awal',
    safety: [
      'Dos tidak jelas ditandakan, tidak diteka',
      'Tiada diagnosis dan tiada nasihat rawatan',
      'Bantuan kecemasan dan 999 sentiasa satu sentuhan',
      'Peraturan terbina terus berfungsi tanpa AI',
    ],
    ctaTitle: 'Penjagaan dalam bahasa anda',
    ctaBody: 'Tiada akaun diperlukan. Hanya nama anda, dan anda sudah sedia.',
  },
  zh: {
    navFeatures: '功能',
    navHow: '使用方法',
    open: '打开 CareEase',
    trust: ['4 种语言', '绝不诊断', '无需 AI 也能用', '长者模式'],
    mockDoctor: '医生写的是',
    mockCareEase: 'CareEase 的解释',
    mockReminder: '已设提醒 · 早上 8:30 和晚上 7:30',
    mockFlag: '剂量不清楚？我们会标出，绝不猜测。',
    stats: [
      { value: '4', label: '种语言：英文、马来文、中文、淡米尔文' },
      { value: '28', label: '句经核对的看诊常用语' },
      { value: '22', label: '项化验用简单的话解释' },
      { value: '一键', label: '拨打 999 或通知家人' },
    ],
    bridgesTitle: '通往更好照护的三座桥',
    bridgesBody: '当语言、年龄或能力成为障碍时，一个应用帮您度过最难的时刻。',
    bridges: [
      { name: 'MediBridge', points: ['把处方变成简单步骤', '化验报告用简单的话解释', '服药提醒，也能通知家人', '一步步预约看医生'] },
      { name: '术语解释', points: ['输入任何医学用语', '得到简单的解释', '可以朗读给您听'] },
      { name: 'Mind & Motion', points: ['居家运动，实时动作反馈', '数字分身示范正确姿势', 'MindGarden，让心情平静的花园游戏'] },
    ],
    howTitle: '使用方法',
    steps: [
      { title: '选择您的方式', body: '选语言、大字体或语音，整个应用都会跟着变。' },
      { title: '扫描、说话或打字', body: '拍处方、提问，或与医生对话。' },
      { title: '得到清楚的下一步', body: '简单的说明、提醒，需要时立刻有帮助。' },
    ],
    a11yTitle: '为每一种能力而设计',
    a11yBody: '无障碍就是产品本身，而不是藏在菜单里的设置。',
    a11y: [
      { title: '长者模式', body: '更大的字、更大的按钮、更少的选择。' },
      { title: '语音模式', body: '用声音下指令，每个回答都读给您听。' },
      { title: '高对比度', body: '为视力较弱的人提供鲜明颜色。' },
      { title: '您的语言', body: '一键切换整个应用的语言。' },
    ],
    safetyTitle: '安全是设计的一部分',
    safety: [
      '不清楚的剂量会被标出，绝不猜测',
      '绝不诊断，也不给治疗建议',
      '紧急求助和 999 随时一键可达',
      '没有 AI 时，内置规则照样运作',
    ],
    ctaTitle: '说您语言的照护',
    ctaBody: '无需注册，只要输入名字就能开始。',
  },
  ta: {
    navFeatures: 'அம்சங்கள்',
    navHow: 'எப்படி வேலை செய்கிறது',
    open: 'CareEase-ஐத் திற',
    trust: ['4 மொழிகள்', 'நோயறிதல் செய்யாது', 'AI இல்லாமலும் இயங்கும்', 'முதியோர் பயன்முறை'],
    mockDoctor: 'மருத்துவர் எழுதியது',
    mockCareEase: 'CareEase விளக்குகிறது',
    mockReminder: 'நினைவூட்டல்கள் · காலை 8:30 & மாலை 7:30',
    mockFlag: 'அளவு தெளிவில்லையா? ஊகிக்காமல் குறிப்பிடுவோம்.',
    stats: [
      { value: '4', label: 'மொழிகள்: ஆங்கிலம், மலாய், சீனம், தமிழ்' },
      { value: '28', label: 'மருத்துவர் சந்திப்புக்கான சரிபார்த்த சொற்றொடர்கள்' },
      { value: '22', label: 'ஆய்வக சோதனைகள் எளிய சொற்களில்' },
      { value: '1 தொடுதல்', label: '999 அழைக்க அல்லது குடும்பத்தை எச்சரிக்க' },
    ],
    bridgesTitle: 'சிறந்த பராமரிப்புக்கு மூன்று பாலங்கள்',
    bridgesBody: 'மொழி, வயது அல்லது திறன் தடையாக இருக்கும் கடினமான தருணங்களுக்கு ஒரே செயலி.',
    bridges: [
      { name: 'MediBridge', points: ['மருந்துச்சீட்டை எளிய படிகளாக்கும்', 'ஆய்வக அறிக்கை எளிய சொற்களில்', 'குடும்பத்துக்கும் தெரிவிக்கும் நினைவூட்டல்', 'படிப்படியாக மருத்துவர் சந்திப்பு பதிவு'] },
      { name: 'சொல் விளக்கி', points: ['எந்த மருத்துவச் சொல்லையும் தட்டச்சு செய்யுங்கள்', 'எளிய விளக்கம் பெறுங்கள்', 'சத்தமாக வாசிக்கக் கேளுங்கள்'] },
      { name: 'Mind & Motion', points: ['நேரடி அசைவு கருத்துடன் வீட்டுப் பயிற்சி', 'சரியான நிலையைக் காட்டும் டிஜிட்டல் இரட்டை', 'MindGarden, மனதை அமைதிப்படுத்தும் விளையாட்டு'] },
    ],
    howTitle: 'எப்படி வேலை செய்கிறது',
    steps: [
      { title: 'உங்கள் வழியைத் தேர்ந்தெடுங்கள்', body: 'மொழி, பெரிய எழுத்து அல்லது குரல். எல்லாம் பின்தொடரும்.' },
      { title: 'ஸ்கேன், பேசு அல்லது தட்டச்சு', body: 'மருந்துச்சீட்டைக் காட்டுங்கள், கேளுங்கள், மருத்துவருடன் பேசுங்கள்.' },
      { title: 'தெளிவான அடுத்த படிகள்', body: 'எளிய வழிமுறைகள், நினைவூட்டல்கள், தேவையான உதவி.' },
    ],
    a11yTitle: 'ஒவ்வொரு திறனுக்கும் வடிவமைக்கப்பட்டது',
    a11yBody: 'அணுகல்தன்மைதான் இந்தத் தயாரிப்பு, மெனுவில் மறைந்த அமைப்பு அல்ல.',
    a11y: [
      { title: 'முதியோர் பயன்முறை', body: 'பெரிய எழுத்து, பெரிய பொத்தான்கள், குறைந்த தேர்வுகள்.' },
      { title: 'குரல் பயன்முறை', body: 'குரலில் கட்டளையிடுங்கள், ஒவ்வொரு பதிலையும் கேளுங்கள்.' },
      { title: 'உயர் மாறுபாடு', body: 'குறைந்த பார்வைக்கு வலுவான நிறங்கள்.' },
      { title: 'உங்கள் மொழி', body: 'ஒரே தொடுதலில் முழு செயலியும் மாறும்.' },
    ],
    safetyTitle: 'வடிவமைப்பிலேயே பாதுகாப்பு',
    safety: [
      'தெளிவில்லாத அளவுகள் ஊகிக்கப்படாமல் குறிக்கப்படும்',
      'நோயறிதலோ சிகிச்சை ஆலோசனையோ ஒருபோதும் இல்லை',
      'அவசர உதவியும் 999-உம் எப்போதும் ஒரே தொடுதலில்',
      'AI இல்லாமலும் உள்ளமைந்த விதிகள் இயங்கும்',
    ],
    ctaTitle: 'உங்கள் மொழியில் பராமரிப்பு',
    ctaBody: 'கணக்கு தேவையில்லை. உங்கள் பெயர் மட்டும் போதும்.',
  },
}
