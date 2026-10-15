import { useMemo, useState } from 'react'
import { Shirt } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { Modal } from '@/components/ui/Modal'
import { RarityBadge } from '@/components/ui/Misc'
import type { EquipmentSlot, InventoryItem } from '@/types/database'
import { HeroView } from './HeroView'
import { bodyFor } from './assets'
import { wornGear } from './gear'
import { usePose } from './poses'

/**
 * "Provador": shows the hero wearing `item` over the current equipment.
 * Only a preview: nothing is bought or equipped.
 */
export function TryOnButton({ item, className }: { item: InventoryItem; className?: string }) {
  const [open, setOpen] = useState(false)
  if (!item.slot) return null
  return (
    <>
      <button type="button" className={className ?? 'btn btn-ghost btn-sm'} onClick={() => setOpen(true)} aria-label={`Experimentar ${item.name}`}>
        <Shirt size={14} /> Experimentar
      </button>
      {open && <TryOnModal item={item} onClose={() => setOpen(false)} />}
    </>
  )
}

function TryOnModal({ item, onClose }: { item: InventoryItem; onClose: () => void }) {
  const { player, content } = useGame()
  const { pieces } = useMemo(
    () => wornGear({ ...player.equipment, [item.slot as EquipmentSlot]: item.id }, content.items),
    [player.equipment, content.items, item],
  )
  const avatar = player.profile.avatar
  const [pose] = usePose(player.profile.id, player.profile.level)
  return (
    <Modal open onClose={onClose} title="Provador">
      <div className="-mx-5 sm:-mx-6">
        <HeroView pieces={pieces} body={bodyFor(avatar)} avatar={avatar} pose={pose} size="compact" />
      </div>
      <div className="mt-3 text-center">
        <p className="font-semibold">{item.name}</p>
        {item.rarity && <div className="mt-1 flex justify-center"><RarityBadge rarity={item.rarity} /></div>}
        <p className="mt-2 text-xs text-fog">Só uma prévia: nada é comprado nem equipado.</p>
      </div>
    </Modal>
  )
}
