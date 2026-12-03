import { useMemo, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { GardenPlant, GardenState, Keepsake, MiloLook } from '../../lib/api'
import { Milo } from './Milo'

// Where things stand in the 1000 x 600 garden picture.
const FLOWER_SLOTS: [number, number][] = [
  [400, 478], [600, 478], [330, 520], [670, 520], [250, 470], [750, 470],
  [470, 560], [530, 560], [180, 520], [820, 520], [300, 575], [700, 575],
]
const TREE_SLOTS: [number, number][] = [[830, 330], [330, 300], [690, 290]]
const MEMORY_SPOTS: [number, number][] = [[440, 520], [560, 520], [380, 560], [620, 560], [215, 560], [785, 560], [140, 470], [860, 470]]
const CLOUD_SPOTS: [number, number][] = [[260, 110], [540, 80], [760, 130], [400, 150], [660, 50]]
const DECOR_SPOTS: Record<string, [number, number]> = {
  LANTERN: [295, 445], BENCH: [235, 420], BIRDHOUSE: [150, 250], WIND_CHIME: [215, 265], SWING: [110, 370], FAIRY_LIGHTS: [0, 0],
}

const PETALS: Record<string, { petal: string; center: string }> = {
  DAISY: { petal: '#ffffff', center: '#ffd45c' },
  TULIP: { petal: '#ff8fa8', center: '#ff6f8e' },
  SUNFLOWER: { petal: '#ffd23f', center: '#8a5a2b' },
  ROSE: { petal: '#ff7aa2', center: '#e24f7f' },
  LAVENDER: { petal: '#b69cf2', center: '#8e6fe0' },
  LOTUS: { petal: '#ffc3d9', center: '#ffe680' },
}

export interface SceneProps {
  garden: GardenState
  miloLook: MiloLook
  night: boolean
  celebrate?: number
  onPlant?: (p: GardenPlant) => void
  onKeepsake?: (k: Keepsake) => void
  miloLabel?: string
  children?: ReactNode
}

/** The living garden. Everything is drawn from Java's garden state; level 1-5 adds scenery, never mood. */
export function GardenScene({ garden, miloLook, night, celebrate = -1, onPlant, onKeepsake, miloLabel, children }: SceneProps) {
  const reduce = !!useReducedMotion()
  const level = garden.level
  const loop = (duration: number, delay = 0) => (reduce ? { duration: 0 } : { duration, delay, repeat: Infinity, ease: 'easeInOut' as const })
  const shown = (key: string) => garden.decorations.some((d) => d.key === key && d.shown)
  const memories = garden.keepsakes.filter((k) => k.type === 'MEMORY').slice(0, MEMORY_SPOTS.length)
  const clouds = garden.keepsakes.filter((k) => k.type === 'CLOUD').slice(0, CLOUD_SPOTS.length)
  const fireflies = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: 80 + ((i * 137) % 840), y: 260 + ((i * 89) % 260), d: 3 + (i % 4) })), [])
  const pollen = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: 40 + ((i * 211) % 920), y: 380 + ((i * 53) % 200), d: 7 + (i % 5) })), [])

  return (
    <div className="relative h-full w-full overflow-hidden">
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img"
        aria-label={`Garden level ${level}: ${garden.plants.length} plants, ${garden.blooms} blooms`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            {night ? <><stop offset="0%" stopColor="#2a2f66" /><stop offset="55%" stopColor="#5b5fa6" /><stop offset="100%" stopColor="#c4a6c9" /></>
              : <><stop offset="0%" stopColor="#bfe3ff" /><stop offset="55%" stopColor="#e9f5ff" /><stop offset="100%" stopColor="#fff3dc" /></>}
          </linearGradient>
          <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night ? '#7a98a0' : '#c9e8bd'} /><stop offset="100%" stopColor={night ? '#66868c' : '#addb9f'} />
          </linearGradient>
          <linearGradient id="hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night ? '#6a9a78' : '#a8dc95'} /><stop offset="100%" stopColor={night ? '#558266' : '#86c77c'} />
          </linearGradient>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night ? '#64946f' : '#9dd68a'} /><stop offset="100%" stopColor={night ? '#4c7a59' : '#78bd6d'} />
          </linearGradient>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbe6" /><stop offset="45%" stopColor="#ffe9a8" /><stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7c2" stopOpacity="0.95" /><stop offset="100%" stopColor="#fff7c2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pond" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night ? '#5b74b8' : '#9fd8f0'} /><stop offset="100%" stopColor={night ? '#3c4f8c' : '#6dbfe0'} />
          </linearGradient>
        </defs>

        {/* sky, sun or moon, stars */}
        <rect width="1000" height="600" fill="url(#sky)" />
        {night ? (
          <>
            {Array.from({ length: 24 }, (_, i) => (
              <motion.circle key={i} cx={(i * 173) % 1000} cy={20 + ((i * 61) % 180)} r={i % 3 === 0 ? 1.8 : 1.1} fill="#fffbe0"
                animate={{ opacity: [0.3, 1, 0.3] }} transition={loop(2 + (i % 3), i * 0.2)} />
            ))}
            <circle cx="840" cy="90" r="34" fill="#fff6d1" />
            <circle cx="854" cy="80" r="30" fill="#3a4486" opacity="0.9" />
          </>
        ) : (
          <g>
            <motion.g animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }} style={{ originX: '840px', originY: '90px' }}>
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x="836" y="-20" width="8" height="70" rx="4" fill="#fff1b8" opacity="0.35" transform={`rotate(${i * 30} 840 90)`} />
              ))}
            </motion.g>
            <circle cx="840" cy="90" r="90" fill="url(#sun)" />
            <circle cx="840" cy="90" r="36" fill="#fff3b0" />
          </g>
        )}

        {/* drifting clouds */}
        {[0, 1, 2].map((i) => (
          <motion.g key={i} initial={{ x: -260 + i * 380 }} animate={reduce ? undefined : { x: [-260 + i * 380, 1100] }}
            transition={{ duration: 80 + i * 25, repeat: Infinity, ease: 'linear', repeatType: 'loop' }} opacity={night ? 0.35 : 0.9}>
            <Cloud x={0} y={60 + i * 45} s={0.8 + (i % 2) * 0.4} />
          </motion.g>
        ))}

        {/* hills */}
        <path d="M0 300 C 150 220, 300 240, 420 280 C 540 230, 700 200, 1000 270 L 1000 600 L 0 600 Z" fill="url(#hill-far)" />
        {level >= 4 && <BackgroundTrees night={night} />}
        <path d="M0 360 C 180 300, 360 330, 520 350 C 680 320, 840 300, 1000 340 L 1000 600 L 0 600 Z" fill="url(#hill-near)" />
        <path d={level === 1 ? 'M180 420 C 350 390, 650 390, 820 420 L 880 600 L 120 600 Z' : 'M0 410 C 250 380, 750 380, 1000 410 L 1000 600 L 0 600 Z'} fill="url(#ground)" />

        {/* path */}
        {level >= 2 && <path d="M470 600 C 470 540, 520 500, 500 450 C 485 410, 520 390, 540 370 L 560 370 C 545 395, 512 415, 528 452 C 548 505, 540 548, 545 600 Z"
          fill={night ? '#a99b84' : '#f1dfbd'} opacity="0.9" />}
        {level >= 3 && [[492, 585], [512, 540], [505, 495], [512, 455]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="16" ry="6" fill={night ? '#8d8a85' : '#d8cdb8'} />
        ))}

        {/* little wooden house */}
        {level >= 4 && <House night={night} />}

        {/* the first tree, always there */}
        <BaseTree night={night} loop={loop} />

        {/* pond */}
        {level >= 3 && (
          <g>
            <ellipse cx="760" cy="430" rx="110" ry="34" fill="url(#pond)" />
            {[0, 1, 2].map((i) => (
              <motion.ellipse key={i} cx="760" cy="430" rx="30" ry="9" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5"
                animate={reduce ? undefined : { rx: [20, 90], ry: [6, 28], opacity: [0.8, 0] }} transition={{ duration: 4, repeat: Infinity, delay: i * 1.3 }} />
            ))}
            <ellipse cx="715" cy="425" rx="16" ry="5" fill="#7cc58a" />
            <ellipse cx="805" cy="438" rx="13" ry="4" fill="#7cc58a" />
          </g>
        )}

        {/* small decorations from level 2 */}
        {level >= 2 && (
          <g>
            <Mushroom x={95} y={445} /><Mushroom x={905} y={455} />
            {[[600, 420], [380, 425], [905, 400]].map(([x, y], i) => <GrassTuft key={i} x={x} y={y} loop={loop} i={i} />)}
          </g>
        )}
        {level >= 3 && <><Bush x={60} y={420} night={night} /><Bush x={950} y={440} night={night} /></>}

        {/* special decorations (gentle-week gifts) */}
        {shown('FAIRY_LIGHTS') && <FairyLights loop={loop} />}
        {shown('SWING') && <Swing loop={loop} />}
        {shown('BIRDHOUSE') && <Birdhouse />}
        {shown('WIND_CHIME') && <WindChime loop={loop} />}
        {shown('BENCH') && <Bench />}
        {shown('LANTERN') && <Lantern loop={loop} />}

        {/* trees that were planted */}
        {garden.plants.filter((p) => p.type === 'TREE').map((p) => {
          const [x, y] = TREE_SLOTS[p.slot] ?? TREE_SLOTS[0]
          return <PlantView key={p.id} p={p} x={x} y={y} loop={loop} celebrate={celebrate === p.id} onClick={onPlant} />
        })}

        {/* memories glowing in the garden */}
        {memories.map((m, i) => {
          const [x, y] = MEMORY_SPOTS[i]
          return <MemoryMark key={m.id} k={m} x={x} y={y} loop={loop} i={i} glow={level >= 5} onClick={onKeepsake} />
        })}

        {/* flowers */}
        {garden.plants.filter((p) => p.type === 'FLOWER').map((p) => {
          const [x, y] = FLOWER_SLOTS[p.slot] ?? FLOWER_SLOTS[0]
          return <PlantView key={p.id} p={p} x={x} y={y} loop={loop} celebrate={celebrate === p.id} onClick={onPlant} />
        })}

        {/* Milo stands on the path */}
        <foreignObject x="430" y="372" width="130" height="130">
          <Milo look={miloLook} size={120} label={miloLabel} />
        </foreignObject>

        {/* kept thoughts float as glowing clouds */}
        {clouds.map((c, i) => {
          const [x, y] = CLOUD_SPOTS[i]
          return (
            <motion.g key={c.id} animate={reduce ? undefined : { y: [0, -8, 0] }} transition={loop(6 + i, i)} style={{ cursor: 'pointer' }}
              onClick={() => onKeepsake?.(c)} role="button" aria-label={c.text} tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') onKeepsake?.(c) }}>
              <circle cx={x + 30} cy={y} r="40" fill="url(#glow)" opacity="0.7" />
              <Cloud x={x} y={y} s={0.45} fill="#f6f0ff" />
            </motion.g>
          )
        })}

        {/* butterflies, fireflies, pollen */}
        {level >= 2 && !night && [0, 1, 2].map((i) => <Butterfly key={i} i={i} reduce={reduce} />)}
        {(level >= 3 || night) && fireflies.slice(0, night ? 14 : level >= 3 ? 8 : 0).map((f, i) => (
          <motion.circle key={i} cx={f.x} cy={f.y} r="3" fill="#fff59d" style={{ filter: 'drop-shadow(0 0 6px #fff59d)' }}
            animate={reduce ? { opacity: 0.8 } : { opacity: [0, night ? 1 : 0.6, 0], x: [0, 18, -10, 0], y: [0, -14, 6, 0] }}
            transition={{ duration: f.d, repeat: Infinity, delay: i * 0.37 }} />
        ))}
        {pollen.map((p, i) => (
          <motion.circle key={i} cx={p.x} cy={p.y} r="2" fill="#fffbe6"
            animate={reduce ? { opacity: 0.4 } : { y: [0, -160], opacity: [0, 0.8, 0] }} transition={{ duration: p.d, repeat: Infinity, delay: i * 0.6, ease: 'linear' }} />
        ))}
        {level >= 4 && !night && <Birds reduce={reduce} />}

        {/* level 5: a softly glowing garden */}
        {level >= 5 && (
          <motion.rect width="1000" height="600" fill="#fff3c4" style={{ mixBlendMode: 'soft-light' }}
            animate={{ opacity: [0.15, 0.35, 0.15] }} transition={loop(6)} pointerEvents="none" />
        )}
        {night && <rect width="1000" height="600" fill="#2a2f66" opacity="0.08" pointerEvents="none" />}
      </svg>
      {children}
    </div>
  )
}

// ---------------------------------------------------------------- pieces of the picture

function Cloud({ x, y, s = 1, fill = '#ffffff' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <ellipse cx="60" cy="20" rx="60" ry="20" />
      <circle cx="40" cy="8" r="24" />
      <circle cx="78" cy="2" r="30" />
      <circle cx="105" cy="14" r="18" />
    </g>
  )
}

type Loop = (d: number, delay?: number) => object

function BaseTree({ night, loop }: { night: boolean; loop: Loop }) {
  return (
    <g>
      <path d="M160 440 C 165 380, 150 330, 165 280 L 185 280 C 195 330, 185 390, 195 440 Z" fill={night ? '#6b5444' : '#a9805e'} />
      <motion.g animate={{ rotate: [-1, 1, -1] }} transition={loop(6)} style={{ originX: '175px', originY: '300px' }}>
        <circle cx="175" cy="230" r="80" fill={night ? '#3f7255' : '#7fc58b'} />
        <circle cx="120" cy="260" r="50" fill={night ? '#3a6a4f' : '#73bb80'} />
        <circle cx="230" cy="255" r="52" fill={night ? '#447a5b' : '#86cc92'} />
        <circle cx="160" cy="190" r="40" fill={night ? '#4b8463' : '#94d69d'} opacity="0.9" />
      </motion.g>
    </g>
  )
}

function BackgroundTrees({ night }: { night: boolean }) {
  return (
    <g opacity="0.85">
      {[[620, 250, 34], [900, 255, 40], [960, 270, 30], [40, 270, 34]].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - 4} y={y} width="8" height="40" fill={night ? '#5c4a3d' : '#9c7a5a'} />
          <circle cx={x} cy={y - 6} r={r} fill={night ? '#456f5a' : '#8fcf98'} />
        </g>
      ))}
    </g>
  )
}

function House({ night }: { night: boolean }) {
  return (
    <g transform="translate(560 262)">
      <rect x="0" y="40" width="110" height="72" rx="6" fill={night ? '#9b7653' : '#d7a77a'} />
      <path d="M-12 46 L 55 -6 L 122 46 Z" fill={night ? '#8c4f4f' : '#e58f84'} />
      <rect x="42" y="70" width="26" height="42" rx="10" fill={night ? '#5d4433' : '#8a5f44'} />
      <rect x="12" y="58" width="20" height="18" rx="4" fill={night ? '#ffe58a' : '#fff6d6'} />
      <rect x="78" y="58" width="20" height="18" rx="4" fill={night ? '#ffe58a' : '#fff6d6'} />
      <rect x="84" y="4" width="12" height="24" fill={night ? '#7d5c45' : '#b98b63'} />
    </g>
  )
}

function Mushroom({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-4" y="-2" width="8" height="12" rx="3" fill="#fff4e0" />
      <path d="M-14 0 C -14 -16, 14 -16, 14 0 Z" fill="#ff8f8f" />
      <circle cx="-5" cy="-7" r="2.5" fill="#fff" /><circle cx="5" cy="-5" r="2" fill="#fff" />
    </g>
  )
}

function GrassTuft({ x, y, loop, i }: { x: number; y: number; loop: Loop; i: number }) {
  return (
    <motion.g animate={{ rotate: [-4, 4, -4] }} transition={loop(3 + i, i * 0.4)} style={{ originX: `${x}px`, originY: `${y}px` }}>
      <path d={`M${x} ${y} q -6 -18 -12 -22 M${x} ${y} q 0 -20 2 -26 M${x} ${y} q 6 -16 12 -20`} stroke="#5fae6a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </motion.g>
  )
}

function Bush({ x, y, night }: { x: number; y: number; night: boolean }) {
  const c = night ? '#3d6b52' : '#79c083'
  return (
    <g>
      <circle cx={x - 18} cy={y} r="22" fill={c} /><circle cx={x + 14} cy={y - 4} r="26" fill={c} /><circle cx={x} cy={y - 18} r="20" fill={c} />
      <circle cx={x - 6} cy={y - 10} r="3" fill="#ff9ab8" /><circle cx={x + 16} cy={y - 14} r="3" fill="#fff" /><circle cx={x + 4} cy={y + 4} r="3" fill="#ffd45c" />
    </g>
  )
}

function Butterfly({ i, reduce }: { i: number; reduce: boolean }) {
  const paths = [
    { x: [250, 420, 330, 250], y: [380, 330, 300, 380] },
    { x: [700, 600, 680, 700], y: [360, 420, 330, 360] },
    { x: [520, 600, 450, 520], y: [300, 260, 270, 300] },
  ][i]
  const colors = ['#ffb3d1', '#b9a6ff', '#ffd98a'][i]
  return (
    <motion.g initial={{ x: paths.x[0], y: paths.y[0] }} animate={reduce ? undefined : paths}
      transition={{ duration: 12 + i * 3, repeat: Infinity, ease: 'easeInOut' }}>
      <motion.g animate={reduce ? undefined : { scaleX: [1, 0.3, 1] }} transition={{ duration: 0.35, repeat: Infinity }}>
        <ellipse cx="-6" cy="-3" rx="7" ry="9" fill={colors} />
        <ellipse cx="6" cy="-3" rx="7" ry="9" fill={colors} />
        <ellipse cx="-5" cy="6" rx="4" ry="5" fill={colors} opacity="0.8" />
        <ellipse cx="5" cy="6" rx="4" ry="5" fill={colors} opacity="0.8" />
      </motion.g>
      <rect x="-1.2" y="-8" width="2.4" height="16" rx="1.2" fill="#5b4a5a" />
    </motion.g>
  )
}

function Birds({ reduce }: { reduce: boolean }) {
  return (
    <motion.g initial={{ x: -100 }} animate={reduce ? undefined : { x: [-100, 1100] }} transition={{ duration: 40, repeat: Infinity, ease: 'linear', delay: 5 }}>
      {[[0, 120], [26, 110], [50, 128]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} q 6 -6 12 0 q 6 -6 12 0`} stroke="#6b7a8f" strokeWidth="2" fill="none" strokeLinecap="round" />
      ))}
    </motion.g>
  )
}

function Lantern({ loop }: { loop: Loop }) {
  const [x, y] = DECOR_SPOTS.LANTERN
  return (
    <g>
      <rect x={x - 2} y={y - 50} width="4" height="56" fill="#7d6a5a" />
      <motion.circle cx={x} cy={y - 56} r="26" fill="url(#glow)" animate={{ opacity: [0.6, 1, 0.6] }} transition={loop(3)} />
      <rect x={x - 9} y={y - 66} width="18" height="22" rx="5" fill="#ffd98a" stroke="#c98d3c" strokeWidth="2" />
    </g>
  )
}

function Bench() {
  const [x, y] = DECOR_SPOTS.BENCH
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-34" y="-20" width="68" height="8" rx="3" fill="#b98b63" />
      <rect x="-34" y="-8" width="68" height="7" rx="3" fill="#a87b55" />
      <rect x="-30" y="-1" width="5" height="16" fill="#8a6447" /><rect x="25" y="-1" width="5" height="16" fill="#8a6447" />
    </g>
  )
}

function Birdhouse() {
  const [x, y] = DECOR_SPOTS.BIRDHOUSE
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-12" y="-8" width="24" height="24" rx="3" fill="#f4c27a" />
      <path d="M-16 -6 L 0 -20 L 16 -6 Z" fill="#e58f84" />
      <circle cx="0" cy="4" r="4.5" fill="#6b4a33" />
    </g>
  )
}

function WindChime({ loop }: { loop: Loop }) {
  const [x, y] = DECOR_SPOTS.WIND_CHIME
  return (
    <motion.g animate={{ rotate: [-6, 6, -6] }} transition={loop(2.5)} style={{ originX: `${x}px`, originY: `${y}px` }}>
      <line x1={x} y1={y} x2={x} y2={y + 10} stroke="#8a7a6a" strokeWidth="1.5" />
      <rect x={x - 12} y={y + 10} width="24" height="4" rx="2" fill="#c9b8e8" />
      {[-8, -2, 4, 10].map((dx, i) => <rect key={i} x={x + dx - 1.5} y={y + 14} width="3" height={14 + (i % 2) * 6} rx="1.5" fill="#d8e6f5" />)}
    </motion.g>
  )
}

function Swing({ loop }: { loop: Loop }) {
  const [x, y] = DECOR_SPOTS.SWING
  return (
    <motion.g animate={{ rotate: [-5, 5, -5] }} transition={loop(4)} style={{ originX: `${x + 10}px`, originY: '250px' }}>
      <line x1={x} y1="250" x2={x} y2={y} stroke="#8a6a50" strokeWidth="2" />
      <line x1={x + 22} y1="250" x2={x + 22} y2={y} stroke="#8a6a50" strokeWidth="2" />
      <rect x={x - 6} y={y} width="34" height="7" rx="3" fill="#c49067" />
    </motion.g>
  )
}

function FairyLights({ loop }: { loop: Loop }) {
  const pts = Array.from({ length: 14 }, (_, i) => {
    const t = i / 13
    return [200 + t * 600, 215 + Math.sin(t * Math.PI) * 60]
  })
  return (
    <g>
      <path d="M200 215 Q 500 335 800 215" stroke="#7d8a72" strokeWidth="1.5" fill="none" />
      {pts.map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r="4" fill={['#ffd98a', '#ffb3d1', '#b9e6ff'][i % 3]}
          animate={{ opacity: [0.5, 1, 0.5] }} transition={loop(1.8, i * 0.15)} />
      ))}
    </g>
  )
}

function MemoryMark({ k, x, y, loop, i, glow, onClick }: { k: Keepsake; x: number; y: number; loop: Loop; i: number; glow: boolean; onClick?: (k: Keepsake) => void }) {
  return (
    <g role="button" tabIndex={0} aria-label={k.text} style={{ cursor: 'pointer' }} onClick={() => onClick?.(k)}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick?.(k) }}>
      <motion.circle cx={x} cy={y - 8} r={glow ? 30 : 22} fill="url(#glow)" animate={{ opacity: [0.4, 0.9, 0.4] }} transition={loop(3, i * 0.5)} />
      {k.shape === 'STONE' && <><ellipse cx={x} cy={y} rx="13" ry="9" fill="#c9d7ef" /><ellipse cx={x - 3} cy={y - 3} rx="5" ry="3" fill="#fff" opacity="0.7" /></>}
      {k.shape === 'LANTERN' && <><rect x={x - 7} y={y - 18} width="14" height="18" rx="4" fill="#ffe08a" stroke="#d9a24a" strokeWidth="1.5" /><line x1={x} y1={y - 24} x2={x} y2={y - 18} stroke="#8a7a6a" strokeWidth="1.5" /></>}
      {k.shape === 'FLOWER' && (
        <g>
          <line x1={x} y1={y} x2={x} y2={y - 14} stroke="#6fb88a" strokeWidth="2.5" />
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 22} rx="4" ry="7" fill="#e6d4ff" transform={`rotate(${a} ${x} ${y - 16})`} />)}
          <circle cx={x} cy={y - 16} r="3.5" fill="#fff59d" />
        </g>
      )}
    </g>
  )
}

/** One plant at its growth stage. Tapping a plant that is not blooming waters it. */
function PlantView({ p, x, y, loop, celebrate, onClick }: { p: GardenPlant; x: number; y: number; loop: Loop; celebrate: boolean; onClick?: (p: GardenPlant) => void }) {
  const tree = p.type === 'TREE'
  const colors = PETALS[p.kind] ?? PETALS.DAISY
  const clickable = !!onClick && p.stage !== 'BLOOM'
  return (
    <g role={clickable ? 'button' : 'img'} tabIndex={clickable ? 0 : -1} aria-label={`${p.name}: ${p.stageName}`}
      style={{ cursor: clickable ? 'pointer' : 'default' }} onClick={() => clickable && onClick?.(p)}
      onKeyDown={(e) => { if (clickable && e.key === 'Enter') onClick?.(p) }}>
      <g transform={tree ? undefined : `translate(${x} ${y}) scale(1.35) translate(${-x} ${-y})`}>
      <rect x={x - 28} y={y - (tree ? 130 : 70)} width="56" height={tree ? 140 : 80} fill="transparent" />
      <motion.g key={p.stage} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 12 }}
        style={{ originX: `${x}px`, originY: `${y}px` }}>
        <motion.g animate={{ rotate: [-2.5, 2.5, -2.5] }} transition={loop(3.5 + (p.slot % 3), p.slot * 0.3)} style={{ originX: `${x}px`, originY: `${y}px` }}>
          {tree ? <TreeShape p={p} x={x} y={y} /> : <FlowerShape p={p} x={x} y={y} petal={colors.petal} center={colors.center} />}
        </motion.g>
      </motion.g>
      {p.stage !== 'BLOOM' && (
        <g aria-hidden>
          {Array.from({ length: p.dropsToBloom }, (_, i) => (
            <circle key={i} cx={x - (p.dropsToBloom - 1) * 5 + i * 10} cy={y + 12} r="3.5" fill={i < p.water ? '#5fb8e6' : '#ffffff'} stroke="#5fb8e6" strokeWidth="1.2" />
          ))}
        </g>
      )}
      <AnimatePresence>
        {celebrate && Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return (
            <motion.circle key={i} cx={x} cy={y - 40} r="4" fill={i % 2 ? '#ffd76a' : colors.petal}
              initial={{ opacity: 1, x: 0, y: 0 }} animate={{ opacity: 0, x: Math.cos(a) * 60, y: Math.sin(a) * 60 - 20 }}
              transition={{ duration: 1.4, ease: 'easeOut' }} />
          )
        })}
      </AnimatePresence>
      </g>
    </g>
  )
}

function FlowerShape({ p, x, y, petal, center }: { p: GardenPlant; x: number; y: number; petal: string; center: string }) {
  if (p.stage === 'SEED') {
    return <g><ellipse cx={x} cy={y} rx="14" ry="5" fill="#9a7552" /><ellipse cx={x} cy={y - 3} rx="4" ry="3" fill="#6b4a33" /></g>
  }
  const h = p.stage === 'SPROUT' ? 16 : p.stage === 'GROWING' ? 34 : p.kind === 'SUNFLOWER' ? 62 : 46
  const top = y - h
  const leaves = (
    <g fill="#6fbf7a">
      <ellipse cx={x - 8} cy={y - h * 0.45} rx="8" ry="3.5" transform={`rotate(-30 ${x - 8} ${y - h * 0.45})`} />
      <ellipse cx={x + 8} cy={y - h * 0.6} rx="8" ry="3.5" transform={`rotate(30 ${x + 8} ${y - h * 0.6})`} />
    </g>
  )
  if (p.kind === 'LOTUS' && p.stage === 'BLOOM') {
    return (
      <g>
        <ellipse cx={x} cy={y} rx="26" ry="8" fill="#7cc58a" />
        {[-40, -20, 0, 20, 40].map((a) => <ellipse key={a} cx={x} cy={y - 14} rx="6" ry="14" fill={petal} transform={`rotate(${a} ${x} ${y - 4})`} />)}
        <circle cx={x} cy={y - 8} r="5" fill={center} />
      </g>
    )
  }
  return (
    <g>
      <path d={`M${x} ${y} C ${x - 2} ${y - h / 2}, ${x + 2} ${y - h / 2}, ${x} ${top}`} stroke="#5fae6a" strokeWidth="3" fill="none" strokeLinecap="round" />
      {leaves}
      {p.stage === 'GROWING' && <ellipse cx={x} cy={top - 4} rx="6" ry="9" fill={petal} stroke={center} strokeWidth="1.5" />}
      {p.stage === 'BLOOM' && <Bloom kind={p.kind} x={x} y={top} petal={petal} center={center} />}
    </g>
  )
}

function Bloom({ kind, x, y, petal, center }: { kind: string; x: number; y: number; petal: string; center: string }) {
  if (kind === 'TULIP') {
    return <g><path d={`M${x - 11} ${y - 2} C ${x - 12} ${y - 20}, ${x - 4} ${y - 22}, ${x} ${y - 14} C ${x + 4} ${y - 22}, ${x + 12} ${y - 20}, ${x + 11} ${y - 2} C ${x + 6} ${y + 6}, ${x - 6} ${y + 6}, ${x - 11} ${y - 2} Z`} fill={petal} /><path d={`M${x} ${y - 14} L ${x} ${y + 2}`} stroke={center} strokeWidth="1.5" /></g>
  }
  if (kind === 'LAVENDER') {
    return <g>{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={x + (i % 2 ? 3 : -3)} cy={y - i * 6} rx="4.5" ry="4" fill={i % 2 ? petal : center} />)}</g>
  }
  if (kind === 'ROSE') {
    return <g><circle cx={x} cy={y - 6} r="12" fill={petal} /><circle cx={x} cy={y - 7} r="8" fill={center} /><path d={`M${x - 4} ${y - 8} q 4 -5 8 0`} stroke={petal} strokeWidth="2" fill="none" /></g>
  }
  const n = kind === 'SUNFLOWER' ? 14 : 10
  const r = kind === 'SUNFLOWER' ? 16 : 12
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={x} cy={y - r} rx={kind === 'SUNFLOWER' ? 4.5 : 4} ry={r * 0.7} fill={petal} stroke="#f1e4d0" strokeWidth="0.6"
          transform={`rotate(${(360 / n) * i} ${x} ${y - 4})`} />
      ))}
      <circle cx={x} cy={y - 4} r={kind === 'SUNFLOWER' ? 9 : 6} fill={center} />
    </g>
  )
}

function TreeShape({ p, x, y }: { p: GardenPlant; x: number; y: number }) {
  if (p.stage === 'SEED') {
    return <g><ellipse cx={x} cy={y} rx="18" ry="6" fill="#9a7552" /><ellipse cx={x} cy={y - 4} rx="5" ry="4" fill="#6b4a33" /></g>
  }
  if (p.stage === 'SPROUT') {
    return <g><rect x={x - 2} y={y - 30} width="4" height="30" fill="#8a6447" /><circle cx={x} cy={y - 34} r="12" fill="#86cc92" /></g>
  }
  const big = p.stage === 'BLOOM'
  const canopy = p.kind === 'BLOSSOM_TREE' && big ? '#ffc2d6' : '#7fc58b'
  return (
    <g>
      <rect x={x - 6} y={y - (big ? 70 : 50)} width="12" height={big ? 70 : 50} rx="4" fill="#a9805e" />
      <circle cx={x} cy={y - (big ? 95 : 65)} r={big ? 44 : 28} fill={canopy} />
      <circle cx={x - (big ? 30 : 18)} cy={y - (big ? 78 : 55)} r={big ? 26 : 16} fill={canopy} />
      <circle cx={x + (big ? 30 : 18)} cy={y - (big ? 80 : 56)} r={big ? 28 : 16} fill={canopy} />
      {big && p.kind === 'BLOSSOM_TREE' && [[-20, -100], [10, -112], [24, -88], [-8, -80], [-30, -76]].map(([dx, dy], i) => (
        <circle key={i} cx={x + dx} cy={y + dy} r="4" fill="#fff0f5" />
      ))}
      {big && p.kind === 'FRUIT_TREE' && [[-18, -96], [14, -108], [26, -84], [-6, -78], [-30, -74]].map(([dx, dy], i) => (
        <circle key={i} cx={x + dx} cy={y + dy} r="5.5" fill="#ffa94d" />
      ))}
    </g>
  )
}
