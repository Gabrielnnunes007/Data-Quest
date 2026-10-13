import { useState } from 'react'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import { Icon } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { ErrorNote, RarityBadge, Spinner } from '@/components/ui/Misc'
import { RARITY_CLASS, SLOTS } from '@/lib/equipment'
import { inventoryCount } from '@/lib/game'
import { cx } from '@/utils/format'
import type { EquipmentSlot } from '@/types/database'

/** The six slots of the character. Equipment is cosmetic: it changes how the hero looks, never the rules. */
export function EquipmentPanel() {
  const { content, player, act } = useGame()
  const [open, setOpen] = useState<EquipmentSlot | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const worn = player.equipment
  const owned = (slot: EquipmentSlot) => content.items.filter((i) => i.slot === slot && inventoryCount(player, i.id) > 0)

  async function run(action: () => ReturnType<typeof engine.equipItem>) {
    setBusy(true)
    setError(null)
    try {
      await act(action)
      setOpen(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel p-5">
      <p className="eyebrow mb-3">Equipamento</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SLOTS.map((s) => {
          const item = content.items.find((i) => i.id === worn[s.key])
          const rc = item?.rarity ? RARITY_CLASS[item.rarity] : null
          return (
            <button key={s.key} type="button" onClick={() => { setError(null); setOpen(s.key) }}
              className={cx('flex min-w-0 flex-col items-center gap-1.5 rounded-xl p-3 text-center ring-1 transition hover:bg-white/5', rc ? `${rc.ring} ${rc.bg}` : 'bg-void/30 ring-white/10')}>
              <span className={cx('grid size-12 place-items-center rounded-xl', rc ? rc.text : 'text-fog')}>
                <Icon name={item?.icon ?? 'circle-dot'} size={26} />
              </span>
              <span className="text-[11px] uppercase tracking-wider text-fog">{s.label}</span>
              <span className="w-full truncate text-sm font-semibold">{item?.name ?? 'Vazio'}</span>
            </button>
          )
        })}
      </div>

      <Modal open={open !== null} onClose={() => setOpen(null)} title={open ? SLOTS.find((s) => s.key === open)?.label : undefined}>
        {open && (
          <div className="space-y-3">
            {error && <ErrorNote message={error} />}
            {owned(open).length === 0 && <p className="text-sm text-mist">Você ainda não tem peças para este espaço. Compre na loja ou ache em chefes e conquistas.</p>}
            {owned(open).map((i) => (
              <div key={i.id} className={cx('flex items-center gap-3 rounded-xl p-3 ring-1', i.rarity ? `${RARITY_CLASS[i.rarity].ring} ${RARITY_CLASS[i.rarity].bg}` : 'ring-white/10')}>
                <Icon name={i.icon} size={24} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{i.name}</p>
                  {i.rarity && <RarityBadge rarity={i.rarity} />}
                </div>
                {worn[open] === i.id
                  ? <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void run(() => engine.unequipItem(open))}>{busy ? <Spinner /> : 'Tirar'}</button>
                  : <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => void run(() => engine.equipItem(i.id))}>{busy ? <Spinner /> : 'Equipar'}</button>}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </section>
  )
}
