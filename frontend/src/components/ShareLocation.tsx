import { useState } from 'react'
import { Check, ClipboardCopy, MapPin, Navigation, Share2 } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { UX_TEXT } from '../i18n/ux'

type State = { kind: 'idle' } | { kind: 'busy' } | { kind: 'found'; lat: number; lon: number; acc: number } | { kind: 'failed' }

/**
 * Emergency: find where the person is (browser location, never stored or sent to CareEase) and share it with
 * one tap: the phone's share sheet, a copy, or a maps link they can read out to 999.
 */
export function ShareLocation() {
  const { prefs } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)

  const locate = () => {
    if (!navigator.geolocation) {
      setState({ kind: 'failed' })
      return
    }
    setState({ kind: 'busy' })
    navigator.geolocation.getCurrentPosition(
      (p) => setState({ kind: 'found', lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy) }),
      () => setState({ kind: 'failed' }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  }

  if (state.kind === 'found') {
    const coords = `${state.lat.toFixed(5)}, ${state.lon.toFixed(5)}`
    const url = `https://maps.google.com/?q=${state.lat.toFixed(5)},${state.lon.toFixed(5)}`
    const text = `${u.locationFound}: ${coords} (±${state.acc} m) ${url}`
    const share = async () => {
      try { await navigator.share({ title: u.locationFound, text, url }) } catch { /* closed */ }
    }
    const copy = async () => {
      await navigator.clipboard?.writeText(text).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
    return (
      <div className="rounded-2xl border-2 border-brand/40 bg-brand-soft p-4" role="status">
        <p className="flex items-center gap-2 font-bold text-brand"><MapPin className="size-5" aria-hidden /> {u.locationFound}</p>
        <p className="mt-1 text-2xl font-extrabold tabular-nums">{coords}</p>
        <p className="text-sm text-muted">± {state.acc} m</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {'share' in navigator && (
            <button onClick={share} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-4 font-bold text-white"><Share2 className="size-5" aria-hidden /> {u.shareIt}</button>
          )}
          <button onClick={copy} className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 font-bold">
            {copied ? <Check className="size-5 text-ok" aria-hidden /> : <ClipboardCopy className="size-5" aria-hidden />} {copied ? u.copied : u.copy}
          </button>
          <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 font-bold text-brand">
            <Navigation className="size-5" aria-hidden /> {u.openMaps}
          </a>
        </div>
      </div>
    )
  }

  return (
    <div>
      <button onClick={locate} disabled={state.kind === 'busy'}
        className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl border-2 border-danger/40 bg-surface px-4 text-lg font-bold text-danger disabled:opacity-70">
        <MapPin className={state.kind === 'busy' ? 'size-6 animate-pulse' : 'size-6'} aria-hidden />
        {state.kind === 'busy' ? u.locating : u.shareLocation}
      </button>
      {state.kind === 'failed' && <p className="mt-2 text-sm font-semibold text-danger" role="alert">{u.locationFailed}</p>}
    </div>
  )
}
