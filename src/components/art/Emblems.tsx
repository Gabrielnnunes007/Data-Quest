import { useId, type ReactNode } from 'react'
import { cx } from '@/utils/format'

/** Brand mark: shield + sword with the DATA QUEST wordmark. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const uid = useId().replace(/:/g, '')
  return (
    <div className={cx('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 64 64" className="size-9 shrink-0 drop-shadow-[0_0_10px_rgba(124,140,255,0.5)]" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8b98ff" />
            <stop offset="1" stopColor="#c06bff" />
          </linearGradient>
        </defs>
        <path d="M32 3 56 14v18c0 15-10 25-24 29C18 57 8 47 8 32V14Z" fill="#0b1020" stroke={`url(#${uid}-g)`} strokeWidth="3" />
        <path d="M32 12v36M23 21h18M26 40l6 9 6-9" stroke="#f5c542" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && (
        <span className="title-display text-[1.15rem] font-extrabold leading-none tracking-[0.08em]">
          <span className="text-ink">DATA</span>
          <span className="text-gradient-gold">QUEST</span>
        </span>
      )}
    </div>
  )
}

/** Small circular emblem for each campaign stage (art_key). */
export function StageEmblem({
  artKey, state, size = 64,
}: { artKey: string; state: 'locked' | 'active' | 'completed' | 'boss'; size?: number }) {
  const uid = useId().replace(/:/g, '')
  const ring = state === 'completed' ? '#34d399' : state === 'boss' ? '#ff4d5e' : state === 'active' ? '#8b98ff' : '#3a4266'
  const glyph = state === 'locked' ? '#4b5378' : state === 'boss' ? '#ffb3bb' : '#e8eaf7'

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="shrink-0">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor={state === 'locked' ? '#151a30' : state === 'boss' ? '#3a0f1c' : '#232c5c'} />
          <stop offset="1" stopColor="#090c18" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#${uid}-bg)`} stroke={ring} strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24" fill="none" stroke={ring} strokeOpacity="0.3" strokeDasharray="2 3" />
      <g stroke={glyph} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[artKey] ?? GLYPHS.gate}
      </g>
    </svg>
  )
}

const GLYPHS: Record<string, ReactNode> = {
  gate: <path d="M20 44V28a12 12 0 0 1 24 0v16M20 44h24M32 22v22M26 34h12" />,
  bridge: <path d="M16 40c8-10 24-10 32 0M16 40v6M48 40v6M24 34v12M32 32v14M40 34v12" />,
  tower: <path d="M24 46V24l8-8 8 8v22M22 46h20M29 30h6M29 38h6M24 24h16" />,
  market: <path d="M18 28h28l-3-8H21zM20 28v16h24V28M28 44v-8h8v8M18 28c0 3 4 3 4 0c0 3 5 3 5 0c0 3 5 3 5 0c0 3 5 3 5 0c0 3 4 3 4 0" />,
  library: <path d="M18 44h28M20 44V24M28 44V24M36 44V24M44 44V24M18 24h28M22 20h20" />,
  cave: <path d="M14 46c2-14 8-24 18-24s16 10 18 24M24 46c0-8 3-14 8-14s8 6 8 14M14 46h36" />,
  atlas: <path d="M18 22l9-3 10 3 9-3v23l-9 3-10-3-9 3zM27 19v23M37 22v23" />,
  observatory: <path d="M18 44h28M20 44V32a12 12 0 0 1 24 0v12M30 22l12-6M36 30l6-3" />,
  council: <path d="M16 26l16-8 16 8M18 26h28M20 26v16M28 26v16M36 26v16M44 26v16M16 44h32" />,
  throne: <path d="M22 46V26l4 4 6-10 6 10 4-4v20M22 38h20M26 46v-8M38 46v-8" />,
  sieve: <path d="M16 22h32l-10 14v10l-12 0V36zM22 28h20" />,
  alchemy: <path d="M27 16h10M29 16v10l-9 16a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4l-9-16V16M23 38h18" />,
  hourglass: <path d="M22 16h20M22 48h20M24 16c0 10 16 10 16 16s-16 6-16 16M40 16c0 10-16 10-16 16s16 6 16 16" />,
  calendar: <path d="M18 22h28v24H18zM18 30h28M25 18v8M39 18v8M24 36h4M32 36h4M24 41h4" />,
  tree: <path d="M32 46V30M32 16l-12 14h8l-8 8h24l-8-8h8zM26 46h12" />,
  leaf: <path d="M18 46C18 28 30 18 46 18c0 16-10 28-28 28zM18 46l16-16" />,
  snake: <path d="M20 44c0-6 24-4 24-12s-24-4-24-12 14-6 18-4M38 16l4-1-2 4" />,
  grid: <path d="M18 20h28v24H18zM18 28h28M18 36h28M27 20v24M37 20v24" />,
  filter: <path d="M16 20h32L36 34v12l-8-4v-8z" />,
  sort: <path d="M22 18v28M16 40l6 6 6-6M36 22h12M36 30h9M36 38h6" />,
  sigma: <path d="M44 20H22l12 12-12 12h22" />,
  broom: <path d="M42 16L30 32M24 30l12 8-6 10H16l2-10zM20 44l4-6M26 46l3-6" />,
  merge: <path d="M18 18v8c0 8 14 8 14 16v6M46 18v8c0 8-14 8-14 16" />,
  clock: <path d="M32 16a16 16 0 1 0 0.01 0M32 22v10l7 5" />,
  pivot: <path d="M18 18h12v12H18zM34 34h12v12H34zM36 22c6 0 8 2 8 8M28 42c-6 0-8-2-8-8M40 26l4 4 4-4M16 38l4-4 4 4" />,
  chart: <path d="M18 46V18M18 46h28M24 40V30M31 40V24M38 40V34M45 40V20" />,
  dashboard: <path d="M16 20h32v24H16zM16 28h32M28 28v16M20 40l4-6 3 3M33 34h10M33 39h7" />,
  lens: <path d="M28 18a10 10 0 1 0 0.01 0M35 35l11 11" />,
  database: <path d="M18 22c0-4 28-4 28 0s-28 4-28 0v20c0 4 28 4 28 0V22M18 32c0 4 28 4 28 0" />,
  book: <path d="M32 22c-4-4-12-4-16-2v24c4-2 12-2 16 2 4-4 12-4 16-2V20c-4-2-12-2-16 2zM32 22v24" />,
  mail: <path d="M16 22h32v20H16zM16 22l16 12 16-12" />,
  chat: <path d="M16 20h24v16H26l-6 6v-6h-4zM40 26h8v14h-4v5l-5-5h-9" />,
  mic: <path d="M28 18h8v16h-8zM22 30c0 6 4 10 10 10s10-4 10-10M32 40v6M26 46h12" />,
  globe: <path d="M32 16a16 16 0 1 0 0.01 0M16 32h32M32 16c-6 6-6 26 0 32M32 16c6 6 6 26 0 32" />,
  pen: <path d="M42 16l6 6-22 22-8 2 2-8zM38 20l6 6" />,
  hammer: <path d="M22 24l10-8 8 8-4 4-4-4-2 2 14 16-4 4-16-14-2 2z" />,
  compass: <path d="M32 16a16 16 0 1 0 0.01 0M38 26l-4 10-10 4 4-10z" />,
  rocket: <path d="M32 14c8 6 10 16 6 26H26c-4-10-2-20 6-26zM26 40l-6 6M38 40l6 6M32 24a3 3 0 1 0 0.01 0M28 46h8" />,
  briefcase: <path d="M16 24h32v20H16zM26 24v-5h12v5M16 32h32" />,
  handshake: <path d="M14 30l8-8 8 4 6-4 8 2 6 6M22 38l6 6 4-2 4 4 4-2 6-6M28 30l6 6" />,
  idcard: <path d="M16 20h32v24H16zM22 28a4 4 0 1 0 0.01 0M20 40c0-4 10-4 10 0M34 28h10M34 34h8" />,
  star: <path d="M32 16l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" />,
  flag: <path d="M20 48V16M20 18h22l-4 7 4 7H20" />,
  target: <path d="M32 16a16 16 0 1 0 0.01 0M32 24a8 8 0 1 0 0.01 0M32 31v2" />,
  link: <path d="M28 36l8-8M26 30l-4 4a6 6 0 0 0 8 8l4-4M38 34l4-4a6 6 0 0 0-8-8l-4 4" />,
  crown: <path d="M18 42l-2-18 9 8 7-12 7 12 9-8-2 18zM18 46h28" />,
}

const AVATARS: Record<string, { label: string; hue: string; emblem: ReactNode }> = {
  mage: { label: 'Arcanista', hue: '#8b5cf6', emblem: <path d="M32 12l8 18H24z M28 30h8l2 18H26z" /> },
  warrior: { label: 'Guerreiro', hue: '#ff4d5e', emblem: <path d="M32 12v30M24 20h16M28 42h8M32 42v8" /> },
  ranger: { label: 'Patrulheiro', hue: '#34d399', emblem: <path d="M20 44c0-18 10-30 24-32-6 6-8 14-8 22M20 44l22-22" /> },
  rogue: { label: 'Ladino', hue: '#38bdf8', emblem: <path d="M22 42l20-20M38 18l6 2 2 6M26 30l8 8" /> },
  scholar: { label: 'Erudito', hue: '#f5c542', emblem: <path d="M18 22l14-6 14 6-14 6zM22 25v10c6 4 14 4 20 0V25M46 22v12" /> },
}

export const AVATAR_KEYS = Object.keys(AVATARS)
export const avatarLabel = (key: string) => AVATARS[key]?.label ?? 'Aventureiro'

/** Player portrait: class emblem inside a hexagonal frame with level ring. */
export function Avatar({ avatar, size = 64, className }: { avatar: string; size?: number; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const a = AVATARS[avatar] ?? AVATARS.mage
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cx('shrink-0', className)} role="img" aria-label={a.label}>
      <defs>
        <linearGradient id={`${uid}-f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a.hue} />
          <stop offset="1" stopColor="#f5c542" />
        </linearGradient>
        <radialGradient id={`${uid}-bg`} cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor={a.hue} stopOpacity="0.55" />
          <stop offset="1" stopColor="#090c18" />
        </radialGradient>
      </defs>
      <path d="M32 2l26 15v30L32 62 6 47V17z" fill={`url(#${uid}-bg)`} stroke={`url(#${uid}-f)`} strokeWidth="2.5" />
      <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
        {a.emblem}
      </g>
    </svg>
  )
}
