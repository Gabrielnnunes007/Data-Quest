import { useId, type ReactNode } from 'react'
import { cx } from '@/utils/format'
import { parseLook } from './bossLooks'
import { HorrorBackdrop, HorrorForeground } from './bossHorror'

/**
 * Optional painted portraits. Drop a file in ./boss-images named after the
 * boss's art key and it replaces the drawing; the most specific name wins:
 *   wraith-sql-sql.webp (one boss) > wraith-sql.webp (creature + territory) > wraith.webp (creature).
 * Missing files fall back to the drawing, so the folder can fill up slowly.
 */
const IMAGES = import.meta.glob('./boss-images/*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const IMAGE_BY_NAME = new Map(Object.entries(IMAGES).map(([path, url]) => [path.replace(/^.*\//, '').replace(/\.[a-z]+$/, '').toLowerCase(), url]))

export function bossImage(artKey: string): string | undefined {
  const parts = artKey.toLowerCase().split(':').map((p) => p.replace(/[^a-z0-9]+/g, '-'))
  for (let n = parts.length; n >= 1; n--) {
    const hit = IMAGE_BY_NAME.get(parts.slice(0, n).join('-'))
    if (hit) return hit
  }
  return undefined
}

/** Boss portraits. A painted image when there is one, otherwise a layered SVG with its own palette and aura. */
export function BossArt({
  artKey, className, defeated = false, locked = false, hurt = false,
}: { artKey: string; className?: string; defeated?: boolean; locked?: boolean; hurt?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const id = (n: string) => `${uid}-${n}`
  const scene = portraitFor(artKey)
  const image = bossImage(artKey)

  return (
    <svg
      viewBox="0 0 300 300"
      className={cx(
        'block h-full w-full transition-[filter] duration-700',
        locked && 'grayscale brightness-[0.35]',
        defeated && 'grayscale-[0.7] brightness-75',
        hurt && 'animate-shake brightness-150',
        className,
      )}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={id('bg')} cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor={scene.bg[0]} />
          <stop offset="1" stopColor={scene.bg[1]} />
        </radialGradient>
        <radialGradient id={id('aura')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={scene.aura} stopOpacity="0.9" />
          <stop offset="1" stopColor={scene.aura} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('cloak')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={scene.cloak[0]} />
          <stop offset="1" stopColor={scene.cloak[1]} />
        </linearGradient>
        <filter id={id('glow')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id={id('fade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" stopColor="#05070f" stopOpacity="0" />
          <stop offset="1" stopColor="#05070f" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {image ? (
        <>
          <rect width="300" height="300" fill="#05030a" />
          <image href={image} width="300" height="300" preserveAspectRatio="xMidYMid slice" />
          <rect width="300" height="300" fill={`url(#${id('fade')})`} />
          <HorrorForeground id={id} hurt={hurt} claws={false} />
        </>
      ) : (
        <>
          <rect width="300" height="300" fill={`url(#${id('bg')})`} />
          <HorrorBackdrop id={id} aura={scene.aura} />
          <circle cx="150" cy="140" r="130" fill={`url(#${id('aura')})`} opacity="0.45" className="animate-pulse-glow" />
          {scene.draw(id)}
          <rect width="300" height="300" fill={`url(#${id('fade')})`} />
          <HorrorForeground id={id} hurt={hurt} />
        </>
      )}
    </svg>
  )
}

/** Hand-drawn portraits for the first guardians; procedural looks for the rest. */
function portraitFor(artKey: string): Portrait {
  if (PORTRAITS[artKey]) return PORTRAITS[artKey]
  const look = parseLook(artKey)
  if (!look) return PORTRAITS.oracle
  return {
    bg: look.palette.bg,
    aura: look.palette.aura,
    cloak: look.palette.cloak,
    draw: (id) => look.draw(id, look.palette, look.sigil),
  }
}

interface Portrait {
  bg: [string, string]
  aura: string
  cloak: [string, string]
  draw: (id: (n: string) => string) => ReactNode
}

const PORTRAITS: Record<string, Portrait> = {
  oracle: {
    bg: ['#2a0b2e', '#07040f'],
    aura: '#ff3d6e',
    cloak: ['#3b1240', '#0a0410'],
    draw: (id) => (
      <g>
        {/* Timelines */}
        <g fill="none" stroke="#ff7aa8" strokeOpacity="0.35">
          <ellipse cx="150" cy="150" rx="128" ry="40" transform="rotate(-18 150 150)" />
          <ellipse cx="150" cy="150" rx="118" ry="30" transform="rotate(22 150 150)" strokeDasharray="4 6" />
          <ellipse cx="150" cy="150" rx="136" ry="54" strokeOpacity="0.18" />
        </g>
        {[[40, 110], [262, 120], [70, 220], [240, 210], [150, 40]].map(([x, y], i) => (
          <g key={i} fill="#ffb3c9" opacity="0.7">
            <rect x={x - 9} y={y - 2} width="18" height="2" />
            <rect x={x - 6} y={y + 3} width="12" height="2" />
          </g>
        ))}
        {/* Hooded figure */}
        <path d="M150 52 C112 52 92 92 90 130 C86 170 70 220 52 300 H248 C230 220 214 170 210 130 C208 92 188 52 150 52Z" fill={`url(#${id('cloak')})`} />
        <path d="M150 70 C124 70 112 100 112 128 C112 150 130 168 150 168 C170 168 188 150 188 128 C188 100 176 70 150 70Z" fill="#05020a" />
        <path d="M150 52 C112 52 92 92 90 130 M150 52 C188 52 208 92 210 130" stroke="#ff7aa8" strokeOpacity="0.35" fill="none" />
        <g filter={`url(#${id('glow')})`}>
          <path d="M130 124 l12 4 -12 3Z M170 124 l-12 4 12 3Z" fill="#ff4d6d" />
        </g>
        {/* Orb */}
        <g filter={`url(#${id('glow')})`}>
          <circle cx="150" cy="222" r="26" fill="#ff3d5e" opacity="0.35" />
          <circle cx="150" cy="222" r="17" fill="#ff6b6b" />
          <circle cx="144" cy="216" r="6" fill="#ffd0d0" />
        </g>
        <path d="M112 236 C120 214 136 206 150 206 C164 206 180 214 188 236" stroke="#2a0b2e" strokeWidth="10" fill="none" strokeLinecap="round" />
      </g>
    ),
  },

  merchant: {
    bg: ['#2e2208', '#080604'],
    aura: '#f5c542',
    cloak: ['#4a2f0c', '#120a03'],
    draw: (id) => (
      <g>
        {/* Coins rain */}
        {[[40, 70], [70, 30], [250, 50], [270, 110], [30, 160], [230, 20]].map(([x, y], i) => (
          <g key={i} filter={`url(#${id('glow')})`} opacity="0.85">
            <ellipse cx={x} cy={y} rx="8" ry="8" fill="#f5c542" />
            <ellipse cx={x} cy={y} rx="4" ry="4" fill="none" stroke="#a0700c" />
          </g>
        ))}
        {/* Body */}
        <path d="M150 96 C100 96 70 140 64 190 C60 230 56 260 50 300 H250 C244 260 240 230 236 190 C230 140 200 96 150 96Z" fill={`url(#${id('cloak')})`} />
        <path d="M150 120 V300" stroke="#f5c542" strokeOpacity="0.4" strokeWidth="2" />
        <path d="M98 170 C130 186 170 186 202 170" stroke="#f5c542" strokeOpacity="0.5" strokeWidth="3" fill="none" />
        {/* Hat */}
        <path d="M84 92 C110 80 190 80 216 92 C200 98 100 98 84 92Z" fill="#1a1004" stroke="#f5c542" strokeOpacity="0.5" />
        <path d="M112 90 C112 50 132 30 150 30 C168 30 188 50 188 90Z" fill="#2a1a06" stroke="#f5c542" strokeOpacity="0.4" />
        <rect x="112" y="78" width="76" height="8" fill="#b8860b" />
        {/* Face shadow + eyes */}
        <path d="M118 96 C120 130 136 146 150 146 C164 146 180 130 182 96Z" fill="#080502" />
        <g filter={`url(#${id('glow')})`}>
          <circle cx="136" cy="114" r="4" fill="#ffd76a" />
          <circle cx="164" cy="114" r="4" fill="#ffd76a" />
        </g>
        {/* Scales */}
        <g stroke="#f5c542" strokeWidth="2" fill="none" filter={`url(#${id('glow')})`}>
          <path d="M150 200 V250 M110 210 H190" />
          <path d="M110 210 L96 236 H124Z M190 210 L176 236 H204Z" fill="#f5c54233" />
        </g>
      </g>
    ),
  },

  gatekeeper: {
    bg: ['#0e1a33', '#04060c'],
    aura: '#5b8cff',
    cloak: ['#2a3350', '#0b0f1c'],
    draw: (id) => (
      <g>
        {/* Gate arch */}
        <path d="M30 300 V120 C30 50 270 50 270 120 V300" fill="none" stroke="#3a4a78" strokeWidth="16" />
        <path d="M30 300 V120 C30 50 270 50 270 120 V300" fill="none" stroke="#7c8cff" strokeOpacity="0.35" strokeWidth="2" />
        <g stroke="#7c8cff" strokeOpacity="0.25">
          {[60, 90, 120, 150, 180, 210, 240].map((x) => <path key={x} d={`M${x} 80 V300`} />)}
        </g>
        {/* Runes on the arch */}
        {[[52, 160], [248, 160], [70, 96], [230, 96], [150, 64]].map(([x, y], i) => (
          <text key={i} x={x} y={y} fill="#8fb0ff" fontSize="14" textAnchor="middle" filter={`url(#${id('glow')})`} opacity="0.8">
            {['⋈', '⟗', '⟕', '⟖', '∅'][i]}
          </text>
        ))}
        {/* Stone sentinel */}
        <path d="M100 120 H200 L212 170 L236 190 L226 300 H74 L64 190 L88 170Z" fill={`url(#${id('cloak')})`} stroke="#8fa5ff" strokeOpacity="0.3" />
        <path d="M114 70 H186 L196 124 H104Z" fill="#232c47" stroke="#8fa5ff" strokeOpacity="0.4" />
        <path d="M120 98 H180" stroke="#05070f" strokeWidth="12" />
        <g filter={`url(#${id('glow')})`}>
          <rect x="128" y="94" width="14" height="6" fill="#ff4d5e" />
          <rect x="158" y="94" width="14" height="6" fill="#ff4d5e" />
        </g>
        {/* Broken link sigil on the chest */}
        <g filter={`url(#${id('glow')})`} stroke="#8fb0ff" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M126 196 a14 14 0 0 1 0 -28 h12" />
          <path d="M174 168 a14 14 0 0 1 0 28 h-12" />
        </g>
        <path d="M150 162 l-6 14 h12 l-6 14" stroke="#ff4d5e" strokeWidth="2" fill="none" />
        <g fill="#141b30" stroke="#8fa5ff" strokeOpacity="0.3">
          <rect x="70" y="200" width="22" height="70" rx="6" />
          <rect x="208" y="200" width="22" height="70" rx="6" />
        </g>
      </g>
    ),
  },
}
