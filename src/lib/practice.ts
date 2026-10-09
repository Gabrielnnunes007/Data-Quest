import type { Drill, DrillStep } from '@/types/database'
import type { PlayerState } from '@/services/player'

/** A drill opens once the stage that teaches its subject is completed. */
export function drillUnlocked(drill: Drill, player: Pick<PlayerState, 'stageProgress'>): boolean {
  if (!drill.requires_stage_id) return true
  return player.stageProgress.some((p) => p.stage_id === drill.requires_stage_id && p.status === 'completed')
}

/** Index of the furthest step the player can open: the first one not solved yet (or the last, when all are). */
export function reachableStepIndex(steps: DrillStep[], solved: Set<string>): number {
  const idx = steps.findIndex((s) => !solved.has(s.id))
  return idx === -1 ? steps.length - 1 : idx
}

/** Where a visit starts: the pending step, or the beginning when the drill is done (replay). */
export function startStepIndex(steps: DrillStep[], solved: Set<string>): number {
  const idx = steps.findIndex((s) => !solved.has(s.id))
  return idx === -1 ? 0 : idx
}
