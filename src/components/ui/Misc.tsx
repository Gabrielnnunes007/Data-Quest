import type { ReactNode } from 'react'
import { Coins, Flame, Lock, Sparkles } from 'lucide-react'
import { cx, fmt } from '@/utils/format'
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cx('inline-block size-4 animate-spin rounded-full border-2 border-white/20 border-t-arcane-light', className)}
      aria-label="Carregando"
    />
  )
}

export function FullScreenLoader({ label = 'Abrindo o portal...', inline = false }: { label?: string; inline?: boolean }) {
  return (
    <div className={cx('flex flex-col items-center justify-center gap-4', inline ? 'min-h-[50vh]' : 'min-h-dvh')}>
      <div className="relative size-14">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-arcane/20 border-t-arcane-light" />
        <div className="absolute inset-2 animate-[spin-slow_2.4s_linear_infinite_reverse] rounded-full border-2 border-violet/20 border-b-magenta" />
      </div>
      <p className="title-display text-sm text-mist">{label}</p>
    </div>
  )
}

export function XpBadge({ amount, className }: { amount: number; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 font-semibold text-arcane-light', className)}>
      <Sparkles size={14} /> +{fmt(amount)} XP
    </span>
  )
}

export function CoinBadge({ amount, className, signed = true }: { amount: number; className?: string; signed?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-1 font-semibold text-gold', className)}>
      <Coins size={14} /> {signed && amount > 0 ? '+' : ''}{fmt(amount)}
    </span>
  )
}

export function CoinCounter({ value }: { value: number }) {
  const shown = useAnimatedNumber(value)
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-gold">
      <span className="grid size-5 place-items-center rounded-full bg-gradient-to-b from-[#ffe08a] to-gold-deep text-[#2a1a00] shadow-[0_0_10px_#f5c54266]">
        <Coins size={12} strokeWidth={2.5} />
      </span>
      {fmt(shown)}
    </span>
  )
}

export function StreakCounter({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ember">
      <Flame size={18} className={value > 0 ? 'fill-ember/40 drop-shadow-[0_0_6px_#ff8a4c]' : 'opacity-50'} />
      {value}
    </span>
  )
}

export function SectionTitle({ eyebrow, title, action, className }: { eyebrow?: string; title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('mb-3 flex items-end justify-between gap-3', className)}>
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h2 className="title-display text-lg font-bold text-ink">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function LockBadge({ label = 'Bloqueado' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-fog ring-1 ring-white/10">
      <Lock size={11} /> {label}
    </span>
  )
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="panel panel-blood flex flex-col items-start gap-3 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
      <p>{message}</p>
      {onRetry && <button className="btn btn-ghost btn-sm" onClick={onRetry}>Tentar de novo</button>}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-10 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-arcane/10 text-arcane-light ring-1 ring-arcane/30">{icon}</div>
      <h3 className="title-display font-bold">{title}</h3>
      <p className="max-w-sm text-sm text-mist">{text}</p>
      {action}
    </div>
  )
}

const RARITY_STYLES: Record<string, string> = {
  common: 'text-mist ring-white/15 bg-white/5',
  rare: 'text-electric ring-electric/40 bg-electric/10',
  epic: 'text-[#c58bff] ring-violet/50 bg-violet/10',
  legendary: 'text-gold ring-gold/50 bg-gold/10',
}
const RARITY_LABEL: Record<string, string> = { common: 'Comum', rare: 'Rara', epic: 'Épica', legendary: 'Lendária' }

export function RarityBadge({ rarity }: { rarity: string }) {
  return (
    <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1', RARITY_STYLES[rarity])}>
      {RARITY_LABEL[rarity] ?? rarity}
    </span>
  )
}
