import { Component, type ReactNode } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { usePreferences } from '../context/Preferences'

function CrashMessage() {
  const { t } = usePreferences()
  return (
    <div role="alert" className="mx-auto mt-10 max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
      <AlertTriangle className="mx-auto size-10 text-warn" aria-hidden />
      <h1 className="mt-3 text-xl font-bold">{t('crashTitle')}</h1>
      <p className="mt-2 text-muted">{t('crashBody')}</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-strong"
      >
        <RotateCcw className="size-4" aria-hidden /> {t('reload')}
      </button>
    </div>
  )
}

/** Keeps one broken screen from blanking the whole app. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('CareEase screen error:', error)
  }

  render() {
    return this.state.failed ? <CrashMessage /> : this.props.children
  }
}
