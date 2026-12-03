import { motion, useReducedMotion } from 'framer-motion'
import type { MiloLook } from '../../lib/api'

/**
 * Milo: a small, round, softly glowing forest creature with leaf ears. The look (HAPPY, SAD, CALM, EXCITED,
 * SLEEPING) is chosen by Java; this component only animates it.
 */
export function Milo({ look, size = 120, className, label }: { look: MiloLook; size?: number; className?: string; label?: string }) {
  const reduce = useReducedMotion()
  const loop = (d: number) => (reduce ? { duration: 0 } : { duration: d, repeat: Infinity, ease: 'easeInOut' as const })

  const body = {
    HAPPY: { y: [0, -10, 0], scaleY: [1, 1.02, 1] },
    EXCITED: { y: [0, -22, 0, -14, 0], rotate: [0, -6, 6, -3, 0] },
    CALM: { scale: [1, 1.04, 1] },
    SAD: { y: [6, 7, 6], rotate: [-2, 2, -2] },
    SLEEPING: { y: [10, 10, 10], scaleY: [0.94, 0.97, 0.94] },
  }[look]
  const speed = { HAPPY: 1.4, EXCITED: 1.1, CALM: 4.5, SAD: 5, SLEEPING: 3.5 }[look]
  const eyesClosed = look === 'CALM' || look === 'SLEEPING'

  return (
    <div className={className} style={{ width: size, height: size }} role="img" aria-label={label ?? `Milo (${look.toLowerCase()})`}>
      <svg viewBox="0 0 120 120" width={size} height={size} overflow="visible" aria-hidden>
        <defs>
          <radialGradient id="milo-body" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#f3fff8" />
            <stop offset="55%" stopColor="#c8efdc" />
            <stop offset="100%" stopColor="#a9d8e8" />
          </radialGradient>
          <radialGradient id="milo-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff9d6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fff9d6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="milo-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bfe8a8" />
            <stop offset="100%" stopColor="#7cc59a" />
          </linearGradient>
        </defs>

        {/* soft glow */}
        <motion.circle cx="60" cy="68" r="56" fill="url(#milo-glow)" animate={{ opacity: [0.55, 0.9, 0.55] }} transition={loop(3)} />
        {/* shadow */}
        <motion.ellipse cx="60" cy="112" rx="30" ry="5" fill="#2f4f3a" opacity="0.15" animate={{ rx: look === 'HAPPY' || look === 'EXCITED' ? [30, 22, 30] : 30 }} transition={loop(speed)} />

        <motion.g animate={body} transition={loop(speed)} style={{ originX: '60px', originY: '108px' }}>
          {/* leaf ears */}
          <motion.path d="M38 40 C 22 22, 26 8, 34 6 C 40 16, 44 28, 46 38 Z" fill="url(#milo-leaf)"
            animate={{ rotate: look === 'SAD' ? -18 : [-4, 4, -4] }} transition={loop(3)} style={{ originX: '44px', originY: '40px' }} />
          <motion.path d="M82 40 C 98 22, 94 8, 86 6 C 80 16, 76 28, 74 38 Z" fill="url(#milo-leaf)"
            animate={{ rotate: look === 'SAD' ? 18 : [4, -4, 4] }} transition={loop(3)} style={{ originX: '76px', originY: '40px' }} />
          {/* body */}
          <ellipse cx="60" cy="72" rx="38" ry="36" fill="url(#milo-body)" />
          <ellipse cx="60" cy="86" rx="22" ry="16" fill="#ffffff" opacity="0.45" />
          {/* sprout on the head */}
          <path d="M60 37 C 60 30, 62 27, 64 25" stroke="#6fb88a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="67" cy="24" rx="6" ry="3.5" fill="#9fdc9a" transform="rotate(-25 67 24)" />

          {/* eyes */}
          {eyesClosed ? (
            <g stroke="#2d3a4a" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M40 66 Q 46 71 52 66" />
              <path d="M68 66 Q 74 71 80 66" />
            </g>
          ) : (
            <motion.g animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.92, 0.95, 0.98, 1] }}
              style={{ originY: '64px' }}>
              <ellipse cx="46" cy={look === 'SAD' ? 66 : 63} rx="8" ry="9.5" fill="#2d3a4a" />
              <ellipse cx="74" cy={look === 'SAD' ? 66 : 63} rx="8" ry="9.5" fill="#2d3a4a" />
              <circle cx="49" cy={look === 'SAD' ? 62 : 59} r="3" fill="#fff" />
              <circle cx="77" cy={look === 'SAD' ? 62 : 59} r="3" fill="#fff" />
              <circle cx="44" cy={look === 'SAD' ? 69 : 66} r="1.4" fill="#fff" opacity="0.8" />
              <circle cx="72" cy={look === 'SAD' ? 69 : 66} r="1.4" fill="#fff" opacity="0.8" />
            </motion.g>
          )}
          {look === 'SAD' && (
            <g stroke="#2d3a4a" strokeWidth="2" strokeLinecap="round" opacity="0.6">
              <path d="M38 52 L 50 55" />
              <path d="M82 52 L 70 55" />
            </g>
          )}
          {/* cheeks */}
          <ellipse cx="36" cy="77" rx="6" ry="3.5" fill="#ffb3c7" opacity="0.75" />
          <ellipse cx="84" cy="77" rx="6" ry="3.5" fill="#ffb3c7" opacity="0.75" />
          {/* mouth */}
          {look === 'SAD' ? <path d="M54 82 Q 60 79 66 82" stroke="#2d3a4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            : look === 'SLEEPING' ? <ellipse cx="60" cy="81" rx="3" ry="2" fill="#2d3a4a" opacity="0.7" />
            : look === 'EXCITED' ? <path d="M51 77 Q 60 90 69 77 Z" fill="#2d3a4a" />
            : <path d="M53 78 Q 60 85 67 78" stroke="#2d3a4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />}

          {/* paws: one waves when happy, both up when excited, hugging a heart when sad */}
          <motion.ellipse cx="26" cy="82" rx="7" ry="9" fill="#bfe9d6"
            animate={look === 'EXCITED' ? { rotate: [-40, -60, -40], y: -16 } : { rotate: 0, y: 0 }} transition={loop(0.6)} style={{ originX: '30px', originY: '86px' }} />
          <motion.ellipse cx="94" cy="82" rx="7" ry="9" fill="#bfe9d6"
            animate={look === 'HAPPY' ? { rotate: [10, -35, 10], y: -10 } : look === 'EXCITED' ? { rotate: [40, 60, 40], y: -16 } : { rotate: 0, y: 0 }}
            transition={loop(0.8)} style={{ originX: '90px', originY: '86px' }} />
          {look === 'SAD' && (
            <motion.path d="M60 100 C 52 93, 50 88, 55 86 C 58 85, 60 88, 60 88 C 60 88, 62 85, 65 86 C 70 88, 68 93, 60 100 Z" fill="#ff9fb6"
              animate={{ scale: [1, 1.12, 1] }} transition={loop(2)} style={{ originX: '60px', originY: '92px' }} />
          )}
        </motion.g>

        {/* sleeping Zs */}
        {look === 'SLEEPING' && [0, 1, 2].map((i) => (
          <motion.text key={i} x="88" y="40" fontSize={10 + i * 3} fontWeight="700" fill="#7c8fb8"
            initial={{ opacity: 0 }} animate={reduce ? { opacity: 0.7 } : { opacity: [0, 1, 0], x: [88, 96 + i * 4], y: [40, 14 - i * 6] }}
            transition={reduce ? undefined : { duration: 3, repeat: Infinity, delay: i, ease: 'easeOut' }}>z</motion.text>
        ))}
        {/* celebration sparkles */}
        {look === 'EXCITED' && [[18, 30], [102, 26], [10, 70], [110, 64], [60, 6]].map(([x, y], i) => (
          <motion.path key={i} d={`M${x} ${y - 6} L ${x + 2} ${y - 2} L ${x + 6} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 6} L ${x - 2} ${y + 2} L ${x - 6} ${y} L ${x - 2} ${y - 2} Z`}
            fill={i % 2 ? '#ffd76a' : '#ffb3d1'} animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0] }}
            transition={reduce ? { duration: 0 } : { duration: 1.2, repeat: Infinity, delay: i * 0.2 }} style={{ originX: `${x}px`, originY: `${y}px` }} />
        ))}
      </svg>
    </div>
  )
}
