import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Accessibility, Contrast, Eye, Mic, Sparkles, Volume2, Moon } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { Badge, Button, Card, PageHeader } from '../components/ui'
import { LanguagePicker } from '../components/AccessibilityPanel'
import { speechSupported } from '../lib/speech'
import { UX_TEXT } from '../i18n/ux'

export default function AccessibilitySettings() {
  const { prefs, update, t, speak, synced } = usePreferences()

  return (
    <>
      <PageHeader
        icon={<Accessibility className="size-6" />}
        title={t('accessibility')}
        subtitle={t('accessibilityIntro')}
        actions={!synced && <Badge tone="warn">Saved on this device only (server offline)</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Elderly mode hero */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-5">
            <div className="grid size-16 place-items-center rounded-2xl bg-brand text-white"><Eye className="size-8" /></div>
            <div className="min-w-60 flex-1">
              <h2 className="text-xl font-bold">{t('elderlyMode')}</h2>
              <p className="text-muted">{t('elderlyModeDesc')}</p>
            </div>
            <Button size="lg" variant={prefs.elderlyMode ? 'secondary' : 'primary'} onClick={() => update({ elderlyMode: !prefs.elderlyMode })} aria-pressed={prefs.elderlyMode}>
              {prefs.elderlyMode ? 'On ✓' : 'Turn on'}
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-2 px-3 text-lg font-bold">{t('display')}</h2>
          <ToggleRow
            icon={<Contrast className="size-5" />}
            label={t('highContrast')}
            description={prefs.elderlyMode ? `${t('highContrastDesc')} (${t('elderlyMode')})` : t('highContrastDesc')}
            checked={prefs.highContrast || prefs.elderlyMode}
            disabled={prefs.elderlyMode}
            onChange={(v) => update({ highContrast: v })}
          />
          <ToggleRow
            icon={<Sparkles className="size-5" />}
            label={t('reduceMotion')}
            description={t('reduceMotionDesc')}
            checked={prefs.reduceMotion}
            onChange={(v) => update({ reduceMotion: v })}
          />
          <ToggleRow
            icon={<Moon className="size-5" />}
            label={UX_TEXT[prefs.language].darkMode}
            description={UX_TEXT[prefs.language].darkModeDesc}
            checked={prefs.darkMode && !prefs.highContrast && !prefs.elderlyMode}
            disabled={prefs.highContrast || prefs.elderlyMode}
            onChange={(v) => update({ darkMode: v })}
          />
        </Card>

        <Card className="p-5">
          <h2 className="mb-2 px-3 text-lg font-bold">{t('voice')}</h2>
          <ToggleRow
            icon={<Volume2 className="size-5" />}
            label={t('voiceMode')}
            description={t('voiceModeDesc')}
            checked={prefs.voiceMode}
            onChange={(v) => update({ voiceMode: v })}
          />
          <div className="px-3 pt-2">
            {speechSupported ? (
              <Button variant="secondary" icon={<Volume2 className="size-5" />} onClick={() => speak(t('accessibilityIntro'))}>
                Test voice
              </Button>
            ) : (
              <p className="text-sm text-warn">{t('ttsUnsupported')}</p>
            )}
            <Link to="/medibridge/assistant" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-accent"><Mic className="size-4" /> {t('voiceAssistant')}</Link>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="text-lg font-bold">{t('languageMode')}</h2>
          <p className="mb-4 text-sm text-muted">{t('languageModeDesc')}</p>
          <LanguagePicker large />
        </Card>
      </div>
    </>
  )
}

function ToggleRow(props: { icon: ReactNode; label: string; description: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={'flex items-center gap-4 rounded-xl p-3 ' + (props.disabled ? 'opacity-70' : 'cursor-pointer hover:bg-surface-2')}>
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">{props.icon}</div>
      <div className="flex-1">
        <div className="font-semibold">{props.label}</div>
        <div className="text-sm text-muted">{props.description}</div>
      </div>
      <input type="checkbox" role="switch" className="size-6 accent-[var(--brand)]" checked={props.checked} disabled={props.disabled} onChange={(e) => props.onChange(e.target.checked)} />
    </label>
  )
}
