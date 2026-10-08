import { Coins, Sparkles, Unlock, X, Zap } from 'lucide-react'
import { Icon } from '@/components/ui/Icon'
import { cx, fmt } from '@/utils/format'

export interface Toast {
  id: number
  tone: 'xp' | 'gold' | 'arcane' | 'blood' | 'life' | 'ember'
  title: string
  text: string
  icon?: string
  xp?: number
  coins?: number
  boosted?: boolean
  duration?: number
}

const TONE: Record<Toast['tone'], string> = {
  xp: 'from-arcane/30 to-violet/20 ring-arcane/40',
  gold: 'from-gold/25 to-gold-deep/10 ring-gold/50',
  arcane: 'from-arcane/25 to-violet/10 ring-arcane/40',
  blood: 'from-blood/25 to-blood-deep/10 ring-blood/50',
  life: 'from-life/20 to-life/5 ring-life/40',
  ember: 'from-ember/25 to-ember/5 ring-ember/40',
}
const ICON_TONE: Record<Toast['tone'], string> = {
  xp: 'text-arcane-light', gold: 'text-gold', arcane: 'text-arcane-light', blood: 'text-blood', life: 'text-life', ember: 'text-ember',
}

export function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3 sm:items-end sm:pr-6" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cx(
            'pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-gradient-to-r bg-night/95 p-3 pr-2 shadow-2xl ring-1 backdrop-blur animate-rise',
            TONE[t.tone],
          )}
        >
          {t.tone === 'xp' ? (
            <div className="flex flex-1 items-center gap-4 pl-1">
              {!!t.xp && (
                <span className="flex items-center gap-1.5 text-base font-bold text-arcane-light">
                  <Sparkles size={18} /> +{fmt(t.xp)} XP
                  {t.boosted && <Zap size={14} className="text-gold" aria-label="XP Boost" />}
                </span>
              )}
              {!!t.coins && (
                <span className={cx('flex items-center gap-1.5 text-base font-bold', t.coins > 0 ? 'text-gold' : 'text-mist')}>
                  <Coins size={18} /> {t.coins > 0 ? '+' : ''}{fmt(t.coins)}
                </span>
              )}
            </div>
          ) : (
            <>
              <div className={cx('grid size-10 shrink-0 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10', ICON_TONE[t.tone])}>
                {t.icon === 'unlock' ? <Unlock size={20} className="animate-pop" /> : <Icon name={t.icon ?? 'sparkles'} size={20} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className={cx('text-[11px] font-bold uppercase tracking-wider', ICON_TONE[t.tone])}>{t.title}</p>
                <p className="truncate text-sm font-medium text-ink">{t.text}</p>
              </div>
            </>
          )}
          <button className="rounded-lg p-1 text-fog hover:text-ink" onClick={() => onDismiss(t.id)} aria-label="Fechar">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
