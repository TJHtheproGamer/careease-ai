import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Accessibility, ArrowRight, Droplet, FileHeart, HeartPulse, Moon, Pencil, Pill, ShieldCheck, Sparkles, UserRound, Users } from 'lucide-react'
import { SignOutButton } from '../components/AppShell'
import { api, ApiError, formatTime } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { useRefreshStatus, useSystemStatus } from '../lib/SystemStatus'
import { UX_TEXT } from '../i18n/ux'
import { Button, Card, EmptyState, PageHeader, Skeleton, Toggle, TrustBadge } from '../components/ui'

/**
 * Health profile & records: one calm overview of what CareEase keeps (all read from Java's text files)
 * and the privacy switches. Editing stays on each feature's own screen; this page links there.
 */
const BLOOD = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const HEALTH_TEXT = {
  en: { edit: 'Edit', blood: 'Blood type', dontKnow: "I don't know", allergyHint: 'For example: penicillin, peanuts', conditionHint: 'For example: diabetes, high blood pressure', shownOnCard: 'This is also shown on your emergency card, so doctors and ambulance staff can see it.' },
  ms: { edit: 'Ubah', blood: 'Jenis darah', dontKnow: 'Saya tidak tahu', allergyHint: 'Contoh: penisilin, kacang', conditionHint: 'Contoh: kencing manis, darah tinggi', shownOnCard: 'Ini juga dipaparkan pada kad kecemasan anda, supaya doktor dan petugas ambulans boleh melihatnya.' },
  zh: { edit: '编辑', blood: '血型', dontKnow: '我不知道', allergyHint: '例如：青霉素、花生', conditionHint: '例如：糖尿病、高血压', shownOnCard: '这也会显示在您的紧急卡上，方便医生和救护人员查看。' },
  ta: { edit: 'திருத்து', blood: 'இரத்த வகை', dontKnow: 'எனக்குத் தெரியாது', allergyHint: 'உதாரணம்: பெனிசிலின், வேர்க்கடலை', conditionHint: 'உதாரணம்: நீரிழிவு, உயர் இரத்த அழுத்தம்', shownOnCard: 'இது உங்கள் அவசர அட்டையிலும் காட்டப்படும், மருத்துவர்களும் ஆம்புலன்ஸ் பணியாளர்களும் பார்க்கலாம்.' },
} as const

const CHANGE_NAME = { en: 'Change name', ms: 'Tukar nama', zh: '改名字', ta: 'பெயரை மாற்று' } as const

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
  const [editing, setEditing] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)

  useEffect(() => { if (profile.data) setName(profile.data.displayName) }, [profile.data])

  const saveName = async (e: FormEvent) => {
    e.preventDefault()
    setNameError(null)
    try {
      await api.rename(name)
      setEditing(false)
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
  const H = HEALTH_TEXT[prefs.language]
  const [healthEdit, setHealthEdit] = useState(false)
  const [healthForm, setHealthForm] = useState({ allergies: '', conditions: '', bloodType: '' })
  const [healthBusy, setHealthBusy] = useState(false)
  const [healthSaved, setHealthSaved] = useState(false)
  const [healthError, setHealthError] = useState<string | null>(null)

  const startHealthEdit = () => {
    if (!stored) return
    setHealthForm({ allergies: stored.allergies, conditions: stored.conditions, bloodType: stored.bloodType })
    setHealthSaved(false)
    setHealthEdit(true)
  }

  const saveHealth = async (e: FormEvent) => {
    e.preventDefault()
    if (!stored) return
    setHealthBusy(true)
    setHealthError(null)
    try {
      // keep everything else on the emergency card as it is; only these three change
      const { symptoms: _s, symptomsAt: _a, ...rest } = stored
      void _s; void _a
      const view = await api.saveEmergencyCard({ ...rest, ...healthForm }, prefs.language, prefs.language)
      card.setData(view)
      setHealthEdit(false)
      setHealthSaved(true)
      setTimeout(() => setHealthSaved(false), 2500)
    } catch (err) {
      setHealthError(err instanceof ApiError ? err.message : String(err))
    } finally {
      setHealthBusy(false)
    }
  }

  return (
    <>
      <PageHeader icon={<UserRound className="size-6" />} title={u.profileTitle} subtitle={u.profileIntro} />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* about you */}
        <Section icon={<UserRound className="size-5" />} tone="tone-teal" title={u.aboutYou} delay={0}>
          {editing ? (
            <form onSubmit={saveName} className="flex flex-col gap-3">
              <label>
                <span className="text-sm font-semibold text-muted">{u.yourName}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-invalid={!!nameError} autoFocus
                  className="mt-1 min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
              </label>
              <div className="flex gap-2">
                <Button type="submit" disabled={!name.trim()}>{u.save}</Button>
                <Button type="button" variant="ghost" onClick={() => { setEditing(false); setNameError(null); setName(profile.data?.displayName ?? '') }}>{t('cancel')}</Button>
              </div>
              {nameError && <p className="text-sm font-semibold text-danger">{nameError}</p>}
            </form>
          ) : (
            <div className="flex items-center gap-4">
              <span className="bg-hero grid size-14 shrink-0 place-items-center rounded-full text-2xl font-extrabold uppercase text-white">
                {(name.trim() || status?.username || '?').charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xl font-extrabold">{name || '—'}</p>
                {status?.username && <p className="truncate text-sm text-muted">@{status.username}</p>}
                {saved && <p className="text-sm font-semibold text-ok">{u.saved}</p>}
              </div>
              <button type="button" onClick={() => setEditing(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-bold hover:border-brand/50 hover:text-brand">
                <Pencil className="size-4" aria-hidden /> {CHANGE_NAME[prefs.language]}
              </button>
            </div>
          )}
          {status?.username && !editing && (
            <div className="mt-4 flex justify-end border-t border-line/70 pt-3">
              <SignOutButton className="text-sm" />
            </div>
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

        {/* allergies + conditions: edited right here, saved to the emergency card */}
        <Section icon={<FileHeart className="size-5" />} tone="tone-coral" title={u.healthNotes} delay={0.1}
          action={stored && !healthEdit ? (
            <button type="button" onClick={startHealthEdit}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-bold hover:border-brand/50 hover:text-brand">
              <Pencil className="size-4" aria-hidden /> {H.edit}
            </button>
          ) : undefined}>
          {!stored ? <Skeleton className="h-20" /> : healthEdit ? (
            <form onSubmit={saveHealth} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-sm font-semibold">
                {u.allergies}
                <input value={healthForm.allergies} maxLength={200} autoFocus placeholder={H.allergyHint}
                  onChange={(e) => setHealthForm({ ...healthForm, allergies: e.target.value })}
                  className="min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                {u.conditions}
                <input value={healthForm.conditions} maxLength={200} placeholder={H.conditionHint}
                  onChange={(e) => setHealthForm({ ...healthForm, conditions: e.target.value })}
                  className="min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                {H.blood}
                <select value={healthForm.bloodType} onChange={(e) => setHealthForm({ ...healthForm, bloodType: e.target.value })}
                  className="min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-normal">
                  {BLOOD.map((b) => <option key={b} value={b}>{b || H.dontKnow}</option>)}
                </select>
              </label>
              <p className="text-sm text-muted">{H.shownOnCard}</p>
              {healthError && <p className="text-sm font-semibold text-danger" role="alert">{healthError}</p>}
              <div className="flex gap-2">
                <Button type="submit" loading={healthBusy}>{u.save}</Button>
                <Button type="button" variant="ghost" onClick={() => { setHealthEdit(false); setHealthError(null) }}>{t('cancel')}</Button>
              </div>
            </form>
          ) : (
            <>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Fact icon={<HeartPulse className="size-4" />} label={u.allergies} value={stored.allergies || u.none} />
                <Fact icon={<HeartPulse className="size-4" />} label={u.conditions} value={stored.conditions || u.none} />
                {stored.bloodType && <Fact icon={<Droplet className="size-4" />} label={H.blood} value={stored.bloodType} />}
              </dl>
              {healthSaved && <p className="mt-3 text-sm font-semibold text-ok">{u.saved}</p>}
            </>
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

function Section({ icon, tone, title, link, action, delay, children }: {
  icon: React.ReactNode; tone: string; title: string; link?: { to: string; label: string }; action?: React.ReactNode; delay: number; children: React.ReactNode
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="h-full p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className={`${tone} grid size-10 place-items-center rounded-2xl`}>{icon}</span>
          <h2 className="flex-1 text-lg font-extrabold">{title}</h2>
          {action}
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
