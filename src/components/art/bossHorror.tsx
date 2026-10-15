/**
 * Horror layers shared by every boss portrait (300x300 viewBox): a dungeon
 * behind the creature, and claws, blood, fog, grain and a red vignette in
 * front of it. Drawn in code, so every one of the 124 guardians gets them
 * without a single image file.
 */

type Id = (n: string) => string

/** Behind the creature: pillars, hanging chains, a flagstone floor and a pool of blood. */
export function HorrorBackdrop({ id, aura }: { id: Id; aura: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={id('floor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a070c" stopOpacity="0" />
          <stop offset="0.35" stopColor="#0a070c" stopOpacity="0.85" />
          <stop offset="1" stopColor="#040306" />
        </linearGradient>
        <radialGradient id={id('pool')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#6a0612" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#3a030a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#1a0105" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('pillar')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#07060a" />
          <stop offset="0.5" stopColor="#15111b" />
          <stop offset="1" stopColor="#07060a" />
        </linearGradient>
      </defs>
      {/* Pillars at the edges, fading into the dark */}
      <g opacity="0.9">
        <rect x="-6" y="0" width="34" height="300" fill={`url(#${id('pillar')})`} />
        <rect x="272" y="0" width="34" height="300" fill={`url(#${id('pillar')})`} />
        <g stroke="#000" strokeOpacity="0.6" strokeWidth="1.5">
          {[40, 92, 150, 205].map((y) => <path key={y} d={`M-6 ${y} H28 M272 ${y + 18} H306`} />)}
        </g>
      </g>
      {/* Hanging chains */}
      <g fill="none" stroke="#3a3440" strokeWidth="2.2" opacity="0.7">
        {[[52, 70], [248, 54]].map(([x, len]) => (
          <g key={x}>
            {Array.from({ length: Math.round(len / 9) }, (_, i) => (
              <ellipse key={i} cx={x} cy={i * 9 + 4} rx={i % 2 ? 1.4 : 3.2} ry="4.6" />
            ))}
            <path d={`M${x - 6} ${len + 2} q6 10 12 0`} stroke="#4a4250" strokeWidth="3" />
          </g>
        ))}
      </g>
      {/* Floor and blood pool reflecting the aura */}
      <rect x="0" y="236" width="300" height="64" fill={`url(#${id('floor')})`} />
      <g stroke="#000" strokeOpacity="0.55" strokeWidth="1">
        <path d="M0 252 H300 M0 272 H300 M60 236 L30 300 M120 236 L110 300 M180 236 L190 300 M240 236 L270 300" />
      </g>
      <ellipse cx="150" cy="282" rx="118" ry="16" fill={`url(#${id('pool')})`} />
      <ellipse cx="150" cy="280" rx="70" ry="5" fill={aura} opacity="0.12" />
    </g>
  )
}

/** One bony hand reaching in from a bottom corner: long knuckled fingers and blood-tipped talons. */
function Claw({ id, flip }: { id: Id; flip?: boolean }) {
  // Each finger: three joints from the palm to the tip, drawn for the left hand.
  const fingers: [number, number][][] = [
    [[30, 286], [30, 246], [40, 212], [58, 190]],
    [[44, 288], [52, 246], [68, 218], [90, 204]],
    [[56, 292], [72, 258], [92, 240], [116, 236]],
    [[64, 298], [86, 280], [108, 272], [130, 276]],
  ]
  const thumb: [number, number][] = [[14, 300], [8, 270], [12, 246], [22, 226]]
  const bone = (pts: [number, number][], w: number, key: string) => {
    const d = `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`
    const [tx, ty] = pts[pts.length - 1]
    const [px, py] = pts[pts.length - 2]
    const ang = Math.atan2(ty - py, tx - px)
    // Talon: a curved spike continuing the last bone.
    const t1x = tx + Math.cos(ang) * 18 + Math.cos(ang + Math.PI / 2) * 5
    const t1y = ty + Math.sin(ang) * 18 + Math.sin(ang + Math.PI / 2) * 5
    const bx = (s: number) => tx + Math.cos(ang + Math.PI / 2) * s
    const by = (s: number) => ty + Math.sin(ang + Math.PI / 2) * s
    return (
      <g key={key}>
        <path d={d} stroke="#060408" strokeWidth={w + 4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={`url(#${id('bone')})`} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {pts.slice(1, -1).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={w * 0.62} fill="#cfc4b4" stroke="#060408" strokeWidth="1.4" />)}
        <path d={`M${bx(-w * 0.45)} ${by(-w * 0.45)} Q${t1x} ${t1y} ${tx + Math.cos(ang) * 22} ${ty + Math.sin(ang) * 22} Q${bx(w * 0.3)} ${by(w * 0.3)} ${bx(w * 0.45)} ${by(w * 0.45)}Z`}
          fill={`url(#${id('clawtip')})`} stroke="#060408" strokeWidth="1" />
      </g>
    )
  }
  return (
    <g transform={flip ? 'translate(300 0) scale(-1 1)' : undefined}>
      <path d="M-14 300 C-4 270 24 262 52 270 C70 276 78 288 80 300Z" fill="#0a070c" stroke="#3a3038" strokeWidth="1" />
      {bone(thumb, 6, 't')}
      {fingers.map((f, i) => bone(f, 6.5 - i * 0.6, String(i)))}
    </g>
  )
}

const DRIPS: [number, number][] = [[18, 26], [64, 44], [96, 18], [170, 34], [214, 52], [262, 22], [286, 38]]

/** In front of the creature: claws, blood from the top, fog, film grain and a red vignette. */
export function HorrorForeground({ id, hurt, claws = true }: { id: Id; hurt: boolean; claws?: boolean }) {
  return (
    <g>
      <defs>
        <linearGradient id={id('bone')} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#4a4038" />
          <stop offset="0.6" stopColor="#a89c8a" />
          <stop offset="1" stopColor="#d8cfc0" />
        </linearGradient>
        <linearGradient id={id('clawtip')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d8cfc0" />
          <stop offset="0.55" stopColor="#8a0a18" />
          <stop offset="1" stopColor="#3a0208" />
        </linearGradient>
        <linearGradient id={id('blood')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0106" />
          <stop offset="0.6" stopColor="#6e0612" />
          <stop offset="1" stopColor="#9a0d1d" />
        </linearGradient>
        <radialGradient id={id('vignette')} cx="0.5" cy="0.45" r="0.72">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="0.85" stopColor="#1a0005" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0.9" />
        </radialGradient>
        <filter id={id('grain')} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
        </filter>
        <filter id={id('fogblur')} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {claws && <Claw id={id} />}
      {claws && <Claw id={id} flip />}
      {/* Fog rolling over the floor */}
      <g filter={`url(#${id('fogblur')})`} fill="#b8aec8" opacity="0.13">
        <ellipse cx="70" cy="276" rx="80" ry="16" />
        <ellipse cx="210" cy="282" rx="96" ry="14" />
        <ellipse cx="150" cy="262" rx="60" ry="9" opacity="0.7" />
      </g>
      {/* Blood running down from the top edge */}
      <path
        d={`M0 0 H300 V6 ${DRIPS.map(([x, len]) => `L${x + 6} 6 Q${x + 5} ${len - 6} ${x + 3} ${len} Q${x} ${len + 4} ${x - 3} ${len} Q${x - 5} ${len - 6} ${x - 6} 6`).join(' ')} L0 6Z`}
        fill={`url(#${id('blood')})`} opacity="0.92" />
      {DRIPS.filter((_, i) => i % 2 === 0).map(([x, len], i) => (
        <ellipse key={x} cx={x} cy={len + 5} rx="2.6" ry="3.6" fill="#8a0a18"
          className="animate-[drip_3.6s_ease-in_infinite]" style={{ animationDelay: `${i * 1.1}s`, transformBox: 'fill-box' }} />
      ))}
      <rect width="300" height="300" filter={`url(#${id('grain')})`} opacity="0.35" style={{ mixBlendMode: 'overlay' }} />
      <rect width="300" height="300" fill={`url(#${id('vignette')})`} />
      {hurt && <rect width="300" height="300" fill="#ff1a2e" opacity="0.28" />}
    </g>
  )
}
