import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { ContentExtra } from '../extra/apply.ts'
import { buildStage, type Insertions, type NewStage } from './helpers.ts'

/**
 * Etapa 5 of the Especificação Mestra: new stages in the middle of the SQL,
 * Python and Power BI tracks, new missions for advanced stages and one more
 * exercise per intermediate/advanced mission. New ids only; nothing existing
 * is renamed or removed.
 *
 * Each new stage lives in content/expansion/<stage-id>.ts (default export: a
 * NewStage); each campaign's additions to existing stages in
 * content/expansion/ext-<campaign>.ts (default export: a ContentExtra).
 */
const PLAN: Record<string, { after: string; id: string }[]> = {
  'sql-kingdom': [
    { after: 'sql-order-by', id: 'sql-text' },
    { after: 'sql-join', id: 'sql-multi-join' },
    { after: 'sql-case', id: 'sql-conditional-agg' },
    { after: 'sql-subqueries', id: 'sql-exists' },
    { after: 'sql-exists', id: 'sql-sets' },
    { after: 'sql-cte', id: 'sql-validation' },
    { after: 'sql-window-functions', id: 'sql-window-frames' },
    { after: 'sql-window-frames', id: 'sql-cohorts' },
    { after: 'sql-cohorts', id: 'sql-dirty-data' },
    { after: 'sql-dirty-data', id: 'sql-investigation' },
  ],
  'python-forest': [
    { after: 'py-basics', id: 'py-loops' },
    { after: 'py-loops', id: 'py-functions' },
    { after: 'py-dates', id: 'py-io' },
    { after: 'py-io', id: 'py-exceptions' },
    { after: 'py-exceptions', id: 'py-apply' },
    { after: 'py-reshape', id: 'py-eda' },
    { after: 'py-eda', id: 'py-debug' },
    { after: 'py-debug', id: 'py-dirty' },
    { after: 'py-dirty', id: 'py-pipeline' },
  ],
  'powerbi-city': [
    { after: 'pbi-dax-basics', id: 'pbi-relationships' },
    { after: 'pbi-calculate', id: 'pbi-context' },
    { after: 'pbi-time', id: 'pbi-pq-advanced' },
    { after: 'pbi-visuals', id: 'pbi-unexpected' },
    { after: 'pbi-unexpected', id: 'pbi-requirements' },
  ],
}

const EXT_FILE: Record<string, string> = { 'sql-kingdom': 'ext-sql', 'python-forest': 'ext-python', 'powerbi-city': 'ext-powerbi' }

/** Loads a module of this folder if it exists (stages are written one at a time). */
async function load<T>(name: string): Promise<T | null> {
  const url = new URL(`./${name}.ts`, import.meta.url)
  if (!existsSync(fileURLToPath(url))) return null
  return (await import(url.href)).default as T
}

// While authoring: DQ_EXPANSION_ONLY=a,b loads only those new stages (and no ext-* file unless listed),
// so one author's half-written file never breaks another author's validation.
const ONLY = process.env.DQ_EXPANSION_ONLY?.split(',').map((x) => x.trim()).filter(Boolean)

export const insertions: Record<string, Insertions> = {}
export const extensions: Record<string, ContentExtra[]> = {}
for (const [campaign, plan] of Object.entries(PLAN)) {
  insertions[campaign] = []
  for (const { after, id } of plan) {
    if (ONLY && !ONLY.includes(id)) continue
    const def = await load<NewStage>(id)
    if (!def) continue
    if (def.id !== id) throw new Error(`expansion/${id}.ts: stage id must be ${id}`)
    // A stage whose predecessor was not written yet goes after the nearest one that exists.
    const present = (s: string) => insertions[campaign].some((x) => x.stage.id === s) || !PLAN[campaign].some((p) => p.id === s)
    let anchor = after
    while (!present(anchor)) anchor = PLAN[campaign].find((p) => p.id === anchor)!.after
    insertions[campaign].push({ after: anchor, stage: buildStage(def) })
  }
  const ext = ONLY && !ONLY.includes(EXT_FILE[campaign]) ? null : await load<ContentExtra>(EXT_FILE[campaign])
  extensions[campaign] = ext ? [ext] : []
}
