import { useState, type FormEvent } from 'react'
import { Check, Copy, Link2, Link2Off, MessageCircle, RefreshCw, Trash2, UserPlus, Users } from 'lucide-react'
import { FAMILY_TEXT } from '../i18n/family'
import { api, ApiError, type CaregiverView } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { CARE_TEXT } from '../i18n/care'
import { Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'


/** Family & caregivers: who the family members are, and each one's private family link. */
export default function Caregiver() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const c = CARE_TEXT[lang]
  const f = FAMILY_TEXT[lang]
  const [copied, setCopied] = useState<number | null>(null)
  const view = useAsync(() => api.caregiverView(lang), [lang])
  const [form, setForm] = useState({ name: '', relation: '', phone: '' })
  const [formError, setFormError] = useState<string | null>(null)
  const [otherRelation, setOtherRelation] = useState(false)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<CaregiverView>) => {
    setBusy(true)
    setFormError(null)
    try {
      view.setData(await action())
      return true
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Something went wrong.')
      return false
    } finally {
      setBusy(false)
    }
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (await run(() => api.addCaregiver(form, lang))) { setForm({ name: '', relation: '', phone: '' }); setOtherRelation(false) }
  }

  const v = view.data

  return (
    <>
      <PageHeader back="/medibridge" icon={<Users className="size-6" />} title={c.familyTitle} subtitle={c.familyIntro} />
      {view.error && <ErrorNote message={view.error} onRetry={view.reload} />}
      {!v && !view.error && <Skeleton className="h-64" />}
      {v && (
        <div className="flex max-w-2xl flex-col gap-6">
            <Card className="p-5">
              <h2 className="mb-3 text-lg font-bold">{c.people}</h2>
              <ul className="mb-4 flex flex-col gap-2">
                {v.caregivers.map((p) => {
                  const url = p.link ? `${window.location.origin}/family/${p.link}` : ''
                  const share = p.link ? f.shareMsg(p.name, url, p.code ?? '') : ''
                  return (
                    <li key={p.id} className="rounded-xl bg-surface-2 px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand">{p.name.charAt(0)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{p.name}</p>
                          <p className="truncate text-sm text-muted">{[p.relation, p.phone].filter(Boolean).join(' · ')}</p>
                        </div>
                        <button aria-label={`${c.remove} ${p.name}`} disabled={busy} onClick={() => run(() => api.removeCaregiver(p.id, lang))}
                          className="grid size-10 place-items-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      {/* the caregiver site: a private link only this person gets, which the older person can turn off */}
                      {p.link ? (
                        <div className="mt-2.5 rounded-xl border border-brand/25 bg-surface p-3">
                          <p className="flex items-center gap-1.5 text-sm font-bold text-brand"><Link2 className="size-4" aria-hidden /> {f.linkTitle}</p>
                          <p className="mt-1 text-sm text-muted">{f.code}: <b className="font-mono text-base tracking-wider text-ink">{p.code}</b></p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <Button variant="secondary" className="text-sm" icon={copied === p.id ? <Check className="size-4" /> : <Copy className="size-4" />}
                              onClick={() => { navigator.clipboard?.writeText(share); setCopied(p.id); setTimeout(() => setCopied(null), 2000) }}>
                              {copied === p.id ? f.copied : f.copy}
                            </Button>
                            <a href={`https://wa.me/${p.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-ok-soft px-3 text-sm font-bold text-ok hover:brightness-95">
                              <MessageCircle className="size-4" aria-hidden /> {f.whatsapp}
                            </a>
                            <Button variant="ghost" className="text-sm" disabled={busy} icon={<RefreshCw className="size-4" />}
                              onClick={() => run(() => api.createFamilyLink(p.id, lang))}>{f.newLink}</Button>
                            <Button variant="ghost" className="text-sm text-danger" disabled={busy} icon={<Link2Off className="size-4" />}
                              onClick={() => run(() => api.removeFamilyLink(p.id, lang))}>{f.turnOff}</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <Button variant="secondary" className="text-sm" disabled={busy} icon={<Link2 className="size-4" />}
                            onClick={() => run(() => api.createFamilyLink(p.id, lang))}>{f.makeLink}</Button>
                          <span className="min-w-0 flex-1 text-xs text-muted">{f.linkHelp(p.name)}</span>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
              <form onSubmit={add} className="flex flex-col gap-2 border-t border-line pt-4">
                {(['name', 'relation', 'phone'] as const).map((k) => (
                  <label key={k} className="flex flex-col gap-1 text-sm font-semibold">
                    {c[k]}
                    {k === 'relation' ? (
                      <select value={otherRelation ? '__other' : form.relation}
                        onChange={(e) => {
                          const v = e.target.value
                          setOtherRelation(v === '__other')
                          setForm({ ...form, relation: v === '__other' ? '' : v })
                        }}
                        className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20">
                        <option value="">{f.choose}</option>
                        {f.relations.map((r) => <option key={r} value={r}>{r}</option>)}
                        <option value="__other">{f.other}</option>
                      </select>
                    ) : (
                      <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} inputMode={k === 'phone' ? 'tel' : undefined}
                        className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
                    )}
                    {k === 'relation' && otherRelation && (
                      <input value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} autoFocus
                        placeholder={f.otherPlaceholder} aria-label={f.other}
                        className="mt-1 min-h-11 rounded-xl border border-line bg-surface px-3 font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
                    )}
                  </label>
                ))}
                {formError && <p className="text-sm text-danger" role="alert">{formError}</p>}
                <Button type="submit" loading={busy} icon={<UserPlus className="size-5" />} disabled={!form.name.trim()}>{c.addPerson}</Button>
              </form>
            </Card>
            <SafetyNote>{c.outboxNote}</SafetyNote>
        </div>
      )}
    </>
  )
}
