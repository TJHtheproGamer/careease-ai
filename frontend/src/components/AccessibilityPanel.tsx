import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Eye, Contrast, Volume2, X, ArrowRight } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { LANGUAGES } from '../i18n/strings'
import { Toggle } from './ui'

export function LanguagePicker({ large = false }: { large?: boolean }) {
  const { prefs, update } = usePreferences()
  return (
    <div className={clsx('grid gap-2', large ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2')} role="radiogroup" aria-label="Language">
      {LANGUAGES.map((l) => {
        const active = prefs.language === l.code
        return (
          <button
            key={l.code}
            role="radio"
            aria-checked={active}
            onClick={() => update({ language: l.code })}
            className={clsx(
              'rounded-xl border-2 px-3 py-3 text-left transition-colors',
              active ? 'border-brand bg-brand-soft' : 'border-line hover:border-muted',
            )}
          >
            <div className="font-bold">{l.native}</div>
            <div className="text-xs text-muted">{l.english}</div>
          </button>
        )
      })}
    </div>
  )
}

/** Slide-over with the most important accessibility switches, reachable from every screen. */
export function AccessibilityPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { prefs, update, t, speak } = usePreferences()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-ink/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('quickSettings')}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto bg-surface shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="flex items-center justify-between border-b border-line p-5">
              <h2 className="text-xl font-bold">{t('quickSettings')}</h2>
              <button ref={closeRef} onClick={onClose} className="grid size-11 place-items-center rounded-xl hover:bg-surface-2" aria-label={t('close')}>
                <X className="size-6" />
              </button>
            </div>
            <div className="flex flex-col gap-2 p-4">
              <Toggle
                icon={<Eye className="size-5" />}
                label={t('elderlyMode')}
                description={t('elderlyModeDesc')}
                checked={prefs.elderlyMode}
                onChange={(v) => update({ elderlyMode: v })}
              />
              <Toggle
                icon={<Contrast className="size-5" />}
                label={t('highContrast')}
                description={t('highContrastDesc')}
                checked={prefs.highContrast || (prefs.elderlyMode && !prefs.darkMode)}
                onChange={(v) => update({ highContrast: v })}
              />
              <Toggle
                icon={<Volume2 className="size-5" />}
                label={t('voiceMode')}
                description={t('voiceModeDesc')}
                checked={prefs.voiceMode}
                onChange={(v) => {
                  update({ voiceMode: v })
                  if (v) speak(t('voiceMode'))
                }}
              />
              <div className="mt-3 px-3">
                <div className="mb-2 font-semibold">{t('languageMode')}</div>
                <LanguagePicker />
              </div>
            </div>
            <div className="mt-auto border-t border-line p-4">
              <Link to="/accessibility" onClick={onClose} className="flex items-center justify-between rounded-xl px-3 py-3 font-semibold text-accent hover:bg-accent-soft">
                {t('allSettings')} <ArrowRight className="size-5" />
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
