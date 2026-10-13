import { useId } from 'react'
import { cx } from '@/utils/format'
import { TerritoryArt, type TerritoryKey } from './TerritoryArt'

/**
 * Original vector scene of a dungeon corridor: stone arch, two torches, a
 * spider web and the glow of a door far away. No raster file, so nothing can
 * fail to load and it weighs about 2 KB.
 */
export function DungeonArt({ deep = false, className }: { deep?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const glow = deep ? '#c58bff' : '#f5a742'
  return (
    <svg viewBox="0 0 320 200" className={cx('block h-full w-full', className)} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0a18" />
          <stop offset="1" stopColor="#1d1830" />
        </linearGradient>
        <radialGradient id={`${uid}-door`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={glow} stopOpacity="0.8" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-torch`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${uid}-wall)`} />
      {/* stone courses */}
      <g stroke="#2b2542" strokeWidth="1" opacity="0.6">
        {[30, 60, 90, 120, 150, 180].map((y) => <line key={y} x1="0" x2="320" y1={y} y2={y} />)}
        {[20, 70, 130, 190, 250, 300].map((x, i) => <line key={x} x1={x} x2={x} y1={i % 2 ? 30 : 0} y2={i % 2 ? 60 : 30} />)}
      </g>
      {/* arch and far door */}
      <path d="M90 200 V92 A70 70 0 0 1 230 92 V200 Z" fill="#05050c" stroke="#3a3158" strokeWidth="3" />
      <ellipse cx="160" cy="130" rx="46" ry="52" fill={`url(#${uid}-door)`} />
      <path d="M142 200 V120 A18 18 0 0 1 178 120 V200 Z" fill={glow} opacity="0.35" />
      {/* floor */}
      <path d="M0 200 L90 200 L142 160 L178 160 L230 200 L320 200 L320 170 L0 170 Z" fill="#120f22" opacity="0.7" />
      {/* torches */}
      {[52, 268].map((x) => (
        <g key={x}>
          <circle cx={x} cy="88" r="34" fill={`url(#${uid}-torch)`} />
          <rect x={x - 2} y="92" width="4" height="22" fill="#4a3a2a" />
          <path d={`M${x} 76 q8 10 0 18 q-8 -8 0 -18 Z`} fill="#ffb347" />
          <path d={`M${x} 82 q4 6 0 11 q-4 -5 0 -11 Z`} fill="#fff3c4" />
        </g>
      ))}
      {/* web in the corner */}
      <g stroke="#9aa3c7" strokeWidth="0.6" opacity="0.45" fill="none">
        <path d="M0 0 L70 0 M0 0 L0 70 M0 0 L55 45 M0 0 L45 55" />
        <path d="M20 0 Q18 18 0 20 M40 0 Q36 36 0 40 M60 0 Q54 54 0 60" />
      </g>
    </svg>
  )
}

/** A faint scene behind a page header. Decorative only: text above keeps its own contrast. */
export function SceneBackdrop({ territory, dungeon, deep }: { territory?: TerritoryKey; dungeon?: boolean; deep?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 opacity-40">
        {dungeon ? <DungeonArt deep={deep} /> : territory ? <TerritoryArt territory={territory} animated={false} /> : null}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-abyss via-abyss/80 to-abyss/30" />
    </div>
  )
}
