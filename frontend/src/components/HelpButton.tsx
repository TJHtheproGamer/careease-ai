import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router'
import { Check, LifeBuoy, Phone, Siren, Users, X } from 'lucide-react'
import { EMERGENCY_TEXT } from '../i18n/emergency'
import { api, ApiError } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { CARE_TEXT } from '../i18n/care'
import { Button } from './ui'

/** Always-visible Help button: call 999, or (after a second confirmation) alert the family through the demo outbox. */
export function HelpButton() {
  const { prefs } = usePreferences()
  const c = CARE_TEXT[prefs.language]
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const close = () => {
    setOpen(false)
    setConfirming(false)
    setSent(false)
    setNote('')
    setError(null)
  }

  const send = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.emergency(note, prefs.language)
      setSent(true)
      setConfirming(false)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-danger px-3.5 font-semibold text-white shadow-sm hover:brightness-95">
        <LifeBuoy className="size-5" aria-hidden />
        <span className="hidden sm:inline">{c.help}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={close}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl">
              <div className="mb-3 flex items-start justify-between gap-3">
                <h2 id="help-title" className="text-2xl font-bold">{c.helpTitle}</h2>
                <button onClick={close} aria-label={c.close} className="grid size-10 place-items-center rounded-lg hover:bg-surface-2"><X className="size-5" /></button>
              </div>
              <p className="mb-4 text-muted">{c.helpBody}</p>
              <a href="tel:999" className="mb-3 flex min-h-16 items-center justify-center gap-3 rounded-2xl bg-danger text-2xl font-bold text-white shadow">
                <Phone className="size-7" aria-hidden /> {c.call999}
              </a>
              <Link to="/emergency" onClick={close}
                className="mb-3 flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-danger/50 bg-danger-soft text-lg font-bold text-danger">
                <Siren className="size-6" aria-hidden /> {EMERGENCY_TEXT[prefs.language].openFromHelp}
              </Link>
              {sent ? (
                <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-4 py-3 font-semibold text-ok"><Check className="size-5 shrink-0" /> {c.familyAlerted}</p>
              ) : confirming ? (
                <div className="flex flex-col gap-2 rounded-2xl border border-line p-3">
                  <label className="flex flex-col gap-1 text-sm font-semibold">
                    {c.helpNote}
                    <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120}
                      className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal outline-none focus:border-brand" />
                  </label>
                  <p className="font-semibold">{c.confirmAlert}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={() => setConfirming(false)}>{c.cancel}</Button>
                    <Button loading={busy} onClick={send}>{c.yesAlert}</Button>
                  </div>
                </div>
              ) : (
                <Button variant="secondary" size="lg" className="w-full" icon={<Users className="size-5" />} onClick={() => setConfirming(true)}>{c.alertFamily}</Button>
              )}
              {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
