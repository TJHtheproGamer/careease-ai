import { Link } from 'react-router'
import { Compass, House } from 'lucide-react'
import { usePreferences } from '../context/Preferences'

export default function NotFound() {
  const { t } = usePreferences()
  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
      <Compass className="mx-auto size-10 text-brand" aria-hidden />
      <h1 className="mt-3 text-xl font-bold">{t('notFoundTitle')}</h1>
      <p className="mt-2 text-muted">{t('notFoundBody')}</p>
      <Link to="/dashboard" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-strong">
        <House className="size-4" aria-hidden /> {t('navHome')}
      </Link>
    </div>
  )
}
