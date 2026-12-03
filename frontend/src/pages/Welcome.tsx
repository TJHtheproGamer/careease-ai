import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowLeft, ArrowRight, Check, Eye, Moon, ShieldCheck, Sparkles } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { useRefreshStatus, useSystemStatus } from '../lib/SystemStatus'
import { UX_TEXT } from '../i18n/ux'
import { Button, Card, EaseAvatar, Toggle, TrustBadge } from '../components/ui'
import { LanguagePicker } from '../components/AccessibilityPanel'
import { Logo } from '../components/AppShell'

/**
 * First start for a real user, in three calm steps: language and comfort, name, privacy in plain words.
 * Java checks the name, saves it with the consent date in profile.txt, and stores the AI privacy choice.
 */
export default function Welcome() {
  const { prefs, update } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const status = useSystemStatus()
  const refresh = useRefreshStatus()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // someone who already gave a name (before the privacy step existed) keeps it
  useEffect(() => {
    api.profile().then((p) => { if (p.displayName) setName(p.displayName) }).catch(() => {})
  }, [])

  if (status && !status.signedIn) return <Navigate to="/signin?next=%2Fwelcome" replace />
  if (status && !status.needsSetup) return <Navigate to="/dashboard" replace />

  const finish = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.setUp(name)
      await refresh()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err))
      setStep(1)
    } finally {
      setBusy(false)
    }
  }

  const nextFromName = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim()) setStep(2)
  }

  const titles = [u.ob1Title, u.ob2Title, u.ob3Title]

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-4 py-5 md:px-8">
        <Logo />
        <p className="text-sm font-bold text-muted" aria-live="polite">{u.step} {step + 1} {u.of} 3</p>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-16 md:px-8">
        {/* progress */}
        <div className="mb-6 grid grid-cols-3 gap-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-2 overflow-hidden rounded-full bg-line">
              <motion.div className="h-full rounded-full bg-brand" initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.4 }} />
            </div>
          ))}
        </div>

        <div className="mb-6 flex items-center gap-4">
          <EaseAvatar size={64} />
          <h1 className="text-2xl font-extrabold md:text-3xl">{titles[step]}</h1>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            {step === 0 && (
              <Card className="p-6">
                <p className="mb-4 text-muted">{u.ob1Body}</p>
                <LanguagePicker large />
                <div className="mt-5 flex flex-col gap-1 border-t border-line pt-4">
                  <Toggle icon={<Eye className="size-5" />} label={u.textSize} checked={prefs.elderlyMode} onChange={(v) => update({ elderlyMode: v })} />
                  <Toggle icon={<Moon className="size-5" />} label={u.darkMode} description={u.darkModeDesc} checked={prefs.darkMode} onChange={(v) => update({ darkMode: v })} />
                </div>
                <Button size="lg" className="mt-6 w-full" onClick={() => setStep(1)}>{u.next} <ArrowRight className="size-5" aria-hidden /></Button>
              </Card>
            )}

            {step === 1 && (
              <Card className="p-6">
                <form onSubmit={nextFromName}>
                  <label className="block">
                    <span className="text-muted">{u.ob2Body}</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus autoComplete="given-name"
                      aria-label={u.yourName} aria-invalid={!!error} aria-describedby={error ? 'name-error' : undefined}
                      className={clsx('mt-3 min-h-14 w-full rounded-2xl border-2 bg-surface px-4 text-lg outline-none focus:border-brand', error ? 'border-danger' : 'border-line')} />
                    {error && <p id="name-error" className="mt-2 font-semibold text-danger">{error}</p>}
                  </label>
                  <TrustBadge className="mt-4" />
                  <div className="mt-6 flex gap-3">
                    <Button type="button" size="lg" variant="secondary" onClick={() => setStep(0)} aria-label={u.back}><ArrowLeft className="size-5" aria-hidden /></Button>
                    <Button type="submit" size="lg" className="flex-1" disabled={!name.trim()}>{u.next} <ArrowRight className="size-5" aria-hidden /></Button>
                  </div>
                </form>
              </Card>
            )}

            {step === 2 && (
              <Card className="p-6">
                <ul className="flex flex-col gap-3">
                  {u.privacy.map((line, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="tone-teal mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl">
                        {i === 2 ? <Sparkles className="size-4" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
                      </span>
                      <span className="leading-relaxed">{line}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-line pt-3">
                  <Toggle icon={<Sparkles className="size-5" />} label={u.aiHelp} description={u.aiHelpDesc} checked={prefs.aiAllowed} onChange={(v) => update({ aiAllowed: v })} />
                </div>
                <button type="button" role="checkbox" aria-checked={agree} onClick={() => setAgree(!agree)}
                  className={clsx('mt-4 flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors',
                    agree ? 'border-brand bg-brand-soft' : 'border-line hover:border-muted')}>
                  <span className={clsx('grid size-7 shrink-0 place-items-center rounded-lg border-2', agree ? 'border-brand bg-brand text-white' : 'border-muted/50')}>
                    {agree && <Check className="size-4" aria-hidden />}
                  </span>
                  {u.agree}
                </button>
                <div className="mt-6 flex gap-3">
                  <Button size="lg" variant="secondary" onClick={() => setStep(1)} aria-label={u.back}><ArrowLeft className="size-5" aria-hidden /></Button>
                  <Button size="lg" className="flex-1" disabled={!agree || busy} loading={busy} onClick={finish}>{u.start}</Button>
                </div>
              </Card>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
