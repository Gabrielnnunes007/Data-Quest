import type { TerritoryKey } from '@/components/art/TerritoryArt'

/**
 * Presentation-only metadata for the DATA REALM map (positions, colors).
 * Names, narrative and publication status come from the `campaigns` table.
 */
export interface TerritoryMeta {
  id: TerritoryKey
  /** Position on the desktop map, in % of the map canvas. */
  x: number
  y: number
  color: string
}

export const REALM: TerritoryMeta[] = [
  { id: 'sql-kingdom', x: 14, y: 22, color: '#7c8cff' },
  { id: 'python-forest', x: 46, y: 14, color: '#3fd68f' },
  { id: 'powerbi-city', x: 80, y: 22, color: '#f5c542' },
  { id: 'project-realm', x: 18, y: 66, color: '#c58bff' },
  { id: 'english-world', x: 50, y: 58, color: '#ff6fb5' },
  { id: 'career-realm', x: 80, y: 66, color: '#ff8a4c' },
]

export const FINAL_DESTINATION: TerritoryMeta = { id: 'first-data-job', x: 50, y: 92, color: '#ffd76a' }

/** Path drawn between territories on the map (ids in travel order). */
export const REALM_PATH: TerritoryKey[] = [
  'sql-kingdom', 'python-forest', 'powerbi-city', 'career-realm', 'english-world', 'project-realm', 'first-data-job',
]

export function territoryMeta(id: string): TerritoryMeta | undefined {
  return [...REALM, FINAL_DESTINATION].find((t) => t.id === id)
}

/**
 * The road to FIRST DATA JOB: the final guardian of every territory. The
 * destination opens when all of them are defeated (achievement `final-boss`).
 */
export const FINAL_GAUNTLET = [
  { label: 'SQL Boss', territory: 'sql-kingdom', bossIds: ['the-sovereign'] },
  { label: 'Python Boss', territory: 'python-forest', bossIds: ['python-final-boss'] },
  { label: 'Power BI Boss', territory: 'powerbi-city', bossIds: ['powerbi-final-boss'] },
  { label: 'Portfolio Boss', territory: 'project-realm', bossIds: ['portfolio-boss'] },
  { label: 'Project Boss', territory: 'project-realm', bossIds: ['project-final-boss'] },
  { label: 'Interview Boss', territory: 'english-world', bossIds: ['interview-boss'] },
  { label: 'Career Boss', territory: 'career-realm', bossIds: ['career-final-boss'] },
] as const

/** Every boss id the final destination requires. */
export const FINAL_BOSS_IDS: string[] = FINAL_GAUNTLET.flatMap((g) => [...g.bossIds])
