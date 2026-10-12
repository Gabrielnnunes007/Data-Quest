/**
 * Difficulty tier of each stage of the three core territories (SQL, Python,
 * Power BI). The other territories have no tier.
 *
 * In an initial stage, missions 4 and 5 (applied case and pitfalls) are bonus
 * missions: they pay XP and coins but do not gate the Modo Prova.
 */
export type Tier = 'inicial' | 'intermediario' | 'avancado'

export const TIERED_CAMPAIGNS = ['sql-kingdom', 'python-forest', 'powerbi-city'] as const

export const STAGE_TIERS: Record<string, Tier> = {
  'sql-select': 'inicial',
  'sql-filters': 'inicial',
  'sql-order-by': 'inicial',
  'sql-group-by': 'inicial',
  'sql-join': 'intermediario',
  'sql-case': 'intermediario',
  'sql-dates': 'intermediario',
  'sql-subqueries': 'intermediario',
  'sql-cte': 'intermediario',
  'sql-window-functions': 'avancado',
  'sql-business': 'avancado',
  'sql-final-boss': 'avancado',

  'py-basics': 'inicial',
  'py-dataframes': 'inicial',
  'py-filters': 'inicial',
  'py-sorting': 'inicial',
  'py-groupby': 'intermediario',
  'py-cleaning': 'intermediario',
  'py-merge': 'intermediario',
  'py-dates': 'intermediario',
  'py-reshape': 'avancado',
  'py-final': 'avancado',

  'pbi-model': 'inicial',
  'pbi-power-query': 'inicial',
  'pbi-dax-basics': 'inicial',
  'pbi-calculate': 'intermediario',
  'pbi-time': 'intermediario',
  'pbi-visuals': 'intermediario',
  'pbi-storytelling': 'avancado',
  'pbi-final': 'avancado',
}

/** Missions from this (0-based) index on are bonus missions in an initial stage. */
export const FIRST_OPTIONAL_MISSION_INDEX = 3

export function isOptionalMission(stageId: string, missionIndex: number): boolean {
  return STAGE_TIERS[stageId] === 'inicial' && missionIndex >= FIRST_OPTIONAL_MISSION_INDEX
}
