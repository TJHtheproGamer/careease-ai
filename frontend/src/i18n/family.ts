import type { Lang } from '../lib/api'

/** Words for the caregiver site (/family) and the family-link controls on the older person's Family page. */
export interface FamilyText {
  siteTitle: string
  hello: (caregiver: string, patient: string) => string
  sharedBy: (patient: string) => string
  viewOnly: string
  enterTitle: string
  enterSub: string
  codeLabel: string
  open: string
  haveLink: string
  inactive: string
  nextAppt: string
  noAppt: string
  weekTitle: string
  dosesTaken: string
  missed: string
  exercise: string
  wellbeing: string
  helpCalls: string
  updated: string
  refresh: string
  allGood: string
  needsLook: (n: number) => string
  // owner side (Family page)
  linkTitle: string
  linkHelp: (name: string) => string
  makeLink: string
  copy: string
  copied: string
  whatsapp: string
  code: string
  turnOff: string
  newLink: string
  shareMsg: (name: string, url: string, code: string) => string
  relations: string[]
  choose: string
  other: string
  otherPlaceholder: string
}

export const FAMILY_TEXT: Record<Lang, FamilyText> = {
  en: {
    siteTitle: 'CareEase Family',
    hello: (c, p) => `Hello ${c}, here is how ${p} is doing today`,
    sharedBy: (p) => `${p} chose to share this with you and can turn it off at any time.`,
    viewOnly: 'You can add medicines and book doctor visits. Every change you make is shown to them.',
    enterTitle: 'Open a family view',
    enterSub: 'Type the 8-letter family code you were sent. Small letters, spaces and dashes are fine.',
    codeLabel: 'Family code',
    open: 'Open',
    haveLink: 'Got a link instead? Just open it, no code needed.',
    inactive: 'This family link is not active any more. Please ask for a new one.',
    nextAppt: 'Next appointment',
    noAppt: 'No appointment booked.',
    weekTitle: 'This week (last 7 days)',
    dosesTaken: 'Doses taken',
    missed: 'Missed doses',
    exercise: 'Exercise sessions',
    wellbeing: 'Wellbeing moments',
    helpCalls: 'Calls for help',
    updated: 'Updated',
    refresh: 'Refresh',
    allGood: 'Everything looks fine right now.',
    needsLook: (n) => `${n} alert${n === 1 ? '' : 's'} to look at.`,
    linkTitle: 'Family link',
    linkHelp: (n) => `Lets ${n} see today's medicines, alerts and a weekly summary on their own phone. They cannot change anything.`,
    makeLink: 'Share with family',
    copy: 'Copy link',
    copied: 'Copied',
    whatsapp: 'WhatsApp',
    code: 'Code',
    turnOff: 'Turn off',
    newLink: 'New link',
    shareMsg: (n, u, c) => `Hi ${n}, this is my CareEase family link: ${u} (or open the CareEase family page and type the code ${c}).`,
    relations: ['Son', 'Daughter', 'Wife', 'Husband', 'Grandchild', 'Sister', 'Brother', 'Friend', 'Neighbour', 'Carer'],
    choose: 'Choose…',
    other: 'Other (type it)',
    otherPlaceholder: 'For example: Nephew',
  },
  ms: {
    siteTitle: 'CareEase Keluarga',
    hello: (c, p) => `Hai ${c}, ini keadaan ${p} hari ini`,
    sharedBy: (p) => `${p} memilih untuk berkongsi ini dengan anda dan boleh menutupnya pada bila-bila masa.`,
    viewOnly: 'Anda boleh menambah ubat dan menempah lawatan doktor. Setiap perubahan anda akan ditunjukkan kepada mereka.',
    enterTitle: 'Buka paparan keluarga',
    enterSub: 'Taip kod keluarga 8 huruf yang dihantar kepada anda. Huruf kecil, ruang dan sengkang tidak mengapa.',
    codeLabel: 'Kod keluarga',
    open: 'Buka',
    haveLink: 'Ada pautan? Buka sahaja, tidak perlu kod.',
    inactive: 'Pautan keluarga ini tidak aktif lagi. Sila minta pautan baharu.',
    nextAppt: 'Temujanji seterusnya',
    noAppt: 'Tiada temujanji.',
    weekTitle: 'Minggu ini (7 hari lepas)',
    dosesTaken: 'Dos diambil',
    missed: 'Dos tertinggal',
    exercise: 'Sesi senaman',
    wellbeing: 'Detik kesejahteraan',
    helpCalls: 'Panggilan bantuan',
    updated: 'Dikemas kini',
    refresh: 'Muat semula',
    allGood: 'Semuanya kelihatan baik sekarang.',
    needsLook: (n) => `${n} amaran perlu dilihat.`,
    linkTitle: 'Pautan keluarga',
    linkHelp: (n) => `Membolehkan ${n} melihat ubat hari ini, amaran dan ringkasan mingguan di telefon mereka. Mereka tidak boleh mengubah apa-apa.`,
    makeLink: 'Kongsi dengan keluarga',
    copy: 'Salin pautan',
    copied: 'Disalin',
    whatsapp: 'WhatsApp',
    code: 'Kod',
    turnOff: 'Tutup',
    newLink: 'Pautan baharu',
    shareMsg: (n, u, c) => `Hai ${n}, ini pautan keluarga CareEase saya: ${u} (atau buka halaman keluarga CareEase dan taip kod ${c}).`,
    relations: ['Anak lelaki', 'Anak perempuan', 'Isteri', 'Suami', 'Cucu', 'Kakak / adik perempuan', 'Abang / adik lelaki', 'Kawan', 'Jiran', 'Penjaga'],
    choose: 'Pilih…',
    other: 'Lain-lain (taip)',
    otherPlaceholder: 'Contoh: Anak saudara',
  },
  zh: {
    siteTitle: 'CareEase 家人版',
    hello: (c, p) => `${c}您好，这是${p}今天的情况`,
    sharedBy: (p) => `${p}选择与您分享，并可随时关闭。`,
    viewOnly: '您可以添加药物和预约看医生。您做的每项更改都会让对方看到。',
    enterTitle: '打开家人视图',
    enterSub: '输入您收到的8位家人代码。大小写、空格和横线都可以。',
    codeLabel: '家人代码',
    open: '打开',
    haveLink: '收到的是链接？直接打开即可，不需要代码。',
    inactive: '这个家人链接已停用，请索取新的链接。',
    nextAppt: '下次预约',
    noAppt: '没有预约。',
    weekTitle: '本周（过去7天）',
    dosesTaken: '已服药次数',
    missed: '漏服次数',
    exercise: '运动次数',
    wellbeing: '身心记录',
    helpCalls: '求助次数',
    updated: '更新于',
    refresh: '刷新',
    allGood: '目前一切正常。',
    needsLook: (n) => `有${n}条提醒需要查看。`,
    linkTitle: '家人链接',
    linkHelp: (n) => `让${n}在自己的手机上查看今天的药物、提醒和每周总结。他们不能更改任何内容。`,
    makeLink: '与家人分享',
    copy: '复制链接',
    copied: '已复制',
    whatsapp: 'WhatsApp',
    code: '代码',
    turnOff: '关闭',
    newLink: '新链接',
    shareMsg: (n, u, c) => `${n}您好，这是我的 CareEase 家人链接：${u}（或打开 CareEase 家人页面输入代码 ${c}）。`,
    relations: ['儿子', '女儿', '妻子', '丈夫', '孙子女', '姐妹', '兄弟', '朋友', '邻居', '看护'],
    choose: '请选择…',
    other: '其他（自己输入）',
    otherPlaceholder: '例如：侄子',
  },
  ta: {
    siteTitle: 'CareEase குடும்பம்',
    hello: (c, p) => `வணக்கம் ${c}, இன்று ${p} எப்படி இருக்கிறார்`,
    sharedBy: (p) => `${p} இதை உங்களுடன் பகிர்ந்துள்ளார், எப்போது வேண்டுமானாலும் நிறுத்தலாம்.`,
    viewOnly: 'நீங்கள் மருந்துகளைச் சேர்க்கலாம், மருத்துவர் சந்திப்புகளை முன்பதிவு செய்யலாம். நீங்கள் செய்யும் ஒவ்வொரு மாற்றமும் அவர்களுக்குக் காட்டப்படும்.',
    enterTitle: 'குடும்பப் பார்வையைத் திற',
    enterSub: 'உங்களுக்கு அனுப்பப்பட்ட 8 எழுத்து குடும்பக் குறியீட்டைத் தட்டச்சு செய்யுங்கள்.',
    codeLabel: 'குடும்பக் குறியீடு',
    open: 'திற',
    haveLink: 'இணைப்பு கிடைத்ததா? அதைத் திறந்தால் போதும், குறியீடு தேவையில்லை.',
    inactive: 'இந்தக் குடும்ப இணைப்பு இப்போது செயலில் இல்லை. புதியதைக் கேளுங்கள்.',
    nextAppt: 'அடுத்த சந்திப்பு',
    noAppt: 'சந்திப்பு எதுவும் இல்லை.',
    weekTitle: 'இந்த வாரம் (கடந்த 7 நாட்கள்)',
    dosesTaken: 'எடுத்த அளவுகள்',
    missed: 'தவறிய அளவுகள்',
    exercise: 'உடற்பயிற்சி அமர்வுகள்',
    wellbeing: 'நலன் தருணங்கள்',
    helpCalls: 'உதவி அழைப்புகள்',
    updated: 'புதுப்பிக்கப்பட்டது',
    refresh: 'புதுப்பி',
    allGood: 'இப்போது எல்லாம் நன்றாக உள்ளது.',
    needsLook: (n) => `பார்க்க வேண்டிய ${n} எச்சரிக்கைகள்.`,
    linkTitle: 'குடும்ப இணைப்பு',
    linkHelp: (n) => `${n} தங்கள் தொலைபேசியில் இன்றைய மருந்துகள், எச்சரிக்கைகள், வாராந்திரச் சுருக்கத்தைப் பார்க்கலாம். எதையும் மாற்ற முடியாது.`,
    makeLink: 'குடும்பத்துடன் பகிர்',
    copy: 'இணைப்பை நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    whatsapp: 'WhatsApp',
    code: 'குறியீடு',
    turnOff: 'நிறுத்து',
    newLink: 'புதிய இணைப்பு',
    shareMsg: (n, u, c) => `வணக்கம் ${n}, இது என் CareEase குடும்ப இணைப்பு: ${u} (அல்லது CareEase குடும்பப் பக்கத்தில் ${c} குறியீட்டை உள்ளிடுங்கள்).`,
    relations: ['மகன்', 'மகள்', 'மனைவி', 'கணவர்', 'பேரக்குழந்தை', 'சகோதரி', 'சகோதரர்', 'நண்பர்', 'அண்டை வீட்டார்', 'பராமரிப்பாளர்'],
    choose: 'தேர்ந்தெடுங்கள்…',
    other: 'மற்றவை (தட்டச்சு செய்யுங்கள்)',
    otherPlaceholder: 'உதாரணம்: மருமகன்',
  },
}
