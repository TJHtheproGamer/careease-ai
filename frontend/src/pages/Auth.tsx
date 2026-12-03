import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowLeft, Check, Eye, EyeOff, Globe2, HeartHandshake, KeyRound, Lock, ShieldCheck, TriangleAlert, UserRound } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { useRefreshStatus, useSystemStatus } from '../lib/SystemStatus'
import { AUTH_TEXT } from '../i18n/auth'
import { LANGUAGES } from '../i18n/strings'
import { Logo } from '../components/AppShell'
import { Button } from '../components/ui'

const POINT_ICON = [Lock, KeyRound, Globe2]
/** The last username used on this device (never the password), so returning people only type their password. */
const LAST_USER_KEY = 'careease.lastUsername'
function remember(name?: string) {
  try { if (name) localStorage.setItem(LAST_USER_KEY, name) } catch { /* private browsing */ }
}
function lastUsername() {
  try { return localStorage.getItem(LAST_USER_KEY) ?? '' } catch { return '' }
}

/** Only same-site paths are allowed after signing in, so a link can never send someone to another website. */
function safeNext(raw: string | null) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/signin') && !raw.startsWith('/signup') ? raw : '/dashboard'
}

/**
 * Sign in and Create account. Java checks everything (username rules, password rules, wrong passwords,
 * too many tries) and keeps only a salted hash of the password; this page shows its answers next to the right field.
 */
export default function Auth({ mode }: { mode: 'signin' | 'signup' }) {
  const { prefs, update, reloadFromServer, pushToServer } = usePreferences()
  const a = AUTH_TEXT[prefs.language]
  const status = useSystemStatus()
  const refresh = useRefreshStatus()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const signup = mode === 'signup'
  const [username, setUsername] = useState(() => (mode === 'signin' ? lastUsername() : ''))
  const userRef = useRef<HTMLInputElement>(null)
  const passRef = useRef<HTMLInputElement>(null)
  // put the cursor where typing starts: the password when the username is already filled in
  useEffect(() => {
    ;(username && mode === 'signin' ? passRef : userRef).current?.focus()
    // only when the page opens or switches between sign in and create account
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})

  if (status?.signedIn) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    // Enter in the username box moves on to the password instead of trying with an empty password
    if (username.trim() && !password) {
      passRef.current?.focus()
      return
    }
    if (!username.trim()) {
      userRef.current?.focus()
      return
    }
    setBusy(true)
    setError(null)
    setFields({})
    try {
      if (signup) {
        const me = await api.signUp(username, password)
        remember(me.username)
        await pushToServer()
      } else {
        const me = await api.signIn(username, password)
        remember(me.username)
        await reloadFromServer()
      }
      await refresh()
      navigate(next, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setFields(err.fields)
        // after a wrong password, clear it and put the cursor back so they can simply type it again
        if (err.fields.password && !signup) {
          setPassword('')
          setTimeout(() => passRef.current?.focus(), 0)
        }
      }
      else setError(err instanceof ApiError ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const long = password.length >= 8
  const differs = password.length > 0 && password.toLowerCase() !== username.trim().toLowerCase()
  const query = params.get('next') ? `?next=${encodeURIComponent(next)}` : ''

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      {/* calm brand panel */}
      <aside className="bg-hero dot-grid relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col">
        <div className="hero-glow -right-20 top-10 size-72" aria-hidden />
        <Link to="/" className="flex items-center gap-2.5 font-bold">
          <span className="grid size-10 place-items-center rounded-xl bg-white/15"><HeartHandshake className="size-5" aria-hidden /></span>
          <span className="text-lg">CareEase <span className="opacity-80">AI</span></span>
        </Link>
        <div className="my-auto max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight">{a.heroTitle}</h2>
          <ul className="mt-8 flex flex-col gap-4">
            {a.points.map((p, i) => {
              const Icon = POINT_ICON[i]
              return (
                <motion.li key={p} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }}
                  className="flex items-center gap-3 text-lg">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/15"><Icon className="size-5" aria-hidden /></span>{p}
                </motion.li>
              )
            })}
          </ul>
        </div>
      </aside>

      {/* the form */}
      <main className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="lg:hidden"><Logo /></div>
          <Link to="/" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-muted hover:text-ink lg:ml-0">
            <ArrowLeft className="size-4" aria-hidden /> {a.back}
          </Link>
          <select value={prefs.language} onChange={(e) => update({ language: e.target.value as typeof prefs.language })} aria-label="Language"
            className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-bold">
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
          </select>
        </div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
          className="mx-auto my-auto w-full max-w-md py-8">
          {/* sign in / create account switch */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-surface-2 p-1" role="tablist">
            {(['signin', 'signup'] as const).map((m) => (
              <Link key={m} to={`/${m}${query}`} role="tab" aria-selected={mode === m} replace
                className={clsx('relative grid min-h-12 place-items-center rounded-xl font-bold transition-colors',
                  mode === m ? 'text-ink' : 'text-muted hover:text-ink')}>
                {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-xl bg-surface shadow-card" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative">{m === 'signin' ? a.tabSignIn : a.tabSignUp}</span>
              </Link>
            ))}
          </div>

          <h1 className="font-display mt-8 text-3xl font-extrabold md:text-4xl">{signup ? a.signUpTitle : a.signInTitle}</h1>
          <p className="mt-2 text-lg text-muted">{signup ? a.signUpSub : a.signInSub}</p>

          {status?.storageMayReset && (
            <p className="mt-5 flex gap-2 rounded-2xl bg-warn-soft p-3 text-sm font-semibold text-warn" role="note">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {a.resetNote}
            </p>
          )}

          <form onSubmit={submit} className="mt-6 flex flex-col gap-5" noValidate>
            <label className="block">
              <span className="font-bold">{a.username}</span>
              <span className="relative mt-1.5 block">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                <input ref={userRef} value={username} onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && username.trim() && !password) { e.preventDefault(); passRef.current?.focus() } }} autoComplete="username" autoCapitalize="none" spellCheck={false}
                  maxLength={30} required aria-invalid={!!fields.username} aria-describedby="username-help"
                  className={clsx('min-h-14 w-full rounded-2xl border bg-surface pl-12 pr-4 text-lg outline-none focus:ring-2 focus:ring-brand/25',
                    fields.username ? 'border-danger' : 'border-line focus:border-brand')} />
              </span>
              <span id="username-help" className={clsx('mt-1.5 block text-sm', fields.username ? 'font-semibold text-danger' : 'text-muted')}>
                {fields.username ?? (signup ? a.usernameHint : '')}
              </span>
            </label>

            <label className="block">
              <span className="font-bold">{a.password}</span>
              <span className="relative mt-1.5 block">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                <input ref={passRef} type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                  autoComplete={signup ? 'new-password' : 'current-password'} maxLength={100} required
                  aria-invalid={!!fields.password} aria-describedby="password-help"
                  className={clsx('min-h-14 w-full rounded-2xl border bg-surface pl-12 pr-24 text-lg outline-none focus:ring-2 focus:ring-brand/25',
                    fields.password ? 'border-danger' : 'border-line focus:border-brand')} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-pressed={show}
                  className="absolute right-2 top-1/2 inline-flex min-h-10 -translate-y-1/2 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-brand hover:bg-brand-soft">
                  {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />} {show ? a.hide : a.show}
                </button>
              </span>
              <span id="password-help" className="mt-1.5 block">
                {fields.password && <span className="block text-sm font-semibold text-danger" role="alert">{fields.password}</span>}
                {signup && !fields.password && (
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {[[long, a.rule8], [differs, a.ruleDiff]].map(([ok, label]) => (
                      <span key={String(label)} className={clsx('inline-flex items-center gap-1.5 font-semibold', ok ? 'text-ok' : 'text-muted')}>
                        <span className={clsx('grid size-4 place-items-center rounded-full', ok ? 'bg-ok text-on-brand' : 'border border-line')}>
                          {ok && <Check className="size-3" aria-hidden />}
                        </span>
                        {label}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </label>

            {error && <p className="rounded-2xl bg-danger-soft p-3 font-semibold text-danger" role="alert">{error}</p>}

            <Button type="submit" size="lg" loading={busy} disabled={!username.trim() || !password} className="w-full">
              {busy ? a.checking : signup ? a.signUpBtn : a.signInBtn}
            </Button>
          </form>

          <p className="mt-6 text-center text-muted">
            {signup ? a.haveAccount : a.noAccount}{' '}
            <Link to={`/${signup ? 'signin' : 'signup'}${query}`} replace className="font-bold text-brand hover:underline">
              {signup ? a.tabSignIn : a.tabSignUp}
            </Link>
          </p>
          {!signup && <p className="mt-3 text-center text-sm text-muted">{a.forgot}</p>}
          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck className="size-4 text-ok" aria-hidden /> {a.points[1]}</p>
        </motion.div>
      </main>
    </div>
  )
}
