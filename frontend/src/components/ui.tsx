import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import { AlertTriangle, ArrowLeft, CircleAlert, CircleCheck, HeartHandshake, Loader2, Lock, ShieldCheck, Siren, Sparkles, Volume2 } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { UX_TEXT } from '../i18n/ux'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-strong shadow-[0_8px_20px_-10px_var(--brand)] active:scale-[0.98]',
  secondary: 'bg-surface text-ink border border-line hover:bg-surface-2 hover:border-muted/40 active:scale-[0.98]',
  ghost: 'text-ink hover:bg-surface-2',
  danger: 'bg-danger-soft text-danger hover:brightness-95',
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: 'md' | 'lg'
  icon?: ReactNode
  loading?: boolean
}>(function Button({ variant = 'primary', size = 'md', icon, loading, className, children, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-all',
        'disabled:cursor-not-allowed disabled:opacity-60 min-h-11',
        size === 'lg' ? 'px-6 py-3.5 text-lg' : 'px-4 py-2.5 text-[0.95rem]',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  )
})

export function Card({ className, children, as: As = 'section' }: { className?: string; children: ReactNode; as?: 'section' | 'div' | 'article' }) {
  return <As className={clsx('card rounded-3xl border border-line/80 bg-surface shadow-card', className)}>{children}</As>
}

export function Badge({ tone = 'neutral', children, className }: {
  tone?: 'neutral' | 'brand' | 'accent' | 'ok' | 'warn' | 'danger'
  children: ReactNode
  className?: string
}) {
  const tones = {
    neutral: 'bg-surface-2 text-muted',
    brand: 'bg-brand-soft text-brand',
    accent: 'bg-accent-soft text-accent',
    ok: 'bg-ok-soft text-ok',
    warn: 'bg-warn-soft text-warn',
    danger: 'bg-danger-soft text-danger',
  }
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)}>
      {children}
    </span>
  )
}

export function PageHeader({ title, subtitle, back, actions, icon }: {
  title: string
  subtitle?: string
  back?: string
  actions?: ReactNode
  icon?: ReactNode
}) {
  const { t } = usePreferences()
  return (
    <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6 sm:gap-4">
      <div>
        {back && (
          <Link to={back} className="mb-2 sm:mb-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-muted shadow-card hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> {t('back')}
          </Link>
        )}
        <div className="flex items-center gap-3">
          {icon && <div className="bg-hero grid size-10 sm:size-12 shrink-0 place-items-center rounded-2xl text-white shadow-[0_10px_24px_-12px_var(--brand)]">{icon}</div>}
          <h1 className="text-2xl font-extrabold tracking-tight md:text-[2rem]">{title}</h1>
        </div>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-muted sm:mt-2 sm:text-base">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </motion.header>
  )
}

/** Small "read aloud" button. Always available; more prominent in Voice Mode. */
export function SpeakButton({ text, className, label }: { text: string; className?: string; label?: string }) {
  const { speak, t, prefs } = usePreferences()
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-accent hover:bg-accent-soft',
        prefs.voiceMode && 'bg-accent-soft',
        className,
      )}
      aria-label={label ?? t('readAloud')}
    >
      <Volume2 className="size-4" aria-hidden />
      {(prefs.voiceMode || label) && <span>{label ?? t('readAloud')}</span>}
    </button>
  )
}

export function Toggle({ checked, onChange, label, description, icon }: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
  icon?: ReactNode
}) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-xl p-3 hover:bg-surface-2">
      {icon && <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">{icon}</div>}
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{label}</div>
        {description && <div className="text-sm text-muted">{description}</div>}
      </div>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className={clsx(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]',
          checked ? 'bg-brand' : 'bg-line',
        )}
      >
        <span className={clsx('absolute top-1 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-6' : 'left-1')} />
      </span>
    </label>
  )
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t, prefs } = usePreferences()
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl border border-line bg-surface p-5 shadow-card">
      <span className="tone-coral grid size-12 shrink-0 place-items-center rounded-2xl"><HeartHandshake className="size-6" aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <div className="font-bold">{UX_TEXT[prefs.language].kindError}</div>
        <div className="text-sm text-muted">{message.includes('Cannot reach') ? UX_TEXT[prefs.language].serverDown : message}</div>
      </div>
      {onRetry && <Button variant="secondary" onClick={onRetry}>{t('tryAgain')}</Button>}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-xl bg-surface-2', className)} />
}

export function SafetyNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-warn/25 bg-warn-soft p-4 text-sm text-ink">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export type StatusLevel = 'ok' | 'watch' | 'urgent'
const STATUS_STYLE: Record<StatusLevel, { cls: string; icon: typeof CircleCheck }> = {
  ok: { cls: 'bg-ok-soft text-ok', icon: CircleCheck },
  watch: { cls: 'bg-warn-soft text-warn', icon: CircleAlert },
  urgent: { cls: 'bg-danger-soft text-danger', icon: Siren },
}

/** Status is always colour + icon + words, never colour alone. */
export function StatusPill({ level, label, className }: { level: StatusLevel; label?: string; className?: string }) {
  const { prefs } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const { cls, icon: Icon } = STATUS_STYLE[level]
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold', cls, className)}>
      <Icon className="size-4" aria-hidden />
      {label ?? (level === 'ok' ? u.statusOk : level === 'watch' ? u.statusWatch : u.statusUrgent)}
    </span>
  )
}

/** "Your data stays on this device": the quiet trust line shown where personal data is entered. */
export function TrustBadge({ long = false, className }: { long?: boolean; className?: string }) {
  const { prefs } = usePreferences()
  const u = UX_TEXT[prefs.language]
  return (
    <p className={clsx('flex items-start gap-2 text-sm text-muted', className)}>
      <Lock className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
      <span>{long ? u.trustLocalLong : u.trustLocal}</span>
    </p>
  )
}

/** Clear AI disclosure: who wrote this text, AI or CareEase's own checked rules. */
export function AiBadge({ ai, withNote = false }: { ai: boolean; withNote?: boolean }) {
  const { prefs } = usePreferences()
  const u = UX_TEXT[prefs.language]
  return (
    <span className="inline-flex flex-col gap-1">
      <span className={clsx('inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', ai ? 'tone-coral' : 'tone-teal')}>
        {ai ? <Sparkles className="size-3.5" aria-hidden /> : <ShieldCheck className="size-3.5" aria-hidden />}
        {ai ? u.aiBadge : u.rulesBadge}
      </span>
      {ai && withNote && <span className="text-xs text-muted">{u.aiDisclosure}</span>}
    </span>
  )
}

/** The gentle safety line: present, never nagging. */
export function CareNote({ className }: { className?: string }) {
  const { prefs } = usePreferences()
  return (
    <p className={clsx('flex items-center gap-2 text-sm text-muted', className)}>
      <HeartHandshake className="size-4 shrink-0 text-accent" aria-hidden /> {UX_TEXT[prefs.language].notDiagnosis}
    </p>
  )
}

/** Ease, the assistant: a small mint companion that breathes slowly, and faster while thinking. */
export function EaseAvatar({ size = 44, thinking = false, className }: { size?: number; thinking?: boolean; className?: string }) {
  return (
    <span className={clsx('relative inline-grid shrink-0 place-items-center', thinking && 'ease-thinking', className)} style={{ width: size, height: size }} aria-hidden>
      <span className="ease-ring absolute inset-0 rounded-full bg-brand/30" />
      <span className="ease-breathe relative grid size-full place-items-center rounded-full shadow-[0_8px_20px_-10px_var(--brand)]"
        style={{ background: 'radial-gradient(circle at 35% 30%, #a7ecd9, #3fb89c 55%, #0e7c6b)' }}>
        <svg viewBox="0 0 40 40" className="size-[62%]">
          <circle cx="14" cy="18" r="2.6" fill="#0b2b33" />
          <circle cx="26" cy="18" r="2.6" fill="#0b2b33" />
          <path d="M14 25 q6 5 12 0" stroke="#0b2b33" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="10" cy="24" r="2.2" fill="#f2876b" opacity="0.7" />
          <circle cx="30" cy="24" r="2.2" fill="#f2876b" opacity="0.7" />
        </svg>
      </span>
    </span>
  )
}

/** A kind empty state with a soft illustration-like icon and one clear next step. */
export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface-2/60 px-6 py-8 text-center">
      <div className="relative mb-3">
        <span className="absolute -inset-3 rounded-full bg-coral/15 blur-md" aria-hidden />
        <span className="tone-teal relative grid size-14 place-items-center rounded-2xl">{icon}</span>
      </div>
      <p className="font-bold">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
