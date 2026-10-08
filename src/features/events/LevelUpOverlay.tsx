import { createPortal } from 'react-dom'
import { Crown } from 'lucide-react'
import type { GameEvent } from '@/types/events'
import { CoinBadge, XpBadge } from '@/components/ui/Misc'

export function LevelUpOverlay({
  event, onClose,
}: { event: Extract<GameEvent, { type: 'level_up' }>; onClose: () => void }) {
  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Level up">
      <div className="absolute inset-0 bg-void/80 backdrop-blur-[3px] animate-[rise_0.3s_ease-out]" />
      <Rays color="#f5c542" />
      <div className="panel panel-gold relative w-full max-w-sm overflow-hidden px-6 pb-6 pt-8 text-center animate-pop">
        <div className="mx-auto mb-4 grid size-24 place-items-center rounded-full bg-gradient-to-b from-[#ffe08a]/30 to-transparent ring-2 ring-gold/60 shadow-[0_0_50px_#f5c54255]">
          <span className="title-display text-5xl font-extrabold text-gradient-gold">{event.to}</span>
        </div>
        <p className="title-display text-3xl font-extrabold tracking-[0.12em] text-gradient-gold drop-shadow-[0_0_14px_rgba(245,197,66,0.45)]">
          LEVEL UP!
        </p>
        <p className="mt-3 text-lg text-ink">
          Nível {event.from} <span className="mx-2 text-gold">→</span> <span className="font-bold">Nível {event.to}</span>
        </p>
        <div className="mt-4 flex justify-center gap-5 text-base">
          {event.xp > 0 && <XpBadge amount={event.xp} />}
          <CoinBadge amount={event.bonus_coins} />
        </div>
        {event.new_title && (
          <div className="mt-5 rounded-xl bg-gold/10 p-3 ring-1 ring-gold/40 animate-rise [animation-delay:250ms]">
            <p className="eyebrow text-gold">Novo título desbloqueado</p>
            <p className="title-display mt-1 flex items-center justify-center gap-2 text-xl font-bold text-ink">
              <Crown size={18} className="text-gold" /> {event.new_title}
            </p>
          </div>
        )}
        <button className="btn btn-gold mt-6 w-full" onClick={onClose} autoFocus>
          Continuar
        </button>
      </div>
    </div>,
    document.body,
  )
}

export function Rays({ color }: { color: string }) {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 size-[900px] opacity-25"
      style={{
        background: `repeating-conic-gradient(from 0deg, ${color}55 0deg 6deg, transparent 6deg 18deg)`,
        maskImage: 'radial-gradient(circle, black 10%, transparent 60%)',
        WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 60%)',
        animation: 'rays 40s linear infinite',
        transform: 'translate(-50%, -50%)',
      }}
    />
  )
}
