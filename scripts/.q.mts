import { PGlite } from '@electric-sql/pglite'
import { kingdomSql } from '../content/datasets/kingdom.ts'
const db = new PGlite(); await db.exec(kingdomSql())
for (const q of process.argv.slice(2)) { const r = await db.query(q); console.log(q); console.table(r.rows) }
