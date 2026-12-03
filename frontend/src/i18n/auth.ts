import type { Lang } from '../lib/api'

/** Words for the sign-in / create-account screens and the sign-out button. */
export interface AuthText {
  signInTitle: string
  signInSub: string
  signUpTitle: string
  signUpSub: string
  tabSignIn: string
  tabSignUp: string
  username: string
  usernameHint: string
  password: string
  show: string
  hide: string
  signInBtn: string
  signUpBtn: string
  noAccount: string
  haveAccount: string
  rule8: string
  ruleDiff: string
  heroTitle: string
  points: string[]
  resetNote: string
  forgot: string
  signOut: string
  signedInAs: string
  back: string
  checking: string
}

export const AUTH_TEXT: Record<Lang, AuthText> = {
  en: {
    signInTitle: 'Welcome back',
    signInSub: 'Sign in to see your medicines, reports and reminders.',
    signUpTitle: 'Create your account',
    signUpSub: 'Your own private space. It takes one minute.',
    tabSignIn: 'Sign in',
    tabSignUp: 'Create account',
    username: 'Username',
    usernameHint: '3 to 30 letters or numbers. You may also use . _ -',
    password: 'Password',
    show: 'Show',
    hide: 'Hide',
    signInBtn: 'Sign in',
    signUpBtn: 'Create my account',
    noAccount: 'New to CareEase?',
    haveAccount: 'Already have an account?',
    rule8: 'At least 8 characters',
    ruleDiff: 'Different from your username',
    heroTitle: 'Your health, in your own private space',
    points: [
      'Only you can see your medicines, reports and garden',
      'Your password is never stored, only a secure fingerprint of it',
      'English, Bahasa Melayu, 中文 and தமிழ்',
    ],
    resetNote: 'This is a free demo website: accounts may be cleared when the server restarts. Please do not keep real health information here.',
    forgot: 'Forgot your password? There is no email reset yet, so please create a new account.',
    signOut: 'Sign out',
    signedInAs: 'Signed in as',
    back: 'Back to home',
    checking: 'Checking…',
  },
  ms: {
    signInTitle: 'Selamat kembali',
    signInSub: 'Log masuk untuk melihat ubat, laporan dan peringatan anda.',
    signUpTitle: 'Cipta akaun anda',
    signUpSub: 'Ruang peribadi anda sendiri. Hanya satu minit.',
    tabSignIn: 'Log masuk',
    tabSignUp: 'Cipta akaun',
    username: 'Nama pengguna',
    usernameHint: '3 hingga 30 huruf atau nombor. Boleh juga guna . _ -',
    password: 'Kata laluan',
    show: 'Tunjuk',
    hide: 'Sorok',
    signInBtn: 'Log masuk',
    signUpBtn: 'Cipta akaun saya',
    noAccount: 'Baru dengan CareEase?',
    haveAccount: 'Sudah ada akaun?',
    rule8: 'Sekurang-kurangnya 8 aksara',
    ruleDiff: 'Berbeza daripada nama pengguna',
    heroTitle: 'Kesihatan anda, dalam ruang peribadi anda',
    points: [
      'Hanya anda boleh melihat ubat, laporan dan taman anda',
      'Kata laluan anda tidak pernah disimpan, hanya cap jari selamatnya',
      'English, Bahasa Melayu, 中文 dan தமிழ்',
    ],
    resetNote: 'Ini laman demo percuma: akaun mungkin dipadam apabila pelayan dimulakan semula. Jangan simpan maklumat kesihatan sebenar di sini.',
    forgot: 'Lupa kata laluan? Belum ada tetapan semula melalui e-mel, jadi sila cipta akaun baharu.',
    signOut: 'Log keluar',
    signedInAs: 'Log masuk sebagai',
    back: 'Kembali ke utama',
    checking: 'Menyemak…',
  },
  zh: {
    signInTitle: '欢迎回来',
    signInSub: '登录后查看您的药物、报告和提醒。',
    signUpTitle: '创建您的账户',
    signUpSub: '属于您自己的私人空间，只需一分钟。',
    tabSignIn: '登录',
    tabSignUp: '创建账户',
    username: '用户名',
    usernameHint: '3至30个字母或数字，也可以使用 . _ -',
    password: '密码',
    show: '显示',
    hide: '隐藏',
    signInBtn: '登录',
    signUpBtn: '创建我的账户',
    noAccount: '第一次使用 CareEase？',
    haveAccount: '已经有账户？',
    rule8: '至少8个字符',
    ruleDiff: '不能与用户名相同',
    heroTitle: '您的健康，在您自己的私人空间',
    points: [
      '只有您能看到自己的药物、报告和花园',
      '我们从不保存您的密码，只保存它的安全指纹',
      'English、Bahasa Melayu、中文和 தமிழ்',
    ],
    resetNote: '这是免费的演示网站：服务器重启时账户可能会被清除。请不要在这里保存真实的健康资料。',
    forgot: '忘记密码？目前还没有电邮重设功能，请创建一个新账户。',
    signOut: '退出登录',
    signedInAs: '登录身份',
    back: '返回首页',
    checking: '正在检查…',
  },
  ta: {
    signInTitle: 'மீண்டும் வருக',
    signInSub: 'உங்கள் மருந்துகள், அறிக்கைகள், நினைவூட்டல்களைப் பார்க்க உள்நுழையுங்கள்.',
    signUpTitle: 'உங்கள் கணக்கை உருவாக்குங்கள்',
    signUpSub: 'உங்களுக்கே உரிய தனிப்பட்ட இடம். ஒரு நிமிடம் போதும்.',
    tabSignIn: 'உள்நுழை',
    tabSignUp: 'கணக்கு உருவாக்கு',
    username: 'பயனர் பெயர்',
    usernameHint: '3 முதல் 30 எழுத்துகள் அல்லது எண்கள். . _ - பயன்படுத்தலாம்',
    password: 'கடவுச்சொல்',
    show: 'காட்டு',
    hide: 'மறை',
    signInBtn: 'உள்நுழை',
    signUpBtn: 'என் கணக்கை உருவாக்கு',
    noAccount: 'CareEase-க்கு புதியவரா?',
    haveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    rule8: 'குறைந்தது 8 எழுத்துகள்',
    ruleDiff: 'பயனர் பெயரிலிருந்து வேறுபட்டது',
    heroTitle: 'உங்கள் உடல்நலம், உங்கள் தனிப்பட்ட இடத்தில்',
    points: [
      'உங்கள் மருந்துகள், அறிக்கைகள், தோட்டத்தை நீங்கள் மட்டுமே பார்க்க முடியும்',
      'உங்கள் கடவுச்சொல் சேமிக்கப்படுவதில்லை, அதன் பாதுகாப்பான கைரேகை மட்டுமே',
      'English, Bahasa Melayu, 中文 மற்றும் தமிழ்',
    ],
    resetNote: 'இது இலவச டெமோ இணையதளம்: சர்வர் மறுதொடக்கம் செய்யும்போது கணக்குகள் அழிக்கப்படலாம். உண்மையான உடல்நலத் தகவல்களை இங்கே வைக்க வேண்டாம்.',
    forgot: 'கடவுச்சொல் மறந்துவிட்டதா? மின்னஞ்சல் மீட்டமைப்பு இன்னும் இல்லை, புதிய கணக்கை உருவாக்குங்கள்.',
    signOut: 'வெளியேறு',
    signedInAs: 'உள்நுழைந்தவர்',
    back: 'முகப்புக்குத் திரும்பு',
    checking: 'சரிபார்க்கிறது…',
  },
}
