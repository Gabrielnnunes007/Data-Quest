import type { ReactNode } from 'react'

/**
 * Procedural boss portraits. A boss art key is "archetype:palette:sigil",
 * e.g. "serpent:python:df". Eight silhouettes x seven palettes x a sigil
 * give every guardian its own look without shipping image files.
 */

export interface Palette {
  bg: [string, string]
  aura: string
  cloak: [string, string]
  accent: string
  eye: string
}

export const PALETTES: Record<string, Palette> = {
  sql: { bg: ['#0a0d22', '#020205'], aura: '#6a3cff', cloak: ['#1c2244', '#06070f'], accent: '#a9b4ff', eye: '#ff2a3a' },
  python: { bg: ['#061a10', '#010302'], aura: '#2fbf6a', cloak: ['#0f3020', '#020805'], accent: '#7ff0b8', eye: '#c8ff3a' },
  powerbi: { bg: ['#1f1405', '#040201'], aura: '#e0901a', cloak: ['#3a2808', '#0c0702'], accent: '#ffe08a', eye: '#ff5a14' },
  english: { bg: ['#1f0618', '#050104'], aura: '#e0347a', cloak: ['#3a0e2c', '#0c0309'], accent: '#ffb3dc', eye: '#ff2a6a' },
  project: { bg: ['#150924', '#030107'], aura: '#9a4cff', cloak: ['#2a1248', '#080310'], accent: '#d6b8ff', eye: '#ff2a3a' },
  career: { bg: ['#200d05', '#050201'], aura: '#ff5a2a', cloak: ['#3a1a08', '#0c0502'], accent: '#ffc49e', eye: '#ff3a1a' },
  final: { bg: ['#1f0505', '#030101'], aura: '#ff2a3a', cloak: ['#2e080c', '#070102'], accent: '#ffd76a', eye: '#ffd76a' },
  nightmare: { bg: ['#10011a', '#000000'], aura: '#b01dff', cloak: ['#22032c', '#040005'], accent: '#ff5ad1', eye: '#ff1f3d' },
}

type Draw = (id: (n: string) => string, p: Palette, sigil: string) => ReactNode

function Sigil({ id, p, sigil, x = 150, y = 210, size = 30 }: { id: (n: string) => string; p: Palette; sigil: string; x?: number; y?: number; size?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700"
      fontSize={sigil.length > 3 ? size * 0.6 : sigil.length > 2 ? size * 0.75 : size} fill={p.accent} filter={`url(#${id('glow')})`}>
      {sigil}
    </text>
  )
}

function Eyes({ id, p, y, gap = 26, r = 4.5 }: { id: (n: string) => string; p: Palette; y: number; gap?: number; r?: number }) {
  return (
    <g>
      {/* Tears of blood under each eye */}
      <g stroke="#7a0814" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.85">
        <path d={`M${150 - gap / 2} ${y + r} q-1 9 0.5 18`} />
        <path d={`M${150 + gap / 2} ${y + r} q1 7 -0.5 13`} />
      </g>
      <g filter={`url(#${id('glow')})`} fill={p.eye} className="animate-[eye-throb_2.2s_ease-in-out_infinite]">
        <circle cx={150 - gap / 2} cy={y} r={r} />
        <circle cx={150 + gap / 2} cy={y} r={r} />
      </g>
      {/* Slit pupils */}
      <g fill="#000">
        <ellipse cx={150 - gap / 2} cy={y} rx={r * 0.22} ry={r * 0.8} />
        <ellipse cx={150 + gap / 2} cy={y} rx={r * 0.22} ry={r * 0.8} />
      </g>
    </g>
  )
}

/** A dark mouth full of uneven, sharp teeth. */
function Fangs({ cx = 150, y, w, h = 12 }: { cx?: number; y: number; w: number; h?: number }) {
  const n = Math.max(5, Math.round(w / 7))
  const step = w / n
  const top = Array.from({ length: n }, (_, i) => `L${cx - w / 2 + step * (i + 0.5)} ${y + h * (0.55 + (i % 3) * 0.18)} L${cx - w / 2 + step * (i + 1)} ${y}`).join(' ')
  const bottom = Array.from({ length: n - 1 }, (_, i) => `L${cx + w / 2 - step * (i + 1)} ${y + h * 1.25 - h * (0.45 + (i % 2) * 0.2)} L${cx + w / 2 - step * (i + 1.5)} ${y + h * 1.25}`).join(' ')
  return (
    <g>
      <path d={`M${cx - w / 2} ${y} Q${cx} ${y - 4} ${cx + w / 2} ${y} Q${cx} ${y + h * 1.8} ${cx - w / 2} ${y}Z`} fill="#120005" />
      <path d={`M${cx - w / 2} ${y} ${top}`} fill="none" stroke="#e8dfcf" strokeWidth="1.2" />
      <path d={`M${cx - w / 2} ${y} ${top} L${cx + w / 2} ${y}Z`} fill="#d8cfc0" />
      <path d={`M${cx + w / 2} ${y + h * 1.25} ${bottom} L${cx - w / 2 + step / 2} ${y + h * 1.25}Z`} fill="#bfb3a2" />
      <path d={`M${cx - 6} ${y + h} q1 8 -1 14 M${cx + 9} ${y + h * 0.9} q1 6 0 10`} stroke="#7a0814" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Motes({ p }: { p: Palette }) {
  return (
    <g fill={p.accent} opacity="0.55">
      {[[34, 60, 2], [270, 48, 2.5], [252, 140, 1.8], [46, 150, 2.2], [88, 26, 1.5], [214, 30, 1.6], [24, 230, 1.8], [280, 220, 2]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
    </g>
  )
}

export const ARCHETYPES: Record<string, Draw> = {
  wraith: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <g fill="none" stroke={p.accent} strokeOpacity="0.25">
        <ellipse cx="150" cy="150" rx="130" ry="44" transform="rotate(-14 150 150)" />
        <ellipse cx="150" cy="150" rx="118" ry="30" transform="rotate(20 150 150)" strokeDasharray="4 6" />
      </g>
      <path d="M150 50 C112 50 92 92 90 130 C86 172 70 222 52 300 H248 C230 222 214 172 210 130 C208 92 188 50 150 50Z" fill={`url(#${id('cloak')})`} />
      <path d="M150 68 C124 68 112 98 112 126 C112 150 130 166 150 166 C170 166 188 150 188 126 C188 98 176 68 150 68Z" fill="#030206" />
      <Eyes id={id} p={p} y={122} gap={36} />
      <Fangs y={142} w={40} h={9} />
      <g filter={`url(#${id('glow')})`}>
        <circle cx="150" cy="222" r="30" fill={p.aura} opacity="0.25" />
      </g>
      <Sigil id={id} p={p} sigil={sigil} y={224} />
      <path d="M108 240 C118 214 134 204 150 204 C166 204 182 214 192 240" stroke={p.cloak[1]} strokeWidth="10" fill="none" strokeLinecap="round" />
    </g>
  ),

  golem: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <g fill={p.cloak[1]} stroke={p.accent} strokeOpacity="0.2">
        <path d="M20 300 L40 230 L70 250 L60 300Z" />
        <path d="M280 300 L262 226 L232 248 L242 300Z" />
      </g>
      <path d="M96 118 H204 L218 168 L244 190 L232 300 H68 L56 190 L82 168Z" fill={`url(#${id('cloak')})`} stroke={p.accent} strokeOpacity="0.3" />
      <path d="M112 64 H188 L198 120 H102Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.45" />
      <path d="M118 92 H182" stroke="#030409" strokeWidth="13" />
      <g filter={`url(#${id('glow')})`} fill={p.eye}>
        <rect x="126" y="88" width="15" height="7" />
        <rect x="159" y="88" width="15" height="7" />
      </g>
      <g stroke={p.accent} strokeOpacity="0.35" fill="none">
        <path d="M100 150 L124 172 L112 200" />
        <path d="M206 160 L186 182 L198 214" />
      </g>
      <circle cx="150" cy="205" r="30" fill="#05060c" stroke={p.accent} strokeOpacity="0.5" />
      <Sigil id={id} p={p} sigil={sigil} y={207} size={28} />
      <g fill={p.cloak[1]} stroke={p.accent} strokeOpacity="0.3">
        <rect x="62" y="196" width="24" height="76" rx="7" />
        <rect x="214" y="196" width="24" height="76" rx="7" />
      </g>
    </g>
  ),

  serpent: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <path d="M40 290 C40 240 120 250 150 230 C190 204 110 180 120 150 C130 118 210 130 214 96"
        stroke={`url(#${id('cloak')})`} strokeWidth="42" fill="none" strokeLinecap="round" />
      <path d="M40 290 C40 240 120 250 150 230 C190 204 110 180 120 150 C130 118 210 130 214 96"
        stroke={p.accent} strokeOpacity="0.35" strokeWidth="2" strokeDasharray="3 9" fill="none" />
      <path d="M182 104 C176 70 200 46 226 52 C254 58 262 88 248 108 C236 124 204 128 182 104Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.5" />
      <path d="M246 104 L262 116 L250 118" stroke={p.eye} strokeWidth="2" fill="none" />
      <g filter={`url(#${id('glow')})`} fill={p.eye}>
        <ellipse cx="214" cy="80" rx="5" ry="3" />
        <ellipse cx="238" cy="78" rx="5" ry="3" />
      </g>
      <g filter={`url(#${id('glow')})`}>
        <circle cx="96" cy="120" r="34" fill={p.aura} opacity="0.18" />
      </g>
      <Sigil id={id} p={p} sigil={sigil} x={96} y={122} size={32} />
    </g>
  ),

  automaton: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <g stroke={p.accent} strokeOpacity="0.3">
        <path d="M150 36 V18 M126 40 L114 22 M174 40 L186 22" />
        <circle cx="150" cy="16" r="4" fill={p.eye} />
      </g>
      <rect x="96" y="40" width="108" height="80" rx="16" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.5" />
      <rect x="110" y="62" width="80" height="30" rx="8" fill="#03040a" />
      <g filter={`url(#${id('glow')})`} fill={p.eye}>
        <rect x="122" y="72" width="18" height="10" rx="3" />
        <rect x="160" y="72" width="18" height="10" rx="3" />
      </g>
      <Fangs y={99} w={56} h={8} />
      <path d="M66 300 L80 150 C84 132 100 126 150 126 C200 126 216 132 220 150 L234 300Z" fill={`url(#${id('cloak')})`} stroke={p.accent} strokeOpacity="0.3" />
      <rect x="112" y="164" width="76" height="70" rx="10" fill="#03040a" stroke={p.accent} strokeOpacity="0.5" />
      <Sigil id={id} p={p} sigil={sigil} y={200} size={30} />
      <g stroke={p.accent} strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round">
        <path d="M74 170 L44 230" />
        <path d="M226 170 L256 230" />
      </g>
    </g>
  ),

  mask: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <g fill="none" stroke={p.accent} strokeOpacity="0.2">
        <circle cx="150" cy="140" r="118" strokeDasharray="2 8" />
        <circle cx="150" cy="140" r="96" />
      </g>
      <path d="M150 36 C92 36 70 84 74 130 C78 182 110 226 150 236 C190 226 222 182 226 130 C230 84 208 36 150 36Z" fill={`url(#${id('cloak')})`} stroke={p.accent} strokeOpacity="0.5" />
      <path d="M104 116 C114 100 136 100 142 118 C130 128 114 128 104 116Z M196 116 C186 100 164 100 158 118 C170 128 186 128 196 116Z" fill="#030206" />
      <Eyes id={id} p={p} y={115} gap={52} r={4} />
      <Fangs y={184} w={76} h={13} />
      <path d="M110 40 L122 14 L138 34 L150 6 L162 34 L178 14 L190 40" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.6" />
      <Sigil id={id} p={p} sigil={sigil} y={158} size={24} />
      <path d="M150 236 V300" stroke={p.accent} strokeOpacity="0.25" strokeWidth="2" />
    </g>
  ),

  dragon: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <path d="M150 140 C110 90 60 70 14 84 C44 100 52 120 46 150 C80 136 110 144 130 170Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.35" />
      <path d="M150 140 C190 90 240 70 286 84 C256 100 248 120 254 150 C220 136 190 144 170 170Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.35" />
      <g stroke={p.accent} strokeOpacity="0.25" fill="none">
        <path d="M30 92 L110 150 M60 80 L120 150 M270 92 L190 150 M240 80 L180 150" />
      </g>
      <path d="M150 300 C120 260 112 210 120 170 C126 140 138 126 150 126 C162 126 174 140 180 170 C188 210 180 260 150 300Z" fill={`url(#${id('cloak')})`} />
      <path d="M150 128 C130 128 116 104 120 76 C124 56 138 44 150 44 C162 44 176 56 180 76 C184 104 170 128 150 128Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.5" />
      <path d="M126 62 L108 30 L132 52 M174 62 L192 30 L168 52" fill={p.accent} fillOpacity="0.5" stroke={p.accent} strokeOpacity="0.6" />
      <Eyes id={id} p={p} y={86} gap={30} r={4} />
      <Fangs y={108} w={34} h={9} />
      <circle cx="150" cy="208" r="28" fill="#04030a" stroke={p.accent} strokeOpacity="0.4" />
      <Sigil id={id} p={p} sigil={sigil} y={210} size={26} />
    </g>
  ),

  knight: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <path d="M150 22 C170 30 182 44 184 60" stroke={p.aura} strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M112 60 C112 36 130 26 150 26 C170 26 188 36 188 60 V112 C188 128 170 138 150 138 C130 138 112 128 112 112Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.55" />
      <path d="M122 82 H178 M150 82 V126" stroke="#030409" strokeWidth="9" />
      <g filter={`url(#${id('glow')})`} fill={p.eye}>
        <rect x="128" y="79" width="14" height="5" />
        <rect x="158" y="79" width="14" height="5" />
      </g>
      <path d="M70 300 L82 170 C86 150 110 140 150 140 C190 140 214 150 218 170 L230 300Z" fill={`url(#${id('cloak')})`} stroke={p.accent} strokeOpacity="0.3" />
      <path d="M110 168 H190 V222 C190 252 168 270 150 278 C132 270 110 252 110 222Z" fill="#05060c" stroke={p.accent} strokeOpacity="0.6" strokeWidth="2" />
      <Sigil id={id} p={p} sigil={sigil} y={216} size={30} />
      <path d="M244 300 L244 120 M232 140 H256" stroke={p.accent} strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),

  witch: (id, p, sigil) => (
    <g>
      <Motes p={p} />
      <path d="M150 8 C160 30 176 60 206 96 C170 100 130 100 94 96 C124 60 140 30 150 8Z" fill={p.cloak[0]} stroke={p.accent} strokeOpacity="0.5" />
      <path d="M70 100 C110 88 190 88 230 100 C200 108 100 108 70 100Z" fill={p.cloak[1]} stroke={p.accent} strokeOpacity="0.5" />
      <path d="M118 104 C120 134 134 150 150 150 C166 150 180 134 182 104Z" fill="#040308" />
      <Eyes id={id} p={p} y={120} gap={26} r={4} />
      <Fangs y={134} w={30} h={7} />
      <path d="M150 150 C110 150 86 190 78 300 H222 C214 190 190 150 150 150Z" fill={`url(#${id('cloak')})`} />
      <path d="M96 236 C96 220 204 220 204 236 L196 284 C192 296 108 296 104 284Z" fill="#06050c" stroke={p.accent} strokeOpacity="0.55" />
      <g filter={`url(#${id('glow')})`} fill={p.aura} opacity="0.55">
        <circle cx="128" cy="222" r="7" />
        <circle cx="150" cy="214" r="9" />
        <circle cx="172" cy="222" r="6" />
      </g>
      <Sigil id={id} p={p} sigil={sigil} y={258} size={26} />
    </g>
  ),
}

/** Parses "archetype:palette:sigil". Returns null for legacy keys. */
export function parseLook(artKey: string): { draw: Draw; palette: Palette; sigil: string } | null {
  const [archetype, palette, ...rest] = artKey.split(':')
  const draw = ARCHETYPES[archetype]
  if (!draw || !palette) return null
  return { draw, palette: PALETTES[palette] ?? PALETTES.sql, sigil: rest.join(':') || '?' }
}
