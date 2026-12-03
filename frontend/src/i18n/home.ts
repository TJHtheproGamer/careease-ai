import type { Lang } from '../lib/api'

/** Extra dashboard text in the four supported languages. */
export const HOME_TEXT: Record<Lang, {
  nextDose: string
  dueNow: string
  allDone: string
  allDoneBody: string
  noMeds: string
  quickTitle: string
  explore: string
  progressWeek: string
}> = {
  en: {
    nextDose: 'Next medicine',
    dueNow: 'Due now',
    allDone: 'All done for today',
    allDoneBody: 'Every dose today is taken. Well done!',
    noMeds: 'Add your medicines and CareEase will remind you at the right time.',
    quickTitle: 'What would you like to do?',
    explore: 'Explore CareEase',
    progressWeek: 'Your week',
  },
  ms: {
    nextDose: 'Ubat seterusnya',
    dueNow: 'Masa sekarang',
    allDone: 'Semua selesai hari ini',
    allDoneBody: 'Semua dos hari ini sudah diambil. Syabas!',
    noMeds: 'Tambah ubat anda dan CareEase akan mengingatkan pada masa yang betul.',
    quickTitle: 'Apa yang anda mahu lakukan?',
    explore: 'Terokai CareEase',
    progressWeek: 'Minggu anda',
  },
  zh: {
    nextDose: '下一次服药',
    dueNow: '现在该吃了',
    allDone: '今天的药都吃完了',
    allDoneBody: '今天每一次的药都已服用，做得很好！',
    noMeds: '加入您的药物，CareEase 会在适当的时间提醒您。',
    quickTitle: '您想做什么？',
    explore: '探索 CareEase',
    progressWeek: '您的这一周',
  },
  ta: {
    nextDose: 'அடுத்த மருந்து',
    dueNow: 'இப்போது நேரம்',
    allDone: 'இன்றைக்கு எல்லாம் முடிந்தது',
    allDoneBody: 'இன்றைய எல்லா மருந்துகளும் எடுக்கப்பட்டன. நன்று!',
    noMeds: 'உங்கள் மருந்துகளைச் சேர்த்தால் சரியான நேரத்தில் CareEase நினைவூட்டும்.',
    quickTitle: 'என்ன செய்ய விரும்புகிறீர்கள்?',
    explore: 'CareEase-ஐ ஆராயுங்கள்',
    progressWeek: 'உங்கள் வாரம்',
  },
}
