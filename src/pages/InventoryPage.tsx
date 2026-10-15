import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import { Icon } from '@/components/ui/Icon'
import { ErrorNote, RarityBadge, Spinner } from '@/components/ui/Misc'
import { RARITY_CLASS, RARITY_ORDER, SLOTS } from '@/lib/equipment'
import type { EquipmentSlot } from '@/types/database'
import { inventoryCount } from '@/lib/game'
import { cx, fmtDateTime } from '@/utils/format'
import { PageTitle } from '@/components/ui/PageTitle'
import { TryOnButton } from '@/features/character3d/TryOnButton'

export default function InventoryPage() {
  const { content, player, act } = useGame()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<'consumables' | 'equipment' | 'collection'>('consumables')
  const [slot, setSlot] = useState<EquipmentSlot | 'all'>('all')
  const boostUntil = player.profile.xp_boost_until && new Date(player.profile.xp_boost_until) > new Date() ? player.profile.xp_boost_until : null

  async function equip(id: string, worn: boolean, itemSlot: string) {
    setBusy(true)
    setError(null)
    try {
      await act(() => (worn ? engine.unequipItem(itemSlot) : engine.equipItem(id)))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const gear = content.items
    .filter((i) => i.slot && (slot === 'all' || i.slot === slot))
    .sort((a, b) => RARITY_ORDER.indexOf(a.rarity ?? 'common') - RARITY_ORDER.indexOf(b.rarity ?? 'common'))
  const allGear = content.items.filter((i) => i.slot)
  const ownedGear = allGear.filter((i) => inventoryCount(player, i.id) > 0)
  const hasGear = allGear.length > 0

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
      <PageTitle section="Inventário" title="Bolsa do aventureiro">
        <Link to="/loja" className="btn btn-ghost btn-sm">Comprar itens</Link>
      </PageTitle>

      {boostUntil && (
        <div className="panel panel-gold flex items-center gap-3 p-4">
          <Zap className="text-gold" />
          <p className="text-sm">XP Boost ativo até <span className="font-semibold">{fmtDateTime(boostUntil)}</span>.</p>
        </div>
      )}
      {error && <ErrorNote message={error} />}

      {hasGear && (
        <div className="flex gap-2 overflow-x-auto" role="tablist">
          {([['consumables', 'Consumíveis'], ['equipment', 'Equipamentos'], ['collection', `Coleção ${ownedGear.length}/${allGear.length}`]] as const).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx('btn btn-sm shrink-0', tab === k ? 'btn-primary' : 'btn-ghost')}>{label}</button>
          ))}
        </div>
      )}

      {hasGear && tab !== 'consumables' && (
        <div className="flex flex-wrap gap-2">
          {tab === 'equipment' && ([{ key: 'all', label: 'Todos' }, ...SLOTS] as { key: EquipmentSlot | 'all'; label: string }[]).map((s) => (
            <button key={s.key} onClick={() => setSlot(s.key)} className={cx('rounded-full px-3 py-1 text-xs ring-1', slot === s.key ? 'bg-arcane/20 ring-arcane/60' : 'ring-white/10 text-mist')}>{s.label}</button>
          ))}
        </div>
      )}

      {tab === 'equipment' && hasGear && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {gear.filter((i) => inventoryCount(player, i.id) > 0).map((item) => {
            const worn = player.equipment[item.slot as EquipmentSlot] === item.id
            return (
              <div key={item.id} className={cx('panel flex flex-col gap-3 p-4 ring-1', item.rarity && RARITY_CLASS[item.rarity].ring)}>
                <div className="flex items-center gap-3">
                  <Icon name={item.icon} size={26} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.name}</p>
                    <div className="mt-1 flex items-center gap-2">{item.rarity && <RarityBadge rarity={item.rarity} />}<span className="text-xs text-fog">{SLOTS.find((s) => s.key === item.slot)?.label}</span></div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {worn ? <span className="grid place-items-center text-xs text-life">Equipado</span> : <TryOnButton item={item} />}
                  <button className={cx('btn btn-sm', worn ? 'btn-ghost' : 'btn-primary')} disabled={busy} onClick={() => void equip(item.id, worn, item.slot as string)}>{worn ? 'Tirar' : 'Equipar'}</button>
                </div>
              </div>
            )
          })}
          {gear.every((i) => inventoryCount(player, i.id) === 0) && <p className="text-sm text-mist">Nenhuma peça aqui ainda. Veja a loja ou derrote chefes para achar espólios.</p>}
        </div>
      )}

      {tab === 'collection' && hasGear && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {allGear.map((item) => {
            const have = inventoryCount(player, item.id) > 0
            const hidden = !have && item.obtain === 'loot'
            return (
              <div key={item.id} className={cx('panel flex min-w-0 flex-col items-center gap-1 p-3 text-center', !have && 'opacity-50')}>
                <Icon name={hidden ? 'lock' : item.icon} size={24} />
                <p className="w-full truncate text-sm font-semibold">{hidden ? 'Ainda não encontrado' : item.name}</p>
                {item.rarity && <RarityBadge rarity={item.rarity} />}
                <p className="text-[11px] text-fog">{have ? 'Na bolsa' : item.obtain === 'loot' ? 'Só em espólios' : 'Na loja'}</p>
              </div>
            )
          })}
        </div>
      )}

      <div className={cx('grid gap-4 sm:grid-cols-3', tab !== 'consumables' && hasGear && 'hidden')}>
        {content.items.filter((i) => !i.slot).map((item) => {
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
