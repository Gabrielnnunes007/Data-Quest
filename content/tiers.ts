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
  'sql-text': 'inicial',
  'sql-group-by': 'inicial',
  'sql-join': 'intermediario',
  'sql-multi-join': 'intermediario',
  'sql-case': 'intermediario',
  'sql-conditional-agg': 'intermediario',
  'sql-dates': 'intermediario',
  'sql-subqueries': 'intermediario',
  'sql-exists': 'intermediario',
  'sql-sets': 'intermediario',
  'sql-cte': 'intermediario',
  'sql-validation': 'intermediario',
  'sql-window-functions': 'avancado',
  'sql-window-frames': 'avancado',
  'sql-cohorts': 'avancado',
  'sql-dirty-data': 'avancado',
  'sql-investigation': 'avancado',
  'sql-business': 'avancado',
  'sql-final-boss': 'avancado',

  'py-basics': 'inicial',
  'py-loops': 'inicial',
  'py-functions': 'inicial',
  'py-dataframes': 'inicial',
  'py-filters': 'inicial',
  'py-sorting': 'inicial',
  'py-groupby': 'intermediario',
  'py-cleaning': 'intermediario',
  'py-merge': 'intermediario',
  'py-dates': 'intermediario',
  'py-io': 'intermediario',
  'py-exceptions': 'intermediario',
  'py-apply': 'intermediario',
  'py-reshape': 'avancado',
  'py-eda': 'avancado',
  'py-debug': 'avancado',
  'py-dirty': 'avancado',
  'py-pipeline': 'avancado',
  'py-final': 'avancado',

  'pbi-model': 'inicial',
  'pbi-power-query': 'inicial',
  'pbi-dax-basics': 'inicial',
  'pbi-relationships': 'intermediario',
  'pbi-calculate': 'intermediario',
  'pbi-context': 'intermediario',
  'pbi-time': 'intermediario',
  'pbi-pq-advanced': 'intermediario',
  'pbi-visuals': 'intermediario',
  'pbi-unexpected': 'avancado',
  'pbi-requirements': 'avancado',
  'pbi-storytelling': 'avancado',
  'pbi-final': 'avancado',
}

/** Missions from this (0-based) index on are bonus missions in an initial stage. */
export const FIRST_OPTIONAL_MISSION_INDEX = 3

export function isOptionalMission(stageId: string, missionIndex: number): boolean {
  return STAGE_TIERS[stageId] === 'inicial' && missionIndex >= FIRST_OPTIONAL_MISSION_INDEX
}
