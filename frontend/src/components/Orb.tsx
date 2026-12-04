import { ICON_SIZE, ICONS } from '../lib/termIcons'

/**
 * A glossy, 3D-looking round tile holding a picture: a medical drawing from termIcons (`icon`, drawn in white) or,
 * for recipes, a big emoji.
 */
export function Orb({ emoji, icon, hue, size }: { emoji?: string; icon?: string; hue: string; size: 'sm' | 'md' | 'lg' }) {
  const lg = size === 'lg'
  const md = size === 'md'
  return (
    <span className="relative inline-grid shrink-0 place-items-center"
      style={{
        width: lg ? 112 : md ? 64 : 52, height: lg ? 112 : md ? 64 : 52, borderRadius: lg ? 36 : 20,
        background: icon
          ? `radial-gradient(circle at 30% 20%, ${hue}99 0%, ${hue} 55%), linear-gradient(160deg, ${hue}, #0f172a55)`
          : `radial-gradient(circle at 30% 25%, #ffffff 0%, ${hue}55 38%, ${hue} 100%)`,
        boxShadow: `0 ${lg ? 18 : 8}px ${lg ? 36 : 16}px -${lg ? 12 : 8}px ${hue}, inset 0 -${lg ? 8 : 4}px ${lg ? 14 : 8}px ${hue}aa, inset 0 ${lg ? 4 : 2}px 0 #ffffffaa`,
      }}>
      <span className={`absolute left-[18%] top-[10%] h-[22%] w-[45%] rounded-full blur-[2px] ${icon ? 'bg-white/15' : 'bg-white/60'}`} aria-hidden />
      {icon && ICONS[icon] ? (
        <svg viewBox={`0 0 ${ICON_SIZE} ${ICON_SIZE}`} aria-hidden className="relative text-white drop-shadow-[0_3px_3px_rgba(0,0,0,0.28)]"
          style={{ width: lg ? 76 : md ? 44 : 38, height: lg ? 76 : md ? 44 : 38 }} dangerouslySetInnerHTML={{ __html: ICONS[icon] }} />
      ) : (
        <span className="relative drop-shadow-[0_4px_4px_rgba(0,0,0,0.25)]" style={{ fontSize: lg ? 56 : md ? 32 : 26 }} aria-hidden>{emoji}</span>
      )}
    </span>
  )
}
