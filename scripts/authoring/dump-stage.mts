/**
 * Prints what an author needs to write hints for a stage: every exercise
 * (final ids and option order, after content/extra is merged), the dataset
 * tables it runs on and the skill vocabulary of its module.
 *   npx tsx scripts/authoring/dump-stage.mts sql-join [more stage ids]
 */
import { PGlite } from '@electric-sql/pglite'
import { campaigns } from '../../content/campaigns.ts'
import { datasets } from '../../content/datasets/index.ts'
import { SKILLS, SKILL_PREFIX } from '../../content/skills.ts'

const ids = process.argv.slice(2)
if (!ids.length) { console.error('usage: dump-stage.mts <stage-id>...'); process.exit(1) }

const schemas = new Map<string, string>()
async function schemaOf(dataset: string): Promise<string> {
  if (!schemas.has(dataset)) {
    const db = new PGlite()
    await db.exec(datasets[dataset].sql)
    const cols = await db.query<{ table_name: string; cols: string; n: number }>(`
      select c.table_name, string_agg(c.column_name || ' ' || c.data_type, ', ' order by c.ordinal_position) as cols
      from information_schema.columns c where c.table_schema = 'public' group by c.table_name order by c.table_name`)
    const lines: string[] = []
    for (const r of cols.rows) {
      const count = await db.query<{ n: number }>(`select count(*)::int as n from "${r.table_name}"`)
      const sample = await db.query(`select * from "${r.table_name}" limit 3`)
      lines.push(`${r.table_name} (${count.rows[0].n} linhas): ${r.cols}\n  ex.: ${JSON.stringify(sample.rows)}`)
    }
    schemas.set(dataset, lines.join('\n'))
    await db.close()
  }
  return schemas.get(dataset)!
}

for (const id of ids) {
  const campaign = campaigns.find((c) => c.stages.some((s) => s.id === id))
  const stage = campaign?.stages.find((s) => s.id === id)
  if (!campaign || !stage) { console.error(`unknown stage ${id}`); process.exit(1) }
  console.log(`\n==================== ${stage.id} · ${stage.name} (${campaign.id}) ====================`)
  console.log(stage.description)
  const used = new Set<string>()
  for (const m of stage.missions) {
    console.log(`\n--- missão ${m.id}: ${m.title} — ${m.briefing}`)
    for (const e of m.exercises) {
      const { id: _id, ...rest } = e as unknown as Record<string, unknown>
      if ('dataset' in e) used.add(e.dataset)
      console.log(`\n# ${e.id}\n${JSON.stringify(rest, null, 1)}`)
    }
  }
  for (const d of used) console.log(`\n--- dataset ${d}\n${await schemaOf(d)}`)
  const prefix = SKILL_PREFIX[campaign.id]
  if (prefix) {
    console.log(`\n--- skills permitidas (${prefix}*)`)
    for (const [k, v] of Object.entries(SKILLS)) if (k.startsWith(prefix)) console.log(`${k}: ${v.label}`)
  }
}
