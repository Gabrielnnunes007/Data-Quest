import type { ContentExtra } from '../extra/apply.ts'
import a from './sql-ext-a.ts'
import b from './sql-ext-b.ts'
import c from './sql-ext-c.ts'
import d from './sql-ext-d.ts'

/**
 * SQL Kingdom: sexto exercício em cada missão das fases intermediárias e avançadas
 * e missões novas em window-functions, business e final-boss.
 * O conteúdo está dividido em sql-ext-*.ts; aqui eles são reunidos.
 */
const parts: ContentExtra[] = [a, b, c, d]

const ext: ContentExtra = {
  exercises: Object.assign({}, ...parts.map((p) => p.exercises ?? {})),
  missions: Object.assign({}, ...parts.map((p) => p.missions ?? {})),
  exam: Object.assign({}, ...parts.map((p) => p.exam ?? {})),
}

export default ext
