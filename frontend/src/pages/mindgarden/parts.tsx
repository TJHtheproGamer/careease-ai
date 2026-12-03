import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { HeartHandshake, Phone } from 'lucide-react'
import { Milo } from '../../components/garden/Milo'
import { SpeakButton } from '../../components/ui'
import { useGarden } from './gardenContext'

/** Seeds, water drops and flower tokens, as soft pills. */
export function ResourceBar({ className }: { className?: string }) {
  const { garden, gt } = useGarden()
  const items = [
    { icon: '🌱', value: garden.seeds, label: gt.seeds },
    { icon: '💧', value: garden.drops, label: gt.drops },
    { icon: '🌸', value: garden.tokens, label: gt.tokens },
  ]
  return (
    <div className={clsx('flex flex-wrap gap-2', className)}>
      {items.map((it) => (
        <motion.span key={it.label} layout className="mg-pill" title={it.label} aria-label={`${it.label}: ${it.value}`}>
          <span aria-hidden className="text-lg leading-none">{it.icon}</span>
          <motion.span key={it.value} initial={{ scale: 1.5, color: '#2f855a' }} animate={{ scale: 1, color: '#3b3355' }} className="font-extrabold tabular-nums">{it.value}</motion.span>
        </motion.span>
      ))}
    </div>
  )
}

/** Milo with a speech bubble. Java writes the words; AI lines are labelled. */
export function MiloBubble({ size = 96, className, compact }: { size?: number; className?: string; compact?: boolean }) {
  const { milo, gt, lang } = useGarden()
  return (
    <div className={clsx('flex items-end gap-3', className)}>
      <Milo look={milo.look} size={size} label={gt.milo} />
      <AnimatePresence mode="popLayout">
        <motion.div key={milo.line} initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
          className={clsx('mg-bubble relative mb-6 max-w-md', compact ? 'text-base' : 'text-lg')} role="status" aria-live="polite">
          {milo.ai && <span className="mb-1 inline-block rounded-full bg-[#efe6fb] px-2 py-0.5 text-xs font-bold text-[#5b3f99]">{gt.aiMilo}</span>}
          <p className="font-semibold leading-snug">{milo.line}</p>
          <SpeakButton text={milo.line} className="mt-1 !min-h-8 !px-2 !py-1 text-xs" label={undefined} />
          <span className="mg-bubble-tail" aria-hidden />
        </motion.div>
      </AnimatePresence>
      <span className="sr-only">{lang}</span>
    </div>
  )
}

/** Gentle support contacts, shown on heavy days or when a thought mentions self-harm. */
export function SupportCard() {
  const { gt } = useGarden()
  return (
    <div className="mg-card flex gap-3 border-2 border-[#e6d4ff] bg-[#faf6ff] p-4" role="note">
      <HeartHandshake className="mt-0.5 size-6 shrink-0 text-[#7c5cc4]" aria-hidden />
      <div>
        <p className="font-extrabold text-[#5b3f99]">{gt.supportTitle}</p>
        <p className="mt-1 leading-relaxed">{gt.supportText}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a href="tel:0376272929" className="mg-btn-soft"><Phone className="size-4" aria-hidden /> 03-7627 2929</a>
          <a href="tel:15555" className="mg-btn-soft"><Phone className="size-4" aria-hidden /> 15555</a>
          <a href="tel:999" className="mg-btn-soft !bg-[#ffe3e3] !text-[#a12a2a]"><Phone className="size-4" aria-hidden /> 999</a>
        </div>
      </div>
    </div>
  )
}

/** A rounded game panel. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={clsx('mg-card p-5', className)}>{children}</section>
}
