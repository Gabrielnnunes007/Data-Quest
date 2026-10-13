/**
 * Builds supabase/seed.sql from the authoring files in /content.
 *
 * For every SQL/Python exercise and boss objective it runs the reference
 * solution (SQL in PGlite, Python in Pyodide - the same engines the browser
 * uses), validates the result and stores only its fingerprint. Choice and
 * typed answers are stored as hashes too. Run with: npm run content:build
 *
 * Python needs Pyodide's pandas package: by default it is downloaded from the
 * Pyodide CDN; set PYODIDE_INDEX_URL to a local Pyodide folder to work offline.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { loadPyodide, type PyodideInterface } from 'pyodide'
import {
  answerFingerprint, choiceFingerprint, columnFingerprint, resultSetFingerprint,
} from '../src/lib/sql/fingerprint.ts'
import { PYTHON_PRELUDE } from '../src/lib/python/prelude.ts'
import { datasets } from '../content/datasets/index.ts'
import { campaigns } from '../content/campaigns.ts'
import { drills } from '../content/drills.ts'
import {
  achievements, defaultRewards, gameConfig, inventoryItems, starterInventory,
  subjects, territories, titles, topics,
} from '../content/catalog.ts'
import type { AidMap, BossDef, ExerciseDef, StageDef } from '../content/types.ts'
import { insertions } from '../content/expansion/index.ts'
import { SKILLS, SKILL_PREFIX } from '../content/skills.ts'
import { STAGE_TIERS, TIERED_CAMPAIGNS, isOptionalMission } from '../content/tiers.ts'

/** Share of the drawn exam questions a player must get right (game_config exam_pass_percent). */
const EXAM_PASS_RATIO = gameConfig.exam_pass_percent.value / 100
/** Questions drawn per Modo Prova attempt (game_config exam_questions_per_attempt). */
const EXAM_QUESTIONS_PER_ATTEMPT = gameConfig.exam_questions_per_attempt.value
/** Content floor for published stages, so a stage never ships thin. */
const MIN_MISSION_EXERCISES = 5
const MIN_EXAM_QUESTIONS = 10

// ---------------------------------------------------------------------------
// SQL literal helpers
// ---------------------------------------------------------------------------
/** Marks a value to be written as jsonb (arrays default to text[]). */
const json = (value: unknown) => (value === undefined || value === null ? null : { __json: value })

const lit = (v: unknown): string => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'object' && '__json' in v) return `${dollar(JSON.stringify(v.__json))}::jsonb`
  if (typeof v === 'number') return String(v)
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  if (Array.isArray(v)) return `array[${v.map(lit).join(', ')}]::text[]`
  if (typeof v === 'object') return `${dollar(JSON.stringify(v))}::jsonb`
  return dollar(String(v))
}
function dollar(s: string): string {
  let tag = 'q'
  while (s.includes(`$${tag}$`)) tag += 'q'
  return `$${tag}$${s}$${tag}$`
}

/** Marks a statement boundary inside one generated block, so the seed can be split safely. */
const STMT_BREAK = '\n-- dq:split\n'
/** Supabase's SQL Editor rejects large queries; each part stays well below its limit. */
const PART_MAX_BYTES = 200_000

/**
 * Splits the seed body into parts the SQL Editor accepts. A delete, an
 * "archive" or a "park positions" update stays glued to the statement that
 * follows it, so each part leaves the tables consistent.
 */
function splitSeed(body: string[]): string[] {
  const statements = body.flatMap((block) => block.split(STMT_BREAK)).map((s) => s.trim()).filter(Boolean)
  const units: string[] = []
  for (const st of statements) {
    const prev = units.at(-1)
    if (prev && /^(delete from|update public\.\w+ set (position|archived_at))/.test(prev.split('\n').at(-1) ?? '')) units[units.length - 1] = `${prev}\n${st}`
    else units.push(st)
  }
  const parts: string[][] = [[]]
  let size = 0
  for (const unit of units) {
    const bytes = Buffer.byteLength(unit)
    if (size > 0 && size + bytes > PART_MAX_BYTES) { parts.push([]); size = 0 }
    parts.at(-1)!.push(unit)
    size += bytes
  }
  return parts.map((p) => p.join('\n\n'))
}

function upsert(table: string, rows: Record<string, unknown>[], conflict = 'id'): string {
  if (!rows.length) return ''
  const cols = Object.keys(rows[0])
  const updates = cols.filter((c) => !conflict.split(',').map((x) => x.trim()).includes(c))
  const chunks: string[] = []
  // Chunked so a single statement never gets huge.
  for (let i = 0; i < rows.length; i += 200) {
    const part = rows.slice(i, i + 200)
    chunks.push(`insert into ${table} (${cols.join(', ')}) values\n${part
      .map((r) => `  (${cols.map((c) => lit(r[c])).join(', ')})`)
      .join(',\n')}\non conflict (${conflict}) do ${
      updates.length ? `update set ${updates.map((c) => `${c} = excluded.${c}`).join(', ')}` : 'nothing'
    };\n`)
  }
  return chunks.join(STMT_BREAK)
}

function fail(msg: string): never {
  throw new Error(`[content] ${msg}`)
}

// ---------------------------------------------------------------------------
// Id registry: content ids are permanent. An id removed from /content is
// retired (its rows are archived) and can never name new content, otherwise
// old attempts and progress would silently point at a different exercise.
// ---------------------------------------------------------------------------
const REGISTRY_PATH = fileURLToPath(new URL('../content/id-registry.json', import.meta.url))
type IdRegistry = Record<string, { active: string[]; retired: string[] }>

function checkIdRegistry(current: Record<string, string[]>): void {
  const registry: IdRegistry = existsSync(REGISTRY_PATH) ? JSON.parse(readFileSync(REGISTRY_PATH, 'utf8')) : {}
  const next: IdRegistry = {}
  for (const [kind, ids] of Object.entries(current)) {
    const prev = registry[kind] ?? { active: [], retired: [] }
    const now = new Set(ids)
    const reused = prev.retired.filter((id) => now.has(id))
    if (reused.length) {
      fail(`${kind}: ids aposentados não podem ser reutilizados: ${reused.join(', ')}. ` +
        'Use um id novo. Se for o MESMO conteúdo voltando, tire o id de "retired" em content/id-registry.json.')
    }
    const retiredNow = prev.active.filter((id) => !now.has(id))
    if (retiredNow.length) console.log(`  ⚑ ${kind}: ${retiredNow.length} id(s) saíram do conteúdo e serão arquivados: ${retiredNow.join(', ')}`)
    next[kind] = {
      active: [...now].sort(),
      retired: [...new Set([...prev.retired, ...retiredNow])].sort(),
    }
  }
  writeFileSync(REGISTRY_PATH, `${JSON.stringify(next, null, 1)}\n`)
}

// ---------------------------------------------------------------------------
// Engines
// ---------------------------------------------------------------------------
const dbs = new Map<string, PGlite>()
async function db(dataset: string): Promise<PGlite> {
  let instance = dbs.get(dataset)
  if (!instance) {
    if (!datasets[dataset]) fail(`unknown dataset ${dataset}`)
    instance = new PGlite()
    await instance.exec(datasets[dataset].sql)
    dbs.set(dataset, instance)
  }
  return instance
}

interface Result { fields: string[]; rows: unknown[][] }

async function runSql(dataset: string, sql: string): Promise<Result> {
  const res = await (await db(dataset)).query<unknown[]>(sql, [], { rowMode: 'array' })
  return { fields: res.fields.map((f) => f.name), rows: res.rows }
}

const NUMBER_TYPES = new Set([20, 21, 23, 700, 701, 1700])
const DATE_TYPES = new Set([1082, 1114, 1184])

/** Dataset tables as JSON, the format the Python sandbox loads into DataFrames. */
async function datasetTables(dataset: string) {
  const pg = await db(dataset)
  const names = await pg.query<{ table_name: string }>(
    `select table_name from information_schema.tables where table_schema = 'public' order by table_name`)
  const tables: Record<string, { columns: string[]; types: string[]; rows: unknown[][] }> = {}
  for (const { table_name } of names.rows) {
    const res = await pg.query<unknown[]>(`select * from ${table_name} order by 1`, [], { rowMode: 'array' })
    const types = res.fields.map((f) => DATE_TYPES.has(f.dataTypeID) ? 'date' : NUMBER_TYPES.has(f.dataTypeID) ? 'number' : 'text')
    tables[table_name] = {
      columns: res.fields.map((f) => f.name),
      types,
      rows: res.rows.map((r) => r.map((v, i) => {
        if (v === null) return null
        if (v instanceof Date) return v.toISOString().slice(0, 10)
        if (types[i] === 'number') return Number(v)
        return v
      })),
    }
  }
  return tables
}

let pyodide: Promise<PyodideInterface> | undefined
const pyFrames = new Map<string, unknown>()
async function python(): Promise<PyodideInterface> {
  pyodide ??= (async () => {
    const py = await loadPyodide({ indexURL: process.env.PYODIDE_INDEX_URL })
    await py.loadPackage('pandas', { messageCallback: () => undefined })
    py.runPython(PYTHON_PRELUDE)
    return py
  })()
  return pyodide
}

const tablesCache = new Map<string, Awaited<ReturnType<typeof datasetTables>>>()
async function tablesOf(dataset: string) {
  if (!tablesCache.has(dataset)) tablesCache.set(dataset, await datasetTables(dataset))
  return tablesCache.get(dataset)!
}

async function runPython(dataset: string, code: string): Promise<Result> {
  const py = await python()
  if (!pyFrames.has(dataset)) {
    const build = py.globals.get('__dq_frames')
    pyFrames.set(dataset, build(JSON.stringify(await tablesOf(dataset))))
  }
  const run = py.globals.get('__dq_run')
  const out = JSON.parse(run(code, pyFrames.get(dataset)) as string) as { columns: string[]; rows: unknown[][] }
  return { fields: out.columns, rows: out.rows }
}

const runCode = (kind: 'sql' | 'python', dataset: string, code: string) =>
  kind === 'python' ? runPython(dataset, code) : runSql(dataset, code)

// ---------------------------------------------------------------------------
// Keys
// ---------------------------------------------------------------------------
interface ExerciseKeys {
  keys: string[]
  /** SQL/Python: shape of the expected result, public, used to explain a wrong one. */
  rowCount?: number
  nullColumns?: string[]
}

async function exerciseKeys(e: ExerciseDef): Promise<ExerciseKeys> {
  switch (e.kind) {
    case 'choice':
      if (e.correct < 0 || e.correct >= e.options.length) fail(`exercise ${e.id}: invalid correct option`)
      return { keys: [await choiceFingerprint(e.id, e.correct + 1)] }
    case 'answer':
      if (!e.answers.length) fail(`exercise ${e.id}: no accepted answers`)
      return { keys: await Promise.all(e.answers.map((a) => answerFingerprint(e.id, a, e.format ?? 'text'))) }
    case 'deliverable':
      if (!e.checklist.length) fail(`exercise ${e.id}: empty checklist`)
      return { keys: [] }
    default: {
      const kind = e.kind === 'python' ? 'python' : 'sql'
      let res: Result
      try {
        res = await runCode(kind, e.dataset, e.solution)
      } catch (err) {
        fail(`exercise ${e.id}: ${(err as Error).message.split('\n').slice(-2).join(' ')}`)
      }
      if (!res.rows.length) fail(`exercise ${e.id} returned no rows`)
      if (res.fields.length !== e.expectedColumns.length) {
        fail(`exercise ${e.id}: expected ${e.expectedColumns.length} columns, got ${res.fields.length} (${res.fields.join(', ')})`)
      }
      // The grader ignores names, but the prompt shows them: they must match what the solution returns.
      const names = res.fields.map((f) => f.toLowerCase())
      if (e.expectedColumns.some((c, i) => c.toLowerCase() !== names[i])) {
        fail(`exercise ${e.id}: expected columns ${e.expectedColumns.join(', ')}, solution returns ${res.fields.join(', ')}`)
      }
      return {
        keys: [await resultSetFingerprint(res.rows, e.ordered ?? false)],
        rowCount: res.rows.length,
        nullColumns: e.expectedColumns.filter((_, i) => res.rows.some((r) => r[i] === null || r[i] === undefined)),
      }
    }
  }
}

/** Fingerprints of the typical wrong answers; each must differ from every correct key. */
async function commonErrorKeys(e: ExerciseDef, correct: string[]): Promise<{ fingerprint: string; message: string }[]> {
  const out: { fingerprint: string; message: string }[] = []
  for (const [i, ce] of (e.commonErrors ?? []).entries()) {
    const where = `exercise ${e.id}: commonErrors[${i}]`
    if (!ce.message?.trim() || ce.message.trim().length < 20) fail(`${where}: message too short`)
    let fp: string
    if (e.kind === 'choice') {
      if (ce.option === undefined || ce.option < 0 || ce.option >= e.options.length || ce.option === e.correct) fail(`${where}: needs a wrong option`)
      fp = await choiceFingerprint(e.id, ce.option + 1)
    } else if (e.kind === 'answer') {
      if (ce.answer === undefined) fail(`${where}: needs a wrong answer`)
      fp = await answerFingerprint(e.id, ce.answer, e.format ?? 'text')
    } else if (e.kind === 'deliverable') {
      fail(`${where}: deliverables have no common errors`)
    } else {
      if (!ce.solution) fail(`${where}: needs a wrong solution`)
      let res: Result
      try {
        res = await runCode(e.kind === 'python' ? 'python' : 'sql', e.dataset, ce.solution)
      } catch (err) {
        fail(`${where}: the wrong solution must run (${(err as Error).message.split('\n').slice(-1)[0]})`)
      }
      fp = await resultSetFingerprint(res.rows, e.ordered ?? false)
    }
    if (correct.includes(fp)) fail(`${where}: this "wrong" answer is accepted as correct`)
    if (out.some((o) => o.fingerprint === fp)) fail(`${where}: same result as another common error`)
    out.push({ fingerprint: fp, message: ce.message.trim() })
  }
  return out
}

// ---------------------------------------------------------------------------
// Learning aids (spec §5.2, §6, §7)
// ---------------------------------------------------------------------------
const AIDS_DIR = fileURLToPath(new URL('../content/aids/', import.meta.url))

/** Merges content/aids/*.ts into the exercises they name. An aid never overrides a field set inline. */
async function applyAids(): Promise<number> {
  if (!existsSync(AIDS_DIR)) return 0
  const byId = new Map<string, ExerciseDef>()
  for (const c of campaigns) for (const st of c.stages) for (const m of st.missions) for (const e of m.exercises) byId.set(e.id, e)
  let applied = 0
  for (const file of readdirSync(AIDS_DIR).filter((f) => f.endsWith('.ts')).sort()) {
    const map = (await import(`${AIDS_DIR}${file}`)).default as AidMap
    for (const [id, aid] of Object.entries(map)) {
      const e = byId.get(id) as (ExerciseDef & Record<string, unknown>) | undefined
      if (!e) fail(`aids/${file}: unknown exercise ${id}`)
      for (const [k, v] of Object.entries(aid)) {
        if (v === undefined) continue
        if (e[k] !== undefined && !(k === 'explanation' && (e.kind === 'choice' || e.kind === 'answer'))) fail(`aids/${file}: ${id}.${k} is already set in the exercise`)
        e[k] = v
      }
      applied++
    }
  }
  return applied
}

const words = (t: string) => new Set(t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2))
function similarity(a: string, b: string): number {
  const x = words(a), y = words(b)
  if (!x.size || !y.size) return 0
  let common = 0
  for (const w of x) if (y.has(w)) common++
  return common / Math.min(x.size, y.size)
}

function jaccard(a: string, b: string): number {
  const x = words(a), y = words(b)
  let common = 0
  for (const w of x) if (y.has(w)) common++
  const union = x.size + y.size - common
  return union ? common / union : 1
}

const TIER_SIZES = { inicial: { missions: 3, exercises: 5 }, intermediario: { missions: 5, exercises: 6 }, avancado: { missions: 7, exercises: 6 } } as const

/**
 * Spec §3.3/§3.4: 3, 5 or 7 required missions per tier, at least 5 or 6
 * exercises per mission, and no two near-identical prompts in a stage.
 * Checked for the expansion's new stages. The existing stages reach these
 * sizes in Etapa 5; until then DQ_SIZES=all checks them too.
 */
function checkStageSize(stage: StageDef, tier: keyof typeof TIER_SIZES | null, isNew: boolean): void {
  if (!tier || !stage.published) return
  if (process.env.DQ_SIZES !== 'all' && !isNew) return
  const want = TIER_SIZES[tier]
  const required = stage.missions.filter((_, i) => !isOptionalMission(stage.id, i))
  if (required.length !== want.missions) fail(`stage ${stage.id} (${tier}): needs ${want.missions} required missions, has ${required.length}`)
  for (const m of required) {
    if (m.exercises.length < want.exercises) fail(`mission ${m.id} (${tier}): needs at least ${want.exercises} exercises, has ${m.exercises.length}`)
  }
  if (isNew) {
    if (stage.exam.length < MIN_EXAM_QUESTIONS) fail(`stage ${stage.id}: new stages need ${MIN_EXAM_QUESTIONS} exam questions`)
    if (!stage.boss) fail(`stage ${stage.id}: new stages need a boss`)
  }
  // Prompt plus its data: the same question over different tables is a different exercise.
  const prompts = stage.missions.flatMap((m) => m.exercises.map((e) => ({ id: e.id, text: `${e.prompt} ${JSON.stringify(e.context ?? '')} ${'solution' in e ? e.solution : ''}` })))
  for (let i = 0; i < prompts.length; i++) {
    for (let j = i + 1; j < prompts.length; j++) {
      if (jaccard(prompts[i].text, prompts[j].text) > 0.9) {
        // Stages that existed before Etapa 5 keep a few look-alike pairs (same question over another month or measure): warn, do not block.
        if (!isNew || process.env.DQ_DUPES === 'warn') console.log(`  ! near-identical: ${prompts[i].id} ~ ${prompts[j].id}`)
        else fail(`exercises ${prompts[i].id} and ${prompts[j].id}: near-identical prompts`)
      }
    }
  }
}

/** SQL, Python and Power BI exercises must carry skills, 3 hints and (code) an explanation. */
// While writing aids: DQ_AIDS_STAGES=a,b checks only those stages; DQ_AIDS_OPTIONAL=1 checks none.
const AIDS_STAGES = process.env.DQ_AIDS_STAGES?.split(',').map((x) => x.trim()).filter(Boolean)

function validateAids(campaignId: string, stageId: string | null, e: ExerciseDef): void {
  const prefix = SKILL_PREFIX[campaignId]
  if (!prefix || process.env.DQ_AIDS_OPTIONAL === '1') return
  if (AIDS_STAGES && (!stageId || !AIDS_STAGES.includes(stageId))) return
  const where = `exercise ${e.id}`
  const skills = e.skills ?? []
  if (skills.length < 1 || skills.length > 3) fail(`${where}: needs 1 to 3 skills`)
  for (const sk of skills) {
    if (!(sk in SKILLS)) fail(`${where}: unknown skill ${sk}`)
    if (!sk.startsWith(prefix)) fail(`${where}: skill ${sk} belongs to another module`)
  }
  const hints = e.hints ?? []
  if (hints.length !== 3) fail(`${where}: needs exactly 3 hints`)
  hints.forEach((h, i) => {
    if (!h?.trim() || h.trim().length < 25) fail(`${where}: hint ${i + 1} is too short`)
    if (similarity(h, e.prompt) > 0.85 && words(h).size > 4) fail(`${where}: hint ${i + 1} repeats the prompt`)
  })
  if (new Set(hints.map((h) => h.trim().toLowerCase())).size !== 3) fail(`${where}: hints must differ`)
  if ((e.kind === undefined || e.kind === 'sql' || e.kind === 'python') && (!e.explanation || e.explanation.trim().length < 40)) {
    fail(`${where}: SQL/Python exercises need an explanation`)
  }
}

/** One public.exercises row; the parent (mission or drill) and position come from the caller. */
function exerciseRow(e: ExerciseDef, parent: { mission_id: string | null; drill_id: string | null; position: number; difficulty: string }) {
  const kind = e.kind ?? 'sql'
  const coded = kind === 'sql' || kind === 'python'
  return {
    id: e.id, mission_id: parent.mission_id, drill_id: parent.drill_id, position: parent.position, prompt: e.prompt,
    expected_columns: coded ? (e as { expectedColumns: string[] }).expectedColumns : [],
    ordered: coded ? Boolean((e as { ordered?: boolean }).ordered) : false,
    dataset_id: coded ? (e as { dataset: string }).dataset : null,
    difficulty: parent.difficulty,
    kind,
    options: e.kind === 'choice' ? json(e.options) : null,
    context: json(e.context),
    answer_format: e.kind === 'answer' ? (e.format ?? 'text') : e.kind === 'deliverable' ? e.evidence : null,
    starter_code: e.kind === 'python' ? (e.starter ?? null) : null,
    checklist: e.kind === 'deliverable' ? json(e.checklist) : null,
    archived_at: null,
  }
}

/** Accepted answers that normalize to the same text produce the same key: keep one. */
function uniqueRows<T extends Record<string, unknown>>(rows: T[], cols: string[]): T[] {
  const seen = new Set<string>()
  return rows.filter((r) => {
    const k = cols.map((c) => String(r[c])).join('|')
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

async function bossKeys(boss: BossDef) {
  const keys: { objective_id: string; fingerprint: string }[] = []
  for (const o of boss.objectives) {
    if (o.mode === 'choice') {
      if (o.correct < 0 || o.correct >= o.options.length) fail(`objective ${o.id}: invalid correct option`)
      keys.push({ objective_id: o.id, fingerprint: await choiceFingerprint(o.id, o.correct + 1) })
      continue
    }
    if (o.mode === 'answer') {
      for (const a of o.answers) keys.push({ objective_id: o.id, fingerprint: await answerFingerprint(o.id, a, o.format ?? 'text') })
      continue
    }
    if (!boss.dataset) fail(`boss ${boss.id}: data objectives need a dataset`)
    let res: Result
    try {
      res = await runCode(boss.kind === 'python' ? 'python' : 'sql', boss.dataset, o.solution)
    } catch (err) {
      fail(`objective ${o.id}: ${(err as Error).message.split('\n').slice(-2).join(' ')}`)
    }
    const { fields, rows } = res
    if (!rows.length) fail(`boss objective ${o.id} returned no rows`)
    if (o.mode === 'resultset') {
      keys.push({ objective_id: o.id, fingerprint: await resultSetFingerprint(rows, false) })
      continue
    }
    const keyIdx = (o.keyColumns ?? []).map((k) => fields.indexOf(k))
    const valIdx = fields.indexOf(o.solutionColumn ?? '')
    if (keyIdx.some((i) => i < 0) || valIdx < 0) fail(`boss objective ${o.id}: key/solution column missing (${fields.join(', ')})`)
    const keyVals = rows.map((r) => keyIdx.map((i) => r[i]))
    if (new Set(keyVals.map((k) => JSON.stringify(k))).size !== rows.length) fail(`boss objective ${o.id}: duplicate keys`)
    keys.push({
      objective_id: o.id,
      fingerprint: await columnFingerprint(o.keyColumns!, keyVals, rows.map((r) => r[valIdx])),
    })
  }
  return keys
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const aids = await applyAids()
  if (aids) console.log(`aids: ${aids} exercícios com dicas/explicação de content/aids`)
  const out: string[] = [
    '-- =============================================================================',
    '-- DATA QUEST - content seed (GENERATED by scripts/build-content.mts - do not edit)',
    '-- Idempotent: safe to re-run after editing /content. Player progress is kept.',
    '-- =============================================================================',
    'begin;',
  ]

  // Unique validation across all content.
  const seen = new Set<string>()
  const unique = (id: string) => { if (seen.has(id)) fail(`duplicate id ${id}`); seen.add(id) }

  out.push(upsert('public.game_config',
    Object.entries(gameConfig).map(([key, v]) => ({ key, value: v.value, description: v.description })), 'key'))
  out.push(upsert('public.titles', titles.map((t) => ({ id: t.id, name: t.name, min_level: t.minLevel }))))
  out.push(upsert('public.subjects', subjects.map((s) => ({
    id: s.id, name: s.name, icon: s.icon, color: s.color, target_hours: s.targetHours, sort_order: s.sort }))))
  out.push(upsert('public.topics',
    Object.entries(topics).flatMap(([subject_id, names]) => names.map((name) => ({ subject_id, name }))),
    'subject_id, name'))

  out.push(upsert('public.campaigns', territories.map((t) => {
    const c = campaigns.find((x) => x.id === t.id)
    return {
      id: t.id, subject_id: t.subjectId, name: t.name,
      tagline: c?.tagline ?? t.tagline, narrative: c?.narrative || t.narrative,
      is_published: t.published, sort_order: t.sort,
    }
  })))

  const datasetRows: Record<string, unknown>[] = []
  for (const [id, d] of Object.entries(datasets)) {
    datasetRows.push({ id, name: d.name, description: d.description, setup_sql: d.sql, tables: json(await tablesOf(id)) })
  }
  out.push(upsert('public.datasets', datasetRows))

  const stages: Record<string, unknown>[] = []
  const missions: Record<string, unknown>[] = []
  const exercises: Record<string, unknown>[] = []
  const exerciseKeysRows: Record<string, unknown>[] = []
  const explanations: Record<string, unknown>[] = []
  const exerciseHints: Record<string, unknown>[] = []
  const commonErrors: Record<string, unknown>[] = []
  /** Row, keys, explanation, hints and common errors of one exercise. */
  const addExercise = async (e: ExerciseDef, parent: Parameters<typeof exerciseRow>[1], campaignId: string | null, stageId: string | null) => {
    if (campaignId) validateAids(campaignId, stageId, e)
    const k = await exerciseKeys(e)
    exercises.push({
      ...exerciseRow(e, parent),
      skill_tags: e.skills ?? [], hint_count: e.hints?.length ?? 0,
      expected_row_count: k.rowCount ?? null, expected_null_columns: k.nullColumns ?? null,
    })
    for (const fp of k.keys) exerciseKeysRows.push({ exercise_id: e.id, fingerprint: fp })
    const explanation = 'explanation' in e ? e.explanation : undefined
    if (explanation) explanations.push({ exercise_id: e.id, body: explanation })
    e.hints?.forEach((body, i) => exerciseHints.push({ exercise_id: e.id, level: i + 1, body }))
    for (const ce of await commonErrorKeys(e, k.keys)) commonErrors.push({ exercise_id: e.id, ...ce })
  }
  const questions: Record<string, unknown>[] = []
  const answers: Record<string, unknown>[] = []
  const bosses: Record<string, unknown>[] = []
  const objectives: Record<string, unknown>[] = []
  const objectiveKeys: Record<string, unknown>[] = []
  const hintSlots: Record<string, unknown>[] = []
  const hints: Record<string, unknown>[] = []
  const counts = { stages: 0, exercises: 0, questions: 0, bosses: 0, drills: 0 }

  // DQ_ONLY=<campaign-id> validates a single campaign and writes nothing.
  const only = process.env.DQ_ONLY
  const selected = only ? campaigns.filter((c) => c.id === only) : campaigns
  if (only && !selected.length) fail(`DQ_ONLY: unknown campaign ${only}`)

  for (const campaign of selected) {
    console.log(`\n▸ ${campaign.name}`)
    for (const [si, stage] of campaign.stages.entries()) {
      unique(stage.id)
      counts.stages++
      // Shown to the player: correct answers needed out of one draw.
      const passScore = Math.ceil(EXAM_PASS_RATIO * Math.min(EXAM_QUESTIONS_PER_ATTEMPT, stage.exam.length))
      const tier = STAGE_TIERS[stage.id] ?? null
      if ((TIERED_CAMPAIGNS as readonly string[]).includes(campaign.id) !== Boolean(tier)) fail(`stage ${stage.id}: tier must be set exactly for the SQL, Python and Power BI stages`)
      stages.push({
        id: stage.id, campaign_id: campaign.id, position: si + 1, name: stage.name, subtitle: stage.subtitle,
        description: stage.description, narrative: stage.narrative, art_key: stage.artKey,
        xp_reward: stage.xpReward, coin_reward: stage.coinReward, exam_pass_score: passScore,
        is_published: stage.published, tier,
      })
      if (stage.published && (!stage.missions.length || !stage.exam.length)) fail(`stage ${stage.id} has no missions/exam`)
      checkStageSize(stage, tier, Object.values(insertions).some((list) => list.some((x) => x.stage.id === stage.id)))
      if (stage.published && stage.exam.length < MIN_EXAM_QUESTIONS) fail(`stage ${stage.id}: exam needs at least ${MIN_EXAM_QUESTIONS} questions`)
      for (const m of stage.published ? stage.missions : []) {
        if (m.exercises.length < MIN_MISSION_EXERCISES) fail(`mission ${m.id}: needs at least ${MIN_MISSION_EXERCISES} exercises`)
      }

      for (const [mi, m] of stage.missions.entries()) {
        unique(m.id)
        missions.push({
          id: m.id, stage_id: stage.id, position: mi + 1, title: m.title, briefing: m.briefing,
          difficulty: m.difficulty ?? 'easy', xp_reward: 0, coin_reward: 0,
          is_optional: isOptionalMission(stage.id, mi), archived_at: null,
        })
        for (const [ei, e] of m.exercises.entries()) {
          unique(e.id)
          counts.exercises++
          await addExercise(e, { mission_id: m.id, drill_id: null, position: ei + 1, difficulty: e.difficulty ?? m.difficulty ?? 'easy' }, campaign.id, stage.id)
        }
      }
      console.log(`  ✓ ${stage.id}: ${stage.missions.length} missões, ${stage.missions.reduce((s, m) => s + m.exercises.length, 0)} exercícios`)

      for (const [qi, q] of stage.exam.entries()) {
        unique(q.id)
        counts.questions++
        if (q.correct < 0 || q.correct >= q.options.length) fail(`question ${q.id}: invalid answer`)
        questions.push({ id: q.id, stage_id: stage.id, position: qi + 1, prompt: q.prompt, options: json(q.options), skill_tag: q.skill, archived_at: null })
        // Stored 1-based: the client sends the chosen option as a 1-based index.
        answers.push({ question_id: q.id, correct_index: q.correct + 1, explanation: q.explanation })
      }

      if (stage.nightmare && !stage.boss) fail(`stage ${stage.id}: nightmare boss without a regular boss`)
      // The regular boss closes the stage; the optional nightmare opens after it is defeated.
      const stageBosses: [BossDef, string | null][] = []
      if (stage.boss) stageBosses.push([stage.boss, null])
      if (stage.boss && stage.nightmare) stageBosses.push([stage.nightmare, stage.boss.id])
      for (const [b, requiresBossId] of stageBosses) {
        unique(b.id)
        counts.bosses++
        const maxHp = b.maxHp ?? 100
        if (b.objectives.reduce((s, o) => s + o.damage, 0) !== maxHp) fail(`boss ${b.id}: damage must sum ${maxHp}`)
        const kind = b.kind ?? 'sql'
        if (kind === 'quiz' && b.objectives.some((o) => o.mode !== 'choice' && o.mode !== 'answer')) fail(`boss ${b.id}: quiz objectives must be choice/answer`)
        if (kind !== 'quiz' && b.objectives.some((o) => o.mode === 'choice' || o.mode === 'answer')) fail(`boss ${b.id}: data boss with quiz objective`)
        bosses.push({
          id: b.id, stage_id: stage.id, name: b.name, epithet: b.epithet, theme: b.theme,
          description: b.description, lore: b.lore, problem: b.problem, art_key: b.artKey,
          dataset_id: b.dataset ?? null, difficulty: b.difficulty, max_hp: maxHp,
          xp_reward: b.xpReward, coin_reward: b.coinReward, kind, context: json(b.context),
          requires_boss_id: requiresBossId, archived_at: null,
        })
        b.objectives.forEach((o, oi) => {
          unique(o.id)
          objectives.push({
            id: o.id, boss_id: b.id, position: oi + 1, label: o.label, description: o.description,
            damage: o.damage, mode: o.mode,
            key_columns: o.mode === 'column' ? (o.keyColumns ?? []) : [],
            skill_tag: o.skill, recovery_stage_id: o.recoveryStage,
            question: o.mode === 'choice' || o.mode === 'answer' ? o.question : null,
            options: o.mode === 'choice' ? json(o.options) : null,
            answer_format: o.mode === 'answer' ? (o.format ?? 'text') : null,
            archived_at: null,
          })
        })
        objectiveKeys.push(...(await bossKeys(b)))
        b.hints.forEach((h, hi) => {
          hintSlots.push({ id: `${b.id}-hint-${hi + 1}`, boss_id: b.id, level: hi + 1, title: h.title, cost: h.cost, archived_at: null })
          hints.push({ slot_id: `${b.id}-hint-${hi + 1}`, body: h.body })
        })
        console.log(`  ⚔ ${b.id} (${kind}): ${b.objectives.length} objetivos`)
      }
    }
  }

  // Drills (Code Review, Caso do Stakeholder): steps are exercises owned by a drill.
  const drillRows: Record<string, unknown>[] = []
  const drillStageIds = new Set(stages.map((s) => s.id))
  for (const [di, d] of (only ? [] : drills).entries()) {
    unique(d.id)
    if (!drillStageIds.has(d.requiresStage)) fail(`drill ${d.id}: unknown stage ${d.requiresStage}`)
    if (d.steps.length < 2) fail(`drill ${d.id}: needs at least 2 steps`)
    drillRows.push({
      id: d.id, mode: d.mode, position: di + 1, title: d.title, briefing: d.briefing, context: json(d.context),
      difficulty: d.difficulty, requires_stage_id: d.requiresStage, skill_tag: d.skill,
      xp_reward: d.xpReward, coin_reward: d.coinReward,
    })
    for (const [si, step] of d.steps.entries()) {
      const e = { ...step, id: `${d.id}-s${si + 1}` } as ExerciseDef
      unique(e.id)
      await addExercise(e, { mission_id: null, drill_id: d.id, position: si + 1, difficulty: e.difficulty ?? d.difficulty }, null, null)
    }
    counts.drills++
  }
  if (drillRows.length) console.log(`\n▸ Treinos: ${drillRows.length} (${drills.filter((d) => d.mode === 'review').length} code reviews, ${drills.filter((d) => d.mode === 'stakeholder').length} casos)`)

  // Validate recovery stage references.
  const stageIds = new Set(stages.map((s) => s.id))
  for (const o of objectives) if (!stageIds.has(o.recovery_stage_id as string)) fail(`objective ${o.id}: unknown recovery stage ${o.recovery_stage_id}`)
  const missionIds = new Set(missions.map((m) => m.id))
  if (only) {
    console.log(`\n${counts.stages} fases · ${counts.exercises} exercícios · ${counts.questions} questões de prova · ${counts.bosses} bosses`)
    console.log(`DQ_ONLY=${only}: validação ok, seed não foi escrito`)
    for (const d of dbs.values()) await d.close()
    process.exit(0)
  }
  for (const a of achievements) {
    const c = a.condition as { mission_id?: string; boss_id?: string; boss_ids?: string[]; campaign_id?: string }
    if (c.mission_id && !missionIds.has(c.mission_id)) fail(`achievement ${a.id}: unknown mission`)
    for (const b of [c.boss_id, ...(c.boss_ids ?? [])].filter(Boolean)) {
      if (!bosses.some((x) => x.id === b)) fail(`achievement ${a.id}: unknown boss ${b}`)
    }
  }

  // Positions are unique per parent: park the current ones above every
  // existing position so reordering content never collides, not even with rows
  // parked by an earlier run.
  const park = (table: string, where = '') =>
    `update ${table} set position = position + greatest(10000, (select max(position) from ${table})) + 1 where ${where}position < 10000;`
  // Rows removed from /content are archived, never deleted: they leave the game
  // (missions, exams and bosses ignore them) while the player's history on them
  // stays. A row that comes back to /content is restored by its upsert.
  const archive = (table: string, ids: string[]) =>
    `update ${table} set archived_at = now() where archived_at is null and id <> all (array[${ids.map((id) => lit(id)).join(', ')}]::text[]);`
  checkIdRegistry({
    missions: missions.map((m) => m.id as string),
    exercises: exercises.map((e) => e.id as string),
    exam_questions: questions.map((q) => q.id as string),
    bosses: bosses.map((b) => b.id as string),
    boss_objectives: objectives.map((o) => o.id as string),
    boss_hint_slots: hintSlots.map((h) => h.id as string),
  })
  const campaignList = campaigns.map((c) => lit(c.id)).join(', ')
  out.push(park('public.campaign_stages', `campaign_id in (${campaignList}) and `))
  out.push(upsert('public.campaign_stages', stages))
  out.push(archive('public.missions', missions.map((m) => m.id as string)))
  out.push(park('public.missions'))
  out.push(upsert('public.missions', missions))
  out.push(park('public.drills'))
  out.push(upsert('public.drills', drillRows))
  out.push(archive('public.exercises', exercises.map((e) => e.id as string)))
  out.push(park('public.exercises'))
  out.push(upsert('public.exercises', exercises))
  out.push('delete from private.exercise_keys;')
  out.push(upsert('private.exercise_keys', uniqueRows(exerciseKeysRows, ['exercise_id', 'fingerprint']), 'exercise_id, fingerprint'))
  out.push('delete from private.exercise_explanations;')
  out.push(upsert('private.exercise_explanations', explanations, 'exercise_id'))
  out.push('delete from private.exercise_hints;')
  out.push(upsert('private.exercise_hints', exerciseHints, 'exercise_id, level'))
  out.push('delete from private.exercise_common_errors;')
  out.push(upsert('private.exercise_common_errors', commonErrors, 'exercise_id, fingerprint'))
  out.push(archive('public.exam_questions', questions.map((q) => q.id as string)))
  out.push(park('public.exam_questions'))
  out.push(upsert('public.exam_questions', questions))
  out.push(upsert('private.exam_answers', answers, 'question_id'))
  out.push(archive('public.bosses', bosses.map((b) => b.id as string)))
  out.push(upsert('public.bosses', bosses))
  out.push(archive('public.boss_objectives', objectives.map((o) => o.id as string)))
  out.push(park('public.boss_objectives'))
  out.push(upsert('public.boss_objectives', objectives))
  out.push('delete from private.boss_objective_keys;')
  out.push(upsert('private.boss_objective_keys', uniqueRows(objectiveKeys, ['objective_id', 'fingerprint']), 'objective_id, fingerprint'))
  out.push(archive('public.boss_hint_slots', hintSlots.map((h) => h.id as string)))
  out.push(upsert('public.boss_hint_slots', hintSlots))
  out.push(upsert('private.boss_hints', hints, 'slot_id'))

  out.push(upsert('public.achievements', achievements.map((a, i) => ({
    id: a.id, name: a.name, description: a.description, icon: a.icon, rarity: a.rarity,
    condition: a.condition, xp_reward: a.xp, coin_reward: a.coins, sort_order: i + 1 }))))
  out.push(upsert('public.inventory_items', inventoryItems.map((it) => ({
    id: it.id, name: it.name, description: it.description, icon: it.icon, price_coins: it.price,
    slot: it.slot, rarity: it.rarity, unique_item: it.unique, obtain: it.obtain, min_level: it.minLevel,
    effect: { ...it.effect, starter: starterInventory.find((s) => s.itemId === it.id)?.quantity ?? 0 } }))))

  out.push('delete from public.default_rewards;')
  out.push(upsert('public.default_rewards', defaultRewards.map((r) => ({
    name: r.name, description: r.description, cost: r.cost, category: r.category, icon: r.icon })), 'id')
    .replace(/\non conflict \(id\) do .*;\n$/, ';\n'))

  // Content changes (bonus or archived missions) can complete a stage's required
  // missions for players already in it: move them forward, never back.
  out.push('select private.reconcile_stage_progress();')
  // New stages in the middle of a track open for players who are already past them (migration 0011).
  out.push("do $$ begin if to_regprocedure('private.open_inserted_stages()') is not null then perform private.open_inserted_stages(); end if; end $$;")

  const body = out.slice(out.indexOf('begin;') + 1).filter(Boolean)
  out.push('commit;')
  const target = fileURLToPath(new URL('../supabase/seed.sql', import.meta.url))
  writeFileSync(target, out.filter(Boolean).join('\n'))

  // Same content in parts small enough for Supabase's SQL Editor (run in order).
  const partsDir = fileURLToPath(new URL('../supabase/seed-parts/', import.meta.url))
  rmSync(partsDir, { recursive: true, force: true })
  mkdirSync(partsDir)
  const parts = splitSeed(body)
  parts.forEach((sql, i) => {
    const name = `parte-${String(i + 1).padStart(2, '0')}-de-${String(parts.length).padStart(2, '0')}.sql`
    writeFileSync(`${partsDir}${name}`, [
      `-- DATA QUEST seed, parte ${i + 1} de ${parts.length}. GERADO por scripts/build-content.mts.`,
      '-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:',
      '-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.',
      'begin;', sql, 'commit;', '',
    ].join('\n'))
  })
  console.log(`seed also split into ${parts.length} parts in supabase/seed-parts/`)
  console.log(`\n${counts.stages} fases · ${counts.exercises} exercícios · ${counts.questions} questões de prova · ${counts.bosses} bosses · ${counts.drills} treinos`)
  console.log(`seed written to ${target}`)
  for (const d of dbs.values()) await d.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
