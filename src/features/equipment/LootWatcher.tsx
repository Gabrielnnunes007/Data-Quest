import { useEffect, useRef, useState } from 'react'
import { useGame } from '@/features/game/GameProvider'
import { useGameEvents } from '@/features/events/EventsProvider'
import { engine } from '@/services/engine'
import { LootReveal } from '@/features/character3d/LootReveal'
import type { InventoryItem } from '@/types/database'

/**
 * Announces drops. Loot is attached to bosses, memory battles and achievements
 * by database triggers, so the client asks for unseen drops whenever the
 * player state refreshes. Before migration 0013 the call fails and nothing shows.
 *
 * A new piece of equipment opens the reveal (the hero wearing it); the rest of
 * the drops, and repeated pieces paid back in coins, are toasts.
 */
export function LootWatcher() {
  const { player, content } = useGame()
  const { notify } = useGameEvents()
  const running = useRef(false)
  const [reveal, setReveal] = useState<{ item: InventoryItem; source: string } | null>(null)

  useEffect(() => {
    if (running.current) return
    running.current = true
    engine.getNewLoot()
      .then((drops) => {
        let revealed = false
        for (const d of drops) {
          const item = content.items.find((i) => i.id === d.item_id)
          if (!item) continue
          if (d.duplicate_coins > 0) {
            notify({ tone: 'gold', icon: item.icon, title: 'Espólio repetido', text: `${item.name}: +${d.duplicate_coins} moedas`, duration: 6000 })
          } else if (!revealed && item.slot) {
            revealed = true
            setReveal({ item, source: d.source })
          } else {
            notify({ tone: 'gold', icon: item.icon, title: 'Espólio encontrado', text: `${item.name} foi para a sua bolsa.`, duration: 7000 })
          }
        }
      })
      .catch(() => { /* migration 0013 not applied yet */ })
      .finally(() => { running.current = false })
  }, [player, content, notify])

  return reveal ? <LootReveal item={reveal.item} source={reveal.source} onClose={() => setReveal(null)} /> : null
}
