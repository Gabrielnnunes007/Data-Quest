import { useEffect, useMemo, useState } from 'react'
import { PartyPopper } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { HeroView } from './HeroView'
import { bodyFor } from './assets'
import { wornGear } from './gear'
import { usePose } from './poses'

/** What the hero last "saw" on this device: missions done, streak and bosses beaten. */
interface Seen { missions: number; streak: number; bosses: number }

const seenKey = (userId: string) => `dq:hero-seen:${userId}`

function readSeen(userId: string): Seen | null {
  try {
    const raw = localStorage.getItem(seenKey(userId))
    return raw ? (JSON.parse(raw) as Seen) : null
  } catch {
    return null
  }
}

function writeSeen(userId: string, seen: Seen) {
  try {
    localStorage.setItem(seenKey(userId), JSON.stringify(seen))
  } catch {
    // Storage blocked: the hero just will not remember this visit.
  }
}

/** "Desde a sua última visita: 2 missões, 1 chefe" — or null when nothing grew. */
function progressSince(before: Seen | null, now: Seen): string | null {
  if (!before) return null
  const parts: string[] = []
  const missions = now.missions - before.missions
  const bosses = now.bosses - before.bosses
  if (missions > 0) parts.push(`${missions} ${missions === 1 ? 'missão concluída' : 'missões concluídas'}`)
  if (bosses > 0) parts.push(`${bosses} ${bosses === 1 ? 'chefe derrotado' : 'chefes derrotados'}`)
  if (now.streak > before.streak && now.streak > 1) parts.push(`ofensiva de ${now.streak} dias`)
  return parts.length ? parts.join(' · ') : null
}

/**
 * The hero on the home screen. It celebrates when the player made progress
 * since the last visit on this device, so studying is what makes it cheer.
 */
export function HomeHero() {
  const { player, content } = useGame()
  const { pieces } = useMemo(() => wornGear(player.equipment, content.items), [player.equipment, content.items])
  const userId = player.profile.id
  const [pose] = usePose(userId, player.profile.level)
  const now: Seen = {
    missions: player.completedMissions.size,
    streak: player.streak.current_streak,
    bosses: player.bosses.filter((b) => b.defeated_at).length,
  }
  // Decided once per visit, so a later refresh does not take the celebration away.
  const [news] = useState(() => progressSince(readSeen(userId), now))

  useEffect(() => {
    writeSeen(userId, now)
  }, [userId, now.missions, now.streak, now.bosses]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <HeroView pieces={pieces} body={bodyFor(player.profile.avatar)} avatar={player.profile.avatar} pose={pose} size="mini" cheerOnReady={!!news} />
      {news && (
        <p className="mt-1 flex items-start justify-center gap-1.5 px-2 text-center text-xs text-gold">
          <PartyPopper size={14} className="mt-px shrink-0" /> <span>Desde a sua última visita: {news}</span>
        </p>
      )}
    </div>
  )
}
