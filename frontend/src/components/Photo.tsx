import { useState } from 'react'
import clsx from 'clsx'
import { Camera } from 'lucide-react'
import { PHOTOS, photoKey, type PhotoKind } from '../lib/photos'
import type { Lang } from '../lib/api'

/**
 * A real photo for a medical word or a dish (from Wikimedia Commons, saved in /public/photos). If a photo is
 * missing or fails to load, `fallback` (the old picture) is shown instead.
 */
export function Photo({ kind, id, alt, className, fallback }: {
  kind: PhotoKind; id: string; alt: string; className?: string; fallback?: React.ReactNode
}) {
  const key = photoKey(kind, id)
  const [broken, setBroken] = useState(false)
  if (!PHOTOS[key] || broken) return <>{fallback}</>
  return (
    <img src={`/photos/${key}.jpg`} alt={alt} loading="lazy" decoding="async" onError={() => setBroken(true)}
      className={clsx('shrink-0 bg-surface-2 object-cover', className)} />
  )
}

const CREDIT_TEXT: Record<Lang, string> = {
  en: 'Photo credits', ms: 'Kredit foto', zh: '图片来源', ta: 'புகைப்பட நன்றி',
}

/** The photographers and licences for the photos of one kind, as Wikimedia Commons asks. */
export function PhotoCredits({ kind, lang, names }: { kind: PhotoKind; lang: Lang; names?: Record<string, string> }) {
  const list = Object.entries(PHOTOS).filter(([k]) => k.startsWith(`${kind}/`))
  if (list.length === 0) return null
  return (
    <details className="rounded-2xl border border-line px-3 py-2 text-sm text-muted">
      <summary className="flex min-h-10 cursor-pointer items-center gap-2 font-semibold"><Camera className="size-4" aria-hidden /> {CREDIT_TEXT[lang]}</summary>
      <ul className="mt-1 space-y-1 pb-1">
        {list.map(([k, c]) => (
          <li key={k}>
            <b className="text-ink">{names?.[k.slice(kind.length + 1)] ?? c.subject}</b>: {c.artist || 'Unknown'} ·{' '}
            <a href={c.licenseUrl || c.page} target="_blank" rel="noreferrer" className="underline">{c.license}</a> ·{' '}
            <a href={c.page} target="_blank" rel="noreferrer" className="underline">Wikimedia Commons</a>
          </li>
        ))}
      </ul>
    </details>
  )
}
