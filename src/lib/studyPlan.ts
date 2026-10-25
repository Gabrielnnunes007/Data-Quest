import { weekdayMon0 } from './dates'

/**
 * Plano do dia: how many minutes the player wants to give each kind of study
 * today. Each block is filled by the minutes the app measures on its screens
 * (study_minutes.activity + subject), so the plan ticks itself.
 */
export type BlockKey = 'review' | 'daily' | 'english' | 'campaign' | 'mock'
export type Plan = Partial<Record<BlockKey, number>>
export type Place = 'pausas' | 'casa'

export interface BlockDef {
  key: BlockKey
  label: string
  hint: string
  place: Place
}

/** In the order they are shown: work breaks first, the focused block at home last. */
export const BLOCKS: BlockDef[] = [
  { key: 'review', label: 'Grimório', hint: 'Revisões do dia e Chefe da Memória', place: 'pausas' },
  { key: 'daily', label: 'Desafio Diário', hint: 'Um exercício por dia', place: 'pausas' },
  { key: 'english', label: 'Inglês', hint: 'Missões do English World', place: 'pausas' },
  { key: 'mock', label: 'Simulado', hint: 'Prova cronometrada', place: 'casa' },
  { key: 'campaign', label: 'Campanha', hint: 'Fase nova: missões, provas e chefes', place: 'casa' },
]

export const PLACE_LABEL: Record<Place, string> = { pausas: 'Nas pausas', casa: 'Bloco focado' }

/** The plan agreed with the mentor: 2h on weekdays, a longer campaign block on weekends. */
export const DEFAULT_PLAN: { weekday: Plan; weekend: Plan } = {
  weekday: { review: 25, daily: 15, english: 20, campaign: 60 },
  weekend: { review: 20, campaign: 90, mock: 30 },
}

export const MAX_BLOCK_MINUTES = 240

const CAMPAIGN_ACTIVITIES = new Set(['mission', 'exam', 'boss', 'drill'])

/** Which block a measured minute belongs to (null: it counts for the total only). */
export function blockOf(activity: string, subjectId: string | null): BlockKey | null {
  if (activity === 'review') return 'review'
  if (activity === 'daily') return 'daily'
  if (activity === 'mock') return 'mock'
  if (CAMPAIGN_ACTIVITIES.has(activity)) return subjectId === 'english' ? 'english' : 'campaign'
  return null
}

export interface MinuteRow { activity: string; subject_id: string | null }

/** Minutes measured today per block, plus the total (every measured minute counts once). */
export function minutesByBlock(rows: MinuteRow[]): { byBlock: Record<BlockKey, number>; total: number } {
  const byBlock: Record<BlockKey, number> = { review: 0, daily: 0, english: 0, campaign: 0, mock: 0 }
  for (const r of rows) {
    const b = blockOf(r.activity, r.subject_id)
    if (b) byBlock[b] += 1
  }
  return { byBlock, total: rows.length }
}

export function isWeekend(day: string): boolean {
  return weekdayMon0(day) >= 5
}

/** Keeps known blocks with whole minutes between 0 and the cap (what the database also enforces). */
export function cleanPlan(plan: Plan): Plan {
  const out: Plan = {}
  for (const b of BLOCKS) {
    const v = plan[b.key]
    if (v === undefined || !Number.isFinite(v)) continue
    out[b.key] = Math.min(MAX_BLOCK_MINUTES, Math.max(0, Math.round(v)))
  }
  return out
}

export function planTotal(plan: Plan): number {
  return BLOCKS.reduce((s, b) => s + (plan[b.key] ?? 0), 0)
}
