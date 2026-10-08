import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import { Icon } from '@/components/ui/Icon'
import { ErrorNote, Spinner } from '@/components/ui/Misc'
import { inventoryCount } from '@/lib/game'
import { cx, fmtDateTime } from '@/utils/format'

export default function InventoryPage() {
  const { content, player, act } = useGame()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const boostUntil = player.profile.xp_boost_until && new Date(player.profile.xp_boost_until) > new Date() ? player.profile.xp_boost_until : null

  async function activate(id: string) {
    setBusy(true)
    setError(null)
    try {
      await act(() => engine.useItem(id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Inventário</p>
          <h1 className="title-display text-2xl font-bold sm:text-3xl">Bolsa do aventureiro</h1>
        </div>
        <Link to="/loja" className="btn btn-ghost btn-sm">Comprar itens</Link>
      </header>

      {boostUntil && (
        <div className="panel panel-gold flex items-center gap-3 p-4">
          <Zap className="text-gold" />
          <p className="text-sm">XP Boost ativo até <span className="font-semibold">{fmtDateTime(boostUntil)}</span>.</p>
        </div>
      )}
      {error && <ErrorNote message={error} />}

      <div className="grid gap-4 sm:grid-cols-3">
        {content.items.map((item) => {
          const qty = inventoryCount(player, item.id)
          return (
            <div key={item.id} className={cx('panel flex flex-col p-5', qty === 0 && 'opacity-60')}>
              <div className="flex items-center gap-3">
                <span className="relative grid size-14 place-items-center rounded-2xl bg-arcane/10 text-arcane-light ring-1 ring-arcane/30">
                  <Icon name={item.icon} size={26} />
                  <span className="absolute -bottom-1.5 -right-1.5 grid min-w-6 place-items-center rounded-full bg-gold px-1.5 text-xs font-bold text-[#2a1a00] ring-2 ring-abyss">{qty}</span>
                </span>
                <p className="title-display font-bold">{item.name}</p>
              </div>
              <p className="mt-3 text-sm text-mist">{item.description}</p>
              {item.effect.kind === 'xp_boost' ? (
                <button className="btn btn-gold btn-sm mt-4" disabled={qty === 0 || busy} onClick={() => void activate(item.id)}>
                  {busy ? <Spinner /> : <Zap size={14} />} Ativar
                </button>
              ) : (
                <p className="mt-4 text-xs text-fog">{item.effect.kind === 'streak_shield' ? 'Usado automaticamente quando você perde um dia.' : 'Use na tela de batalha, no painel de dicas.'}</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
