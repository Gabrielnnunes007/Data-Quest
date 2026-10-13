import type { EquipmentSlot, InventoryItem, Rarity } from '@/types/database'

/** The six slots of the Personagem, in the order they are shown. */
export const SLOTS: { key: EquipmentSlot; label: string; hint: string }[] = [
  { key: 'arma', label: 'Arma', hint: 'Sua ferramenta principal' },
  { key: 'armadura', label: 'Armadura', hint: 'Proteção do aventureiro' },
  { key: 'botas', label: 'Botas', hint: 'Para a longa trilha' },
  { key: 'anel', label: 'Anel', hint: 'Um símbolo no dedo' },
  { key: 'amuleto', label: 'Amuleto', hint: 'Sorte e identidade' },
  { key: 'reliquia', label: 'Relíquia', hint: 'Um tesouro do reino' },
]

export const SLOT_LABEL: Record<EquipmentSlot, string> = Object.fromEntries(SLOTS.map((s) => [s.key, s.label])) as Record<EquipmentSlot, string>

export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary']

export const RARITY_LABEL: Record<Rarity, string> = { common: 'Comum', rare: 'Rara', epic: 'Épica', legendary: 'Lendária' }

/** Tailwind classes per rarity: a frame, a text colour and a soft background. */
export const RARITY_CLASS: Record<Rarity, { ring: string; text: string; bg: string }> = {
  common: { ring: 'ring-white/20', text: 'text-mist', bg: 'bg-white/5' },
  rare: { ring: 'ring-arcane/60', text: 'text-arcane-light', bg: 'bg-arcane/10' },
  epic: { ring: 'ring-violet/70', text: 'text-violet', bg: 'bg-violet/10' },
  legendary: { ring: 'ring-gold/70', text: 'text-gold', bg: 'bg-gold/10' },
}

export function isEquipment(item: InventoryItem): boolean {
  return !!item.slot
}

/** The best rarity the character is wearing: it colours the avatar frame. */
export function bestRarity(items: (InventoryItem | undefined)[]): Rarity | null {
  let best = -1
  for (const it of items) {
    const i = it?.rarity ? RARITY_ORDER.indexOf(it.rarity) : -1
    if (i > best) best = i
  }
  return best < 0 ? null : RARITY_ORDER[best]
}
