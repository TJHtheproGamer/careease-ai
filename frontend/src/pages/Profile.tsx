import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Accessibility, ArrowRight, Droplet, FileHeart, HeartPulse, KeyRound, Moon, Pill, ShieldCheck, Sparkles, UserRound, Users } from 'lucide-react'
import { AUTH_TEXT } from '../i18n/auth'
import { SignOutButton } from '../components/AppShell'
import { api, ApiError, formatTime } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { useRefreshStatus, useSystemStatus } from '../lib/SystemStatus'
import { UX_TEXT } from '../i18n/ux'
import { LOCALE } from '../i18n/care'
import { Button, Card, EmptyState, PageHeader, Skeleton, Toggle, TrustBadge } from '../components/ui'

/**
 * Health profile & records: one calm overview of what CareEase keeps (all read from Java's text files)
 * and the privacy switches. Editing stays on each feature's own screen; this page links there.
 */
export default function Profile() {
  const { prefs, update, t } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const status = useSystemStatus()
  const refresh = useRefreshStatus()
  const profile = useAsync(api.profile)
  const meds = useAsync(api.medications)
  const card = useAsync(() => api.emergencyView(prefs.language, prefs.language))
  const family = useAsync(() => api.caregiverView(prefs.language))
  const [name, setName] = useState('')
  const [saved, setSaved] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)

  useEffect(() => { if (profile.data) setName(profile.data.displayName) }, [profile.data])

  const saveName = async (e: FormEvent) => {
    e.preventDefault()
    setNameError(null)
    try {
      await api.rename(name)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setNameError(err instanceof ApiError ? err.message : String(err))
    }
  }

  const setAi = (v: boolean) => {
    update({ aiAllowed: v })
    setTimeout(refresh, 400)
  }

  const stored = card.data?.stored

  return (
    <>
      <PageHeader icon={<UserRound className="size-6" />} title={u.profileTitle} subtitle={u.profileIntro} />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* about you */}
        <Section icon={<UserRound className="size-5" />} tone="tone-teal" title={u.aboutYou} delay={0}>
          <form onSubmit={saveName} className="flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-1">
              <span className="text-sm font-semibold text-muted">{u.yourName}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-invalid={!!nameError}
                className="mt-1 min-h-12 w-full rounded-2xl border border-line bg-surface px-4 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <Button type="submit" disabled={!name.trim()}>{saved ? u.saved : u.save}</Button>
          </form>
          {nameError && <p className="mt-2 text-sm font-semibold text-danger">{nameError}</p>}
          {status?.username && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface-2 px-4 py-2">
              <span className="flex items-center gap-2 text-sm text-muted"><KeyRound className="size-4" aria-hidden />
                {AUTH_TEXT[prefs.language].signedInAs} <b className="text-ink">{status.username}</b></span>
              <SignOutButton className="text-sm" />
            </div>
          )}
          {profile.data?.consentedOn && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted"><ShieldCheck className="size-4 text-ok" aria-hidden />
              {u.agree} · {new Date(profile.data.consentedOn).toLocaleDateString(LOCALE[prefs.language], { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          )}
        </Section>

        {/* medicines */}
        <Section icon={<Pill className="size-5" />} tone="tone-mint" title={u.medsTitle} link={{ to: '/medibridge/reminders', label: u.manage }} delay={0.05}>
          {!meds.data ? <Skeleton className="h-20" /> : meds.data.length === 0 ? (
            <EmptyState icon={<Pill className="size-6" />} title={u.noMeds} />
          ) : (
            <ul className="divide-y divide-line">
              {meds.data.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                  <span className="font-bold">{m.name}</span>
                  {m.dosage && <span className="text-sm text-muted">{m.dosage}</span>}
                  <span className="ml-auto text-sm font-semibold text-muted">{m.reminders.map((r) => formatTime(r.time)).join(' · ')}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* allergies + conditions, from the emergency card */}
        <Section icon={<FileHeart className="size-5" />} tone="tone-coral" title={u.healthNotes} link={{ to: '/emergency', label: u.editOnCard }} delay={0.1}>
          {!stored ? <Skeleton className="h-20" /> : (
            <dl className="grid gap-3 sm:grid-cols-2">
              <Fact icon={<HeartPulse className="size-4" />} label={u.allergies} value={stored.allergies || u.none} />
              <Fact icon={<HeartPulse className="size-4" />} label={u.conditions} value={stored.conditions || u.none} />
              {stored.bloodType && <Fact icon={<Droplet className="size-4" />} label="Blood type" value={stored.bloodType} />}
            </dl>
          )}
        </Section>

        {/* family */}
        <Section icon={<Users className="size-5" />} tone="tone-rose" title={u.familyTitle} link={{ to: '/medibridge/family', label: u.manage }} delay={0.15}>
          {!family.data ? <Skeleton className="h-16" /> : family.data.caregivers.length === 0 ? (
            <EmptyState icon={<Users className="size-6" />} title={u.noFamily} />
          ) : (
            <ul className="flex flex-col gap-2">
              {family.data.caregivers.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5">
                  <span className="tone-rose grid size-9 place-items-center rounded-full font-bold">{c.name.charAt(0)}</span>
                  <span className="min-w-0 flex-1"><span className="block font-bold">{c.name}</span><span className="text-sm text-muted">{c.relation}</span></span>
                  <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} className="text-sm font-bold text-brand">{c.phone}</a>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* privacy */}
        <Section icon={<ShieldCheck className="size-5" />} tone="tone-navy" title={u.privacyTitle} delay={0.2}>
          <TrustBadge long />
          <div className="mt-3 border-t border-line pt-2">
            <Toggle icon={<Sparkles className="size-5" />} label={u.aiHelp} description={u.aiHelpDesc} checked={prefs.aiAllowed} onChange={setAi} />
            {prefs.aiAllowed && status && !status.aiKeySet && <p className="px-3 text-xs text-muted">{t('aiOffTitle')}</p>}
          </div>
          <h3 className="mt-3 text-sm font-extrabold">{u.storedTitle}</h3>
          <p className="mt-1 text-sm text-muted">{u.storedList}</p>
        </Section>

        {/* appearance */}
        <Section icon={<Moon className="size-5" />} tone="tone-sky" title={u.appearance} link={{ to: '/accessibility', label: 'Accessibility' }} delay={0.25}>
          <Toggle icon={<Moon className="size-5" />} label={u.darkMode} description={u.darkModeDesc} checked={prefs.darkMode} onChange={(v) => update({ darkMode: v })} />
          <Toggle icon={<Accessibility className="size-5" />} label={u.textSize} checked={prefs.elderlyMode} onChange={(v) => update({ elderlyMode: v })} />
        </Section>
      </div>
    </>
  )
}

function Section({ icon, tone, title, link, delay, children }: {
  icon: React.ReactNode; tone: string; title: string; link?: { to: string; label: string }; delay: number; children: React.ReactNode
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="h-full p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className={`${tone} grid size-10 place-items-center rounded-2xl`}>{icon}</span>
          <h2 className="flex-1 text-lg font-extrabold">{title}</h2>
          {link && (
            <Link to={link.to} className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-brand hover:bg-brand-soft">
              {link.label} <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
        {children}
      </Card>
    </motion.div>
  )
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3">
      <dt className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">{icon} {label}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  )
}
