// Text for the RehabVision digital twin, in the four CareEase languages.
import type { Lang } from '../lib/api'

const en = {
  title: 'Digital twin',
  subtitle: 'Your movement, mirrored live, next to the target movement.',
  you: 'You',
  target: 'Target movement',
  knee: 'Knee angle',
  hip: 'Hip angle',
  shoulder: 'Shoulder angle',
  lean: 'Body lean',
  reps: 'Repetitions',
  status: 'Movement status',
  statusText: { GOOD: 'Good', NEEDS_ADJUSTMENT: 'Needs adjustment', NOT_VISIBLE: 'Cannot see you' } as Record<string, string>,
  goodForm: 'Good form',
  compare: 'Your movement vs target',
  waiting: 'Press Start to see your digital twin.',
  measured: 'This joint counts the repetitions',
}

type TwinText = typeof en

const ms: TwinText = {
  title: 'Kembar digital',
  subtitle: 'Pergerakan anda dicerminkan secara langsung, di sebelah pergerakan sasaran.',
  you: 'Anda',
  target: 'Pergerakan sasaran',
  knee: 'Sudut lutut',
  hip: 'Sudut pinggul',
  shoulder: 'Sudut bahu',
  lean: 'Condong badan',
  reps: 'Ulangan',
  status: 'Status pergerakan',
  statusText: { GOOD: 'Baik', NEEDS_ADJUSTMENT: 'Perlu dibetulkan', NOT_VISIBLE: 'Tidak nampak anda' },
  goodForm: 'Postur baik',
  compare: 'Pergerakan anda berbanding sasaran',
  waiting: 'Tekan Mula untuk melihat kembar digital anda.',
  measured: 'Sendi ini mengira ulangan',
}

const zh: TwinText = {
  title: '数字孪生',
  subtitle: '实时镜像您的动作，并与目标动作对比。',
  you: '您',
  target: '目标动作',
  knee: '膝盖角度',
  hip: '髋部角度',
  shoulder: '肩膀角度',
  lean: '身体前倾',
  reps: '次数',
  status: '动作状态',
  statusText: { GOOD: '良好', NEEDS_ADJUSTMENT: '需要调整', NOT_VISIBLE: '看不到您' },
  goodForm: '姿势良好',
  compare: '您的动作与目标对比',
  waiting: '按“开始”查看您的数字孪生。',
  measured: '这个关节用来计算次数',
}

const ta: TwinText = {
  title: 'டிஜிட்டல் இரட்டை',
  subtitle: 'உங்கள் அசைவு நேரலையில் பிரதிபலிக்கப்படுகிறது, இலக்கு அசைவுடன் ஒப்பிட்டு.',
  you: 'நீங்கள்',
  target: 'இலக்கு அசைவு',
  knee: 'முழங்கால் கோணம்',
  hip: 'இடுப்பு கோணம்',
  shoulder: 'தோள் கோணம்',
  lean: 'உடல் சாய்வு',
  reps: 'முறைகள்',
  status: 'அசைவு நிலை',
  statusText: { GOOD: 'நன்று', NEEDS_ADJUSTMENT: 'சரிசெய்ய வேண்டும்', NOT_VISIBLE: 'நீங்கள் தெரியவில்லை' },
  goodForm: 'நல்ல நிலை',
  compare: 'உங்கள் அசைவு vs இலக்கு',
  waiting: 'உங்கள் டிஜிட்டல் இரட்டையைப் பார்க்க தொடங்கு அழுத்துங்கள்.',
  measured: 'இந்த மூட்டு முறைகளைக் கணக்கிடுகிறது',
}

export const TWIN_TEXT: Record<Lang, TwinText> = { en, ms, zh, ta }
