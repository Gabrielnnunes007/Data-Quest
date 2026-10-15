import { useMemo, useState } from 'react'
import { Gift } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import { Modal } from '@/components/ui/Modal'
import { RarityBadge, Spinner } from '@/components/ui/Misc'
import { SLOT_LABEL } from '@/lib/equipment'
import type { EquipmentSlot, InventoryItem } from '@/types/database'
import { HeroView } from './HeroView'
import { bodyFor } from './assets'
import { wornGear } from './gear'
import { usePose } from './poses'

/** Where a drop came from, from the loot source kind the server records. */
function lootSourceLabel(source: string): string {
  if (source === 'boss') return 'Espólio de um chefe'
  if (source === 'nightmare') return 'Espólio de um Pesadelo'
  if (source.startsWith('memory')) return 'Espólio da Memória'
  if (source.startsWith('achievement')) return 'Espólio de uma conquista'
  return 'Espólio de uma masmorra'
}

/**
 * The moment a new piece drops: the hero shows up already wearing it and
 * cheers. The item is in the bag already (the server granted it); equipping
 * is the player's choice, through the same equip_item as everywhere else.
 */
export function LootReveal({ item, source, onClose }: { item: InventoryItem; source: string; onClose: () => void }) {
  const { player, content, act } = useGame()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const slot = item.slot as EquipmentSlot
  const worn = player.equipment[slot] === item.id
  // Frozen at the moment of the drop, so equipping does not rebuild the scene.
  const [base] = useState(() => player.equipment)
  const { pieces } = useMemo(() => wornGear({ ...base, [slot]: item.id }, content.items), [base, slot, item.id, content.items])
  const avatar = player.profile.avatar
  const [pose] = usePose(player.profile.id, player.profile.level)

  async function equip() {
    setBusy(true)
    setError(null)
    try {
      await act(() => engine.equipItem(item.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Espólio encontrado!">
      <div className="-mx-5 sm:-mx-6">
        <HeroView pieces={pieces} body={bodyFor(avatar)} avatar={avatar} pose={pose} size="compact" cheerOnReady />
      </div>
      <div className="mt-3 space-y-2 text-center">
        <p className="flex items-center justify-center gap-2 text-xs text-fog"><Gift size={14} /> {lootSourceLabel(source)} · {SLOT_LABEL[slot]}</p>
        <p className="title-display text-lg font-bold">{item.name}</p>
        {item.rarity && <div className="flex justify-center"><RarityBadge rarity={item.rarity} /></div>}
        <p className="text-sm text-mist">{item.description}</p>
        <p className="text-xs text-fog">Já está na sua bolsa.</p>
        {error && <p className="text-sm text-ember">{error}</p>}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button className="btn btn-ghost" onClick={onClose}>Depois</button>
          <button className="btn btn-gold" onClick={() => (worn ? onClose() : void equip())} disabled={busy}>
            {busy && <Spinner />} {worn ? 'Equipado!' : 'Equipar agora'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
