import type { EquipmentSlot, InventoryItem } from '@/types/database'
import type { ArmorShape, GearPiece, RelicShape, WeaponShape } from './scene'

/**
 * Turns the items the player is wearing into pieces the 3D hero can draw.
 * Nothing new is stored: the shape comes from the item's existing icon and
 * the colour from its rarity, so every one of the 48 pieces has a look.
 */
// The pack has no hammer: a hammer icon gets the two-handed axe.
const WEAPON: Record<string, WeaponShape> = { sword: 'sword', swords: 'greatsword', axe: 'axe', hammer: 'greataxe', wand: 'staff', target: 'crossbow' }
/** Where the icon is too generic, the item id decides. */
const WEAPON_BY_ID: Record<string, WeaponShape> = { 'arma-adaga-where': 'dagger', 'arma-faca-regex': 'dagger', 'arma-varinha-pandas': 'wand' }
const ARMOR: Record<string, ArmorShape> = { shirt: 'tunic', shield: 'plate', ghost: 'mantle', crown: 'regal' }
const ARMOR_BY_ID: Record<string, ArmorShape> = {
  'armadura-elmo-dashboard': 'spellblade', 'armadura-armadura-senior': 'warlord', 'armadura-colete-rest': 'hunter', 'armadura-capuz-ingles': 'spellblade',
}
const RELIC: Record<string, RelicShape> = { scroll: 'tome', book: 'tome' }

export function gearPiece(item: InventoryItem): GearPiece | null {
  if (!item.slot) return null
  const rarity = item.rarity ?? 'common'
  switch (item.slot) {
    case 'arma': return { slot: 'arma', shape: WEAPON_BY_ID[item.id] ?? WEAPON[item.icon] ?? 'sword', rarity }
    case 'armadura': return { slot: 'armadura', shape: ARMOR_BY_ID[item.id] ?? ARMOR[item.icon] ?? 'tunic', rarity }
    case 'botas': return { slot: 'botas', rarity }
    case 'anel': return { slot: 'anel', rarity }
    case 'amuleto': return { slot: 'amuleto', rarity }
    case 'reliquia': return { slot: 'reliquia', shape: RELIC[item.icon] ?? 'crystal', rarity }
  }
}

/** The equipped items (slot → item id) as drawable pieces, plus a stable key for React. */
export function wornGear(equipment: Partial<Record<EquipmentSlot, string>>, items: InventoryItem[]): { pieces: GearPiece[]; key: string } {
  const pieces: GearPiece[] = []
  const ids: string[] = []
  for (const [slot, id] of Object.entries(equipment)) {
    const item = items.find((i) => i.id === id)
    const piece = item ? gearPiece(item) : null
    if (piece) {
      pieces.push(piece)
      ids.push(`${slot}:${id}`)
    }
  }
  return { pieces, key: ids.sort().join('|') }
}
