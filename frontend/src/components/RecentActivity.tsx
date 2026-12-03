import {
  Accessibility, Activity as ActivityIcon, Dumbbell, FileText, Languages, Mic, Pill, ScanLine, Users, Wind,
} from 'lucide-react'
import { api, type ActivityType } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { Card } from './ui'

const ACTIVITY_ICON: Record<ActivityType, typeof Pill> = {
  MEDICATION: Pill, PRESCRIPTION: ScanLine, TRANSLATION: Languages, REHAB: Dumbbell, WELLBEING: Wind, ACCESSIBILITY: Accessibility,
  ASSISTANT: Mic, CARE: Users, REPORT: FileText,
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return `${Math.max(1, mins)} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

/** The latest things done in the app, as a card. `refreshKey` reloads it after a change on the page. */
export function RecentActivity({ refreshKey = 0 }: { refreshKey?: unknown }) {
  const { t } = usePreferences()
  const { data } = useAsync(api.dashboard, [refreshKey])
  return (
    <Card className="p-5">
      <h2 className="mb-2 text-lg font-extrabold">{t('recentActivity')}</h2>
      {data && data.recentActivity.length === 0 && <p className="py-3 text-muted">—</p>}
      <ul className="grid gap-x-8 md:grid-cols-2">
        {data?.recentActivity.map((a) => {
          const Icon = ACTIVITY_ICON[a.type] ?? ActivityIcon
          return (
            <li key={a.id} className="flex items-center gap-3 border-b border-line/70 py-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted"><Icon className="size-4" aria-hidden /></div>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{a.title}</span>
              <span className="shrink-0 text-xs text-muted">{timeAgo(a.occurredAt)}</span>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
