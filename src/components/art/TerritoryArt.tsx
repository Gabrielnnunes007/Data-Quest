import { useId, type ReactNode } from 'react'
import { cx } from '@/utils/format'

/**
 * Hand-built SVG scenes for each territory of the DATA REALM. Vector art keeps
 * the bundle small, scales to any screen and can be recolored when locked.
 */
export type TerritoryKey =
  | 'sql-kingdom' | 'python-forest' | 'powerbi-city' | 'project-realm'
  | 'english-world' | 'career-realm' | 'first-data-job'

interface Palette { skyTop: string; skyBottom: string; far: string; near: string; glow: string; accent: string }

const PALETTES: Record<TerritoryKey, Palette> = {
  'sql-kingdom': { skyTop: '#0b1240', skyBottom: '#3a2a7a', far: '#241a55', near: '#120d2e', glow: '#7c8cff', accent: '#f5c542' },
  'python-forest': { skyTop: '#04201f', skyBottom: '#0f5146', far: '#0b3b33', near: '#05211c', glow: '#3fd68f', accent: '#7cf5ff' },
  'powerbi-city': { skyTop: '#140f2c', skyBottom: '#4a3a12', far: '#2a2240', near: '#120f22', glow: '#f5c542', accent: '#38bdf8' },
  'project-realm': { skyTop: '#160c26', skyBottom: '#4a2346', far: '#2d1838', near: '#150b1d', glow: '#c58bff', accent: '#ff8a4c' },
  'english-world': { skyTop: '#0a1430', skyBottom: '#4a1f55', far: '#24204e', near: '#100f28', glow: '#ff6fb5', accent: '#8b98ff' },
  'career-realm': { skyTop: '#1a0f14', skyBottom: '#5a2a1c', far: '#33201f', near: '#180e0e', glow: '#ff8a4c', accent: '#f5c542' },
  'first-data-job': { skyTop: '#140c02', skyBottom: '#5c3d0a', far: '#2c1f0a', near: '#120c04', glow: '#ffd76a', accent: '#fff3c4' },
}

export function TerritoryArt({
  territory, locked = false, className, animated = true,
}: { territory: TerritoryKey; locked?: boolean; className?: string; animated?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const p = PALETTES[territory]
  const id = (name: string) => `${uid}-${name}`

  return (
    <svg
      viewBox="0 0 320 200"
      className={cx('block h-full w-full transition-[filter] duration-700', locked && 'grayscale-[0.85] brightness-[0.55]', className)}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id={id('halo')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('fade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#05070f" stopOpacity="0" />
          <stop offset="1" stopColor="#05070f" stopOpacity="0.85" />
        </linearGradient>
        <filter id={id('blur')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width="320" height="200" fill={`url(#${id('sky')})`} />
      <Stars seed={territory.length} />
      <ellipse cx="160" cy="110" rx="150" ry="70" fill={`url(#${id('halo')})`} opacity="0.35" />

      {SCENES[territory]({ p, id, animated })}

      <rect width="320" height="200" fill={`url(#${id('fade')})`} />
    </svg>
  )
}

function Stars({ seed }: { seed: number }) {
  const stars = Array.from({ length: 22 }, (_, i) => {
    const x = (i * 73 + seed * 31) % 320
    const y = (i * 37 + seed * 17) % 90
    return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 1.1 : 0.6} fill="#fff" opacity={0.25 + ((i * 13) % 50) / 100} />
  })
  return <g>{stars}</g>
}

type SceneProps = { p: Palette; id: (name: string) => string; animated: boolean }

function Mountains({ p }: { p: Palette }) {
  return (
    <>
      <path d="M0 130 L40 92 L72 118 L110 70 L150 112 L190 80 L232 116 L270 76 L320 110 V200 H0Z" fill={p.far} />
      <path d="M0 160 L50 128 L90 150 L140 122 L196 154 L250 126 L320 152 V200 H0Z" fill={p.near} />
    </>
  )
}

function Glow({ cx, cy, r, color, id, animated }: { cx: number; cy: number; r: number; color: string; id: SceneProps['id']; animated: boolean }) {
  return (
    <circle cx={cx} cy={cy} r={r} fill={color} filter={`url(#${id('blur')})`} opacity="0.8"
      className={animated ? 'animate-pulse-glow' : undefined} />
  )
}

const SCENES: Record<TerritoryKey, (props: SceneProps) => ReactNode> = {
  'sql-kingdom': ({ p, id, animated }) => (
    <g>
      <circle cx="262" cy="40" r="16" fill="#e8e6ff" opacity="0.9" />
      <circle cx="268" cy="36" r="14" fill={p.skyTop} opacity="0.85" />
      <Mountains p={p} />
      {/* Castle */}
      <g fill="#0d0a26" stroke={p.glow} strokeOpacity="0.35" strokeWidth="0.8">
        <rect x="104" y="104" width="112" height="60" />
        <rect x="92" y="84" width="22" height="80" />
        <rect x="206" y="84" width="22" height="80" />
        <rect x="140" y="64" width="40" height="100" />
        <rect x="124" y="92" width="16" height="72" />
        <rect x="180" y="92" width="16" height="72" />
        <path d="M88 84 L103 62 L118 84Z M202 84 L217 62 L232 84Z M136 64 L160 30 L184 64Z M121 92 L132 76 L143 92Z M177 92 L188 76 L199 92Z" />
        <path d="M150 164 V140 a10 10 0 0 1 20 0 V164Z" fill="#05040f" />
      </g>
      {/* Windows */}
      <g fill={p.accent}>
        {[[100, 100], [100, 118], [212, 100], [212, 118], [156, 84], [164, 84], [156, 104], [164, 104], [129, 108], [185, 108]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="5" height="8" rx="2.5" opacity="0.9" />
        ))}
      </g>
      {/* Database sigil above the keep */}
      <g transform="translate(160 18)">
        <Glow cx={0} cy={0} r={10} color={p.glow} id={id} animated={animated} />
        <ellipse cx="0" cy="-5" rx="8" ry="3" fill="none" stroke="#dfe3ff" strokeWidth="1.4" />
        <path d="M-8 -5 V5 a8 3 0 0 0 16 0 V-5 M-8 0 a8 3 0 0 0 16 0" fill="none" stroke="#dfe3ff" strokeWidth="1.4" />
      </g>
      <path d="M160 30 V46" stroke={p.glow} strokeWidth="1" opacity="0.6" />
      {/* Bridge */}
      <path d="M40 176 Q160 150 280 176" stroke={p.accent} strokeOpacity="0.35" strokeWidth="2" fill="none" />
    </g>
  ),

  'python-forest': ({ p, id, animated }) => (
    <g>
      <Mountains p={p} />
      {/* River of data */}
      <path d="M0 182 C60 168 90 190 150 176 S250 160 320 176" stroke={p.accent} strokeWidth="3" fill="none" opacity="0.8" />
      <path d="M0 188 C70 176 110 194 170 182 S260 170 320 184" stroke={p.accent} strokeWidth="1" fill="none" opacity="0.5" strokeDasharray="4 6" />
      {/* Lab dome */}
      <g transform="translate(160 120)">
        <Glow cx={0} cy={-8} r={18} color={p.glow} id={id} animated={animated} />
        <path d="M-26 20 V0 a26 26 0 0 1 52 0 V20Z" fill="#06231d" stroke={p.glow} strokeOpacity="0.6" />
        <path d="M-26 0 H26 M0 -26 V20 M-18 -18 L18 18" stroke={p.glow} strokeOpacity="0.25" />
        <circle cx="0" cy="-6" r="5" fill={p.accent} opacity="0.9" />
      </g>
      {/* Pines */}
      {[[20, 150, 1.1], [52, 160, 0.9], [84, 150, 1.25], [236, 152, 1.2], [270, 160, 0.95], [300, 148, 1.15], [116, 166, 0.8], [206, 166, 0.85]].map(([x, y, s]) => (
        <g key={`${x}`} transform={`translate(${x} ${y}) scale(${s})`} fill="#03150f">
          <path d="M0 -60 L16 -24 H8 L22 0 H-22 L-8 -24 H-16Z" stroke={p.glow} strokeOpacity="0.25" strokeWidth="0.8" />
          <rect x="-2.5" y="0" width="5" height="10" />
        </g>
      ))}
      {[[70, 80], [250, 70], [190, 60], [120, 70]].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="1.6" fill={p.glow} className={animated ? 'animate-pulse-glow' : undefined} />
      ))}
    </g>
  ),

  'powerbi-city': ({ p, id, animated }) => (
    <g>
      <path d="M0 140 L320 140 V200 H0Z" fill={p.near} />
      {/* Grid floor */}
      <g stroke={p.accent} strokeOpacity="0.18">
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40} 200 L160 140`} />)}
        {[150, 162, 178, 198].map((y) => <path key={y} d={`M0 ${y} H320`} />)}
      </g>
      {/* Skyline */}
      <g fill="#120f26" stroke={p.glow} strokeOpacity="0.35" strokeWidth="0.8">
        <rect x="30" y="80" width="28" height="60" />
        <rect x="62" y="60" width="22" height="80" />
        <rect x="88" y="96" width="26" height="44" />
        <path d="M140 140 V40 L160 18 L180 40 V140Z" />
        <rect x="190" y="70" width="24" height="70" />
        <rect x="218" y="50" width="20" height="90" />
        <rect x="244" y="88" width="34" height="52" />
        <rect x="282" y="66" width="22" height="74" />
      </g>
      <g fill={p.glow} opacity="0.85">
        {[[36, 90], [44, 104], [68, 72], [74, 96], [150, 60], [164, 80], [150, 100], [196, 84], [224, 66], [228, 100], [252, 100], [288, 80]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="4" height="3" />
        ))}
      </g>
      {/* Hologram chart */}
      <g transform="translate(108 30)" opacity="0.9">
        <Glow cx={52} cy={20} r={22} color={p.accent} id={id} animated={animated} />
        <rect x="0" y="0" width="104" height="44" rx="4" fill={p.accent} fillOpacity="0.08" stroke={p.accent} strokeOpacity="0.6" />
        {[10, 26, 42, 58, 74, 90].map((x, i) => (
          <rect key={x} x={x} y={36 - [10, 18, 14, 26, 22, 30][i]} width="8" height={[10, 18, 14, 26, 22, 30][i]} fill={i % 2 ? p.glow : p.accent} opacity="0.85" />
        ))}
        <path d="M8 30 L30 22 L50 26 L70 12 L96 8" stroke="#fff" strokeOpacity="0.8" fill="none" />
      </g>
    </g>
  ),

  'project-realm': ({ p, id, animated }) => (
    <g>
      <Mountains p={p} />
      {/* Workshop */}
      <g fill="#140a1c" stroke={p.glow} strokeOpacity="0.4" strokeWidth="0.8">
        <path d="M90 166 V110 L160 74 L230 110 V166Z" />
        <rect x="140" y="126" width="40" height="40" fill="#0a0510" />
        <path d="M206 96 V60 h14 V104" />
      </g>
      <g transform="translate(160 146)">
        <Glow cx={0} cy={0} r={16} color={p.accent} id={id} animated={animated} />
        <path d="M-14 6 H14 L10 -2 H-10Z M-6 6 V14 H6 V6" fill="#2a1430" stroke={p.accent} strokeWidth="1" />
      </g>
      {/* Smoke + sparks */}
      <path d="M213 58 C220 44 206 36 216 22" stroke="#fff" strokeOpacity="0.15" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[[150, 128], [168, 124], [176, 134], [146, 138]].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="1.4" fill={p.accent} className={animated ? 'animate-pulse-glow' : undefined} />
      ))}
      {/* Scaffolding */}
      <g stroke={p.glow} strokeOpacity="0.5" strokeWidth="1.2" fill="none">
        <path d="M244 166 V100 M276 166 V100 M244 100 H276 M244 122 H276 M244 144 H276 M244 100 L276 122 M244 122 L276 144" />
        <path d="M40 166 L66 120 L92 166" />
      </g>
    </g>
  ),

  'english-world': ({ p, id, animated }) => (
    <g>
      <Mountains p={p} />
      <g transform="translate(160 92)">
        <Glow cx={0} cy={0} r={34} color={p.glow} id={id} animated={animated} />
        <circle r="38" fill="#120f2e" stroke={p.accent} strokeOpacity="0.8" />
        <ellipse rx="38" ry="14" fill="none" stroke={p.accent} strokeOpacity="0.45" />
        <ellipse rx="16" ry="38" fill="none" stroke={p.accent} strokeOpacity="0.45" />
        <path d="M-38 0 H38 M0 -38 V38" stroke={p.accent} strokeOpacity="0.3" />
      </g>
      {/* Routes */}
      <g fill="none" stroke={p.glow} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.85">
        <path d="M30 150 Q90 60 160 92" />
        <path d="M290 146 Q240 50 160 92" />
        <path d="M80 182 Q160 140 250 184" />
      </g>
      {[[30, 150], [290, 146], [80, 182], [250, 184]].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="3" fill={p.glow} />
      ))}
      {/* Library columns */}
      <g fill="#0c0a22" stroke={p.accent} strokeOpacity="0.35">
        <path d="M120 170 H200 V176 H120Z M126 140 H194 L160 128Z" />
        {[130, 146, 162, 178].map((x) => <rect key={x} x={x} y="140" width="8" height="30" />)}
      </g>
    </g>
  ),

  'career-realm': ({ p, id, animated }) => (
    <g>
      <Mountains p={p} />
      <g fill="#1a0e0c" stroke={p.glow} strokeOpacity="0.4" strokeWidth="0.8">
        <rect x="40" y="96" width="40" height="70" />
        <rect x="240" y="88" width="44" height="78" />
        {/* Hall of the guild */}
        <path d="M100 166 V108 H220 V166Z" />
        <path d="M94 108 L160 70 L226 108Z" />
        {[110, 130, 150, 170, 190].map((x) => <rect key={x} x={x} y="114" width="8" height="52" fill="#120806" />)}
      </g>
      <g transform="translate(160 92)">
        <Glow cx={0} cy={0} r={10} color={p.accent} id={id} animated={animated} />
        <rect x="-8" y="-5" width="16" height="11" rx="2" fill="none" stroke={p.accent} strokeWidth="1.4" />
        <path d="M-3 -5 V-8 H3 V-5" fill="none" stroke={p.accent} strokeWidth="1.4" />
      </g>
      <g fill={p.accent} opacity="0.8">
        {[[48, 106], [64, 106], [48, 124], [64, 140], [250, 100], [266, 100], [250, 120], [266, 140]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" />
        ))}
      </g>
    </g>
  ),

  'first-data-job': ({ p, id, animated }) => (
    <g>
      {/* Light beam */}
      <path d="M150 0 H170 L188 120 H132Z" fill={p.glow} opacity="0.15" />
      <path d="M0 200 L110 60 L160 30 L210 60 L320 200Z" fill={p.far} />
      <path d="M0 200 L70 130 L120 160 L160 120 L210 150 L260 120 L320 200Z" fill={p.near} />
      <g transform="translate(160 54)">
        <Glow cx={0} cy={-10} r={24} color={p.glow} id={id} animated={animated} />
        <g fill="#1a1204" stroke={p.glow} strokeOpacity="0.7" strokeWidth="0.9">
          <rect x="-24" y="-8" width="48" height="30" />
          <rect x="-32" y="-18" width="12" height="40" />
          <rect x="20" y="-18" width="12" height="40" />
          <path d="M-12 -8 V-30 L0 -44 L12 -30 V-8Z" />
        </g>
        <path d="M-10 -56 L-6 -48 L0 -56 L6 -48 L10 -56 L8 -44 H-8Z" fill={p.glow} />
        <rect x="-4" y="6" width="8" height="16" rx="4" fill={p.accent} />
      </g>
    </g>
  ),
}
