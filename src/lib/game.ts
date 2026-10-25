import type { GameContent } from '@/services/content'
import type { PlayerState } from '@/services/player'
import type { Boss, Campaign, Mission, Stage, StageStatus, Title } from '@/types/database'

/** Mirror of private.level_for_xp: cumulative XP to reach level L = 50·L·(L−1). */
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1)
}

export function levelProgress(xpTotal: number, level: number) {
  const start = xpForLevel(level)
  const end = xpForLevel(level + 1)
  return { current: xpTotal - start, needed: end - start, pct: Math.min(100, ((xpTotal - start) / (end - start)) * 100) }
}

export function titleForLevel(titles: Title[], level: number): Title | undefined {
  return [...titles].reverse().find((t) => t.min_level <= level)
}

/** Rare title earned by beating every Nightmare boss, shown above the level title. */
export const LEGEND_TITLE = { achievementId: 'nightmare-legend', name: 'Lenda dos Dados' }

export function hasLegendTitle(player: PlayerState): boolean {
  return player.achievements.some((a) => a.achievement_id === LEGEND_TITLE.achievementId)
}

export function nextTitle(titles: Title[], level: number): Title | undefined {
  return titles.find((t) => t.min_level > level)
}

export function stageStatus(player: PlayerState, stage: Stage): StageStatus {
  return player.stageProgress.find((p) => p.stage_id === stage.id)?.status ?? 'locked'
}

export function stageMissions(content: GameContent, stageId: string): Mission[] {
  return content.missions.filter((m) => m.stage_id === stageId)
}

export function stageBoss(content: GameContent, stageId: string): Boss | undefined {
  return content.bosses.find((b) => b.stage_id === stageId && !b.requires_boss_id)
}

/** Optional Nightmare rematch of a stage's boss; it never gates progression. */
export function stageNightmare(content: GameContent, stageId: string): Boss | undefined {
  return content.bosses.find((b) => b.stage_id === stageId && !!b.requires_boss_id)
}

/** Missions that gate the Modo Prova; bonus missions (initial stages) do not. */
export function requiredMissions(content: GameContent, stageId: string): Mission[] {
  return stageMissions(content, stageId).filter((m) => !m.is_optional)
}

export type MissionStatus = 'locked' | 'available' | 'completed'

/** Mirror of submit_exercise: a bonus mission also waits for the bonus missions before it. */
export function missionStatus(content: GameContent, player: PlayerState, mission: Mission): MissionStatus {
  if (player.completedMissions.has(mission.id)) return 'completed'
  const stage = content.stages.find((s) => s.id === mission.stage_id)
  if (!stage || stageStatus(player, stage) === 'locked') return 'locked'
  const previousDone = stageMissions(content, mission.stage_id)
    .filter((m) => m.position < mission.position && (!m.is_optional || mission.is_optional))
    .every((m) => player.completedMissions.has(m.id))
  return previousDone ? 'available' : 'locked'
}

/** Questions drawn per Modo Prova attempt, out of the stage's bank. */
export function examDrawSize(content: GameContent, stageId: string): number {
  const bank = content.examQuestions.filter((q) => q.stage_id === stageId).length
  const perAttempt = content.config.exam_questions_per_attempt || bank
  return Math.min(perAttempt, bank)
}

/**
 * Progress of a stage as discrete steps: each mission, the exam and the boss.
 * Used for the progress bars on the map and the stage screen.
 */
export function stageProgressPct(content: GameContent, player: PlayerState, stage: Stage): number {
  const status = stageStatus(player, stage)
  if (status === 'completed') return 100
  if (status === 'locked') return 0
  // Bonus missions are extra credit: they do not count towards the stage's progress.
  const missions = requiredMissions(content, stage.id)
  const boss = stageBoss(content, stage.id)
  const total = missions.length + 1 + (boss ? 1 : 0)
  let done = missions.filter((m) => player.completedMissions.has(m.id)).length
  if (status === 'boss') done += 1
  if (boss) {
    const state = player.bosses.find((b) => b.boss_id === boss.id)
    if (state && status === 'boss') done += (boss.max_hp - state.hp) / boss.max_hp
  }
  return Math.round((done / total) * 100)
}

export function campaignStages(content: GameContent, campaignId: string): Stage[] {
  return content.stages.filter((s) => s.campaign_id === campaignId)
}

export function campaignProgressPct(content: GameContent, player: PlayerState, campaignId: string): number {
  const stages = campaignStages(content, campaignId).filter((s) => s.is_published)
  if (!stages.length) return 0
  return Math.round(stages.reduce((sum, s) => sum + stageProgressPct(content, player, s), 0) / stages.length)
}

/** The stage the player is currently working on (furthest unlocked, not completed). */
export function currentStage(content: GameContent, player: PlayerState, campaignId: string): Stage | undefined {
  const stages = campaignStages(content, campaignId).filter((s) => s.is_published)
  return stages.find((s) => {
    const st = stageStatus(player, s)
    return st !== 'locked' && st !== 'completed'
  }) ?? stages.filter((s) => stageStatus(player, s) === 'completed').at(-1)
}

/** Published campaigns that have playable stages, in map order. */
export function playableCampaigns(content: GameContent): Campaign[] {
  return content.campaigns.filter((c) => c.is_published && campaignStages(content, c.id).some((s) => s.is_published))
}

/**
 * The campaign the player is focused on: the one with the most recent stage
 * milestone (exam passed or stage completed) that is not finished yet,
 * falling back to the first unfinished campaign in map order.
 */
export function activeCampaign(content: GameContent, player: PlayerState): Campaign | undefined {
  const playable = playableCampaigns(content)
  const unfinished = playable.filter((c) => campaignProgressPct(content, player, c.id) < 100)
  const campaignOf = new Map(content.stages.map((s) => [s.id, s.campaign_id]))
  let latest: { id: string; at: string } | undefined
  for (const p of player.stageProgress) {
    const at = [p.completed_at, p.exam_passed_at].filter((x): x is string => !!x).sort().at(-1)
    const id = campaignOf.get(p.stage_id)
    if (!at || !id || !unfinished.some((c) => c.id === id)) continue
    if (!latest || at > latest.at) latest = { id, at }
  }
  return unfinished.find((c) => c.id === latest?.id) ?? unfinished[0] ?? playable[0]
}

/** Missions of a campaign in play order (stage position, then mission position). */
function campaignMissions(content: GameContent, campaignId: string): Mission[] {
  return campaignStages(content, campaignId)
    .filter((s) => s.is_published)
    .sort((a, b) => a.position - b.position)
    .flatMap((s) => content.missions.filter((m) => m.stage_id === s.id).sort((a, b) => a.position - b.position))
}

/** Next available mission: the focused campaign first, then the others in map order. */
export function nextMission(content: GameContent, player: PlayerState): Mission | undefined {
  const focus = activeCampaign(content, player)
  const order = [focus, ...playableCampaigns(content).filter((c) => c.id !== focus?.id)].filter((c) => c !== undefined)
  for (const c of order) {
    const m = campaignMissions(content, c.id).find((x) => !x.is_optional && missionStatus(content, player, x) === 'available')
    if (m) return m
  }
  return undefined
}

/** Next available mission of one campaign, in play order (optional missions skipped). */
export function nextMissionIn(content: GameContent, player: PlayerState, campaignId: string): Mission | undefined {
  return campaignMissions(content, campaignId).find((x) => !x.is_optional && missionStatus(content, player, x) === 'available')
}

/** Next boss not yet defeated: the focused campaign first, then the others. */
export function nextBoss(content: GameContent, player: PlayerState): Boss | undefined {
  const focus = activeCampaign(content, player)
  const order = [focus, ...playableCampaigns(content).filter((c) => c.id !== focus?.id)].filter((c) => c !== undefined)
  for (const c of order) {
    const stages = campaignStages(content, c.id).filter((s) => s.is_published).sort((a, b) => a.position - b.position)
    for (const st of stages) {
      const boss = stageBoss(content, st.id)
      if (boss && bossStatus(content, player, boss) !== 'defeated') return boss
    }
  }
  return undefined
}

export function bossStatus(content: GameContent, player: PlayerState, boss: Boss): 'locked' | 'available' | 'defeated' {
  const stage = content.stages.find((s) => s.id === boss.stage_id)
  if (!stage) return 'locked'
  const state = player.bosses.find((b) => b.boss_id === boss.id)
  if (state?.defeated_at) return 'defeated'
  if (boss.requires_boss_id) {
    const base = player.bosses.find((b) => b.boss_id === boss.requires_boss_id)
    return base?.defeated_at ? 'available' : 'locked'
  }
  const st = stageStatus(player, stage)
  return st === 'boss' || st === 'completed' ? 'available' : 'locked'
}

export function inventoryCount(player: PlayerState, itemId: string): number {
  return player.inventory.find((i) => i.item_id === itemId)?.quantity ?? 0
}

export function difficultyLabel(d: string): string {
  return d === 'hard' ? 'Difícil' : d === 'medium' ? 'Médio' : 'Fácil'
}

/**
 * Overall progress per area. Playable campaigns use campaign progress; areas
 * whose territory is not open yet use logged study hours against a target.
 */
export function subjectProgress(
  content: GameContent, player: PlayerState, minutesBySubject: Record<string, number>,
): { subjectId: string; name: string; color: string; pct: number; source: 'campaign' | 'hours' }[] {
  return content.subjects.map((s) => {
    const campaign = content.campaigns.find((c) => c.subject_id === s.id && c.is_published)
    if (campaign) {
      return { subjectId: s.id, name: s.name, color: s.color, pct: campaignProgressPct(content, player, campaign.id), source: 'campaign' as const }
    }
    const pct = Math.min(100, Math.round(((minutesBySubject[s.id] ?? 0) / (s.target_hours * 60)) * 100))
    return { subjectId: s.id, name: s.name, color: s.color, pct, source: 'hours' as const }
  })
}
