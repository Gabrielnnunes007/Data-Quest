import { SKILLS } from '../../content/skills'

/**
 * Radar de vagas: competencies the market asks for, linked to what the game
 * already measures. A competency points at Data Quest skills (content/skills.ts)
 * by exact id or by prefix ("sql.window-*"), and at a study subject so external
 * study counts too. Competencies the game does not train have no skills: the
 * radar shows that plainly instead of inventing progress.
 *
 * Ids are stored in job_postings, so an id is forever: rename the label only.
 */
export type RadarGroup = 'base' | 'ferramentas' | 'negocio' | 'formal'

export interface RadarSkill {
  id: string
  label: string
  group: RadarGroup
  /** Data Quest skills that train it (exact ids or "prefix*"). Empty: not in the game. */
  dq: string[]
  /** Subject whose external study sessions count for it. */
  subject?: 'sql' | 'python' | 'powerbi' | 'english' | 'projects' | 'career'
  hint?: string
}

export const RADAR_GROUP_LABEL: Record<RadarGroup, string> = {
  base: 'Base técnica',
  ferramentas: 'Ferramentas e plataforma',
  negocio: 'Negócio e comunicação',
  formal: 'Requisitos formais',
}

export const RADAR_SKILLS: RadarSkill[] = [
  { id: 'sql', label: 'SQL', group: 'base', dq: ['sql.*'], subject: 'sql' },
  { id: 'sql-joins', label: 'JOINs e várias tabelas', group: 'base', subject: 'sql',
    dq: ['sql.inner-join', 'sql.left-join', 'sql.join-condition', 'sql.fan-out', 'sql.multi-join', 'sql.self-join', 'sql.anti-join'] },
  { id: 'sql-window', label: 'Funções de janela', group: 'base', subject: 'sql',
    dq: ['sql.window-*', 'sql.lag-lead', 'sql.moving-average', 'sql.top-n-group'] },
  { id: 'sql-cte', label: 'Subqueries e CTEs', group: 'base', subject: 'sql',
    dq: ['sql.scalar-subquery', 'sql.in-subquery', 'sql.derived-table', 'sql.exists', 'sql.correlated', 'sql.cte', 'sql.cte-chain'] },
  { id: 'python', label: 'Python', group: 'base', dq: ['py.*'], subject: 'python' },
  { id: 'pandas', label: 'Pandas', group: 'base', subject: 'python',
    dq: ['py.dataframe', 'py.select', 'py.new-columns', 'py.mask', 'py.groupby', 'py.named-agg', 'py.merge', 'py.concat', 'py.pivot-table', 'py.reshape', 'py.transform', 'py.nulls', 'py.datetime', 'py.resample'] },
  { id: 'excel', label: 'Excel', group: 'base', dq: [], hint: 'O Data Quest não treina Excel.' },
  { id: 'estatistica', label: 'Estatística', group: 'base', subject: 'python',
    dq: ['py.eda', 'py.outliers'], hint: 'No Data Quest só aparece na análise exploratória (Python).' },
  { id: 'limpeza', label: 'Limpeza e tratamento de dados', group: 'base',
    dq: ['sql.dirty-data', 'sql.dedup', 'sql.orphan-keys', 'sql.null-logic', 'py.nulls', 'py.duplicates', 'py.text-clean', 'py.type-convert', 'py.validation', 'pbi.pq-clean'] },
  { id: 'modelagem', label: 'Modelagem de dados', group: 'base',
    dq: ['pbi.star-schema', 'pbi.grain', 'pbi.keys', 'pbi.cardinality', 'pbi.filter-direction', 'pbi.inactive-relationship', 'sql.granularity'] },

  { id: 'powerbi', label: 'Power BI', group: 'ferramentas', dq: ['pbi.*'], subject: 'powerbi' },
  { id: 'dax', label: 'DAX', group: 'ferramentas', subject: 'powerbi',
    dq: ['pbi.column-vs-measure', 'pbi.basic-measures', 'pbi.divide', 'pbi.iterators', 'pbi.variables', 'pbi.calculate', 'pbi.all-removefilters', 'pbi.allselected', 'pbi.filter-function', 'pbi.filter-context', 'pbi.row-context', 'pbi.calendar', 'pbi.ytd', 'pbi.prior-period', 'pbi.moving-window'] },
  { id: 'power-query', label: 'Power Query', group: 'ferramentas', subject: 'powerbi', dq: ['pbi.pq-*', 'pbi.m-language'] },
  { id: 'tableau-looker', label: 'Tableau ou Looker', group: 'ferramentas', dq: [], hint: 'O Data Quest não treina Tableau nem Looker.' },
  { id: 'etl', label: 'ETL / ELT e pipelines', group: 'ferramentas', dq: ['py.pipeline', 'py.io'],
    hint: 'No Data Quest só o básico: ler arquivos e encadear funções em Python.' },
  { id: 'cloud', label: 'Cloud / BigQuery / data warehouse', group: 'ferramentas', dq: [], hint: 'O Data Quest não treina cloud.' },
  { id: 'dbt', label: 'dbt', group: 'ferramentas', dq: [], hint: 'O Data Quest não treina dbt.' },
  { id: 'git', label: 'Git e GitHub', group: 'ferramentas', dq: [], subject: 'projects', hint: 'Não há exercícios de Git; conta o estudo externo de Projetos.' },
  { id: 'apis', label: 'APIs', group: 'ferramentas', dq: [], hint: 'O Data Quest não treina APIs.' },

  { id: 'kpis', label: 'KPIs e métricas de negócio', group: 'negocio',
    dq: ['sql.business-metric', 'sql.growth', 'sql.share-of-total', 'sql.cohort', 'sql.pareto', 'py.business-metric', 'py.share-of-total', 'pbi.requirements'] },
  { id: 'storytelling', label: 'Visualização e storytelling', group: 'negocio',
    dq: ['pbi.visual-choice', 'pbi.storytelling', 'pbi.formatting', 'pbi.interactions', 'sql.interpretation', 'py.interpretation', 'pbi.interpretation'] },
  { id: 'comunicacao', label: 'Comunicação com áreas de negócio', group: 'negocio', dq: [], subject: 'career',
    hint: 'Sem exercícios específicos; conta o estudo externo de Carreira.' },

  { id: 'ingles', label: 'Inglês', group: 'formal', dq: [], subject: 'english', hint: 'Conta o estudo externo de Inglês.' },
  { id: 'experiencia', label: 'Experiência prévia na área', group: 'formal', dq: [], hint: 'Não é algo que se estuda: anote para saber quantas vagas pedem.' },
  { id: 'formacao', label: 'Graduação ou curso superior', group: 'formal', dq: [], hint: 'Anote para saber quantas vagas pedem.' },
]

export const RADAR_BY_ID = new Map(RADAR_SKILLS.map((s) => [s.id, s]))

/** Data Quest skill ids a competency covers, expanding "prefix*". */
export function dqSkillsOf(skill: RadarSkill, allSkillIds: string[] = Object.keys(SKILLS)): string[] {
  const out = new Set<string>()
  for (const pattern of skill.dq) {
    if (pattern.endsWith('*')) {
      const prefix = pattern.slice(0, -1)
      allSkillIds.filter((id) => id.startsWith(prefix)).forEach((id) => out.add(id))
    } else if (allSkillIds.includes(pattern)) {
      out.add(pattern)
    }
  }
  return [...out]
}

/** Companies from the Radar de Empresas document: suggestions only, any name is accepted. */
export const RADAR_COMPANIES = [
  'Mercado Livre', 'Mercado Pago', 'iFood', 'Stone', 'PicPay', 'OLX Brasil / ZAP', 'QuintoAndar', 'Dock', 'Creditas',
  'CloudWalk / InfinitePay', 'Asaas', 'Neon', 'Loggi', 'Wellhub', 'VTEX', 'Conta Azul', 'RD Station', 'TOTVS',
  'Nubank', 'Itaú Unibanco', 'Bradesco', 'Santander Brasil', 'BTG Pactual', 'XP Inc.', 'Banco Inter', 'C6 Bank',
  'Banco BV', 'Banco PAN', 'Banco Safra', 'Banco do Brasil', 'Caixa Econômica Federal', 'Sicredi', 'Sicoob',
  'Amazon / AWS', 'Microsoft', 'Google', 'IBM', 'Oracle', 'Accenture', 'CI&T',
  'B3', 'Serasa Experian', 'Deloitte', 'Capgemini', 'Thoughtworks', 'Stefanini', 'Raízen', 'Ambev', 'Magazine Luiza', 'Localiza', 'Vivo', 'Claro',
]

// ---------------------------------------------------------------------------
// Comparison
// ---------------------------------------------------------------------------

export type Seniority = 'estagio' | 'junior' | 'pleno' | 'senior' | 'desconhecida'
export type WorkMode = 'remoto' | 'hibrido' | 'presencial' | 'desconhecido'
export type PostingStatus = 'salva' | 'vou_aplicar' | 'aplicada' | 'entrevista' | 'encerrada' | 'descartada'

export interface JobPosting {
  id: string
  company: string
  title: string
  url: string | null
  seniority: Seniority
  work_mode: WorkMode
  required: string[]
  nice: string[]
  other_requirements: string | null
  status: PostingStatus
  notes: string | null
  found_on: string
  created_at: string
}

export interface SkillPractice { skill: string; answers: number; correct: number }
export interface ExternalStudy { subject_id: string; minutes: number; session_date: string }

export type Signal = 'lacuna' | 'pouco' | 'em_dia' | 'pouco_pedido' | 'formal' | 'sem_dados'

export interface RadarRow {
  skill: RadarSkill
  /** Distinct postings asking for it (required or nice). */
  postings: number
  required: number
  nice: number
  /** Share of the postings in the sample, 0–100. */
  share: number
  /** Data Quest skills behind it and how many the player has practised. */
  dqTotal: number
  dqPracticed: number
  answers: number
  accuracy: number | null
  /** External minutes in its subject (all time and in the last 7 days). */
  externalMinutes: number
  externalWeek: number
  signal: Signal
  /** First posting that asked for it, to spot what is new this week. */
  firstSeen: string | null
}

/** Samples under these sizes are flagged (operational choice, not statistics). */
export const SAMPLE_TINY = 10
export const SAMPLE_SMALL = 20

/** How much of the market a competency must reach before it is called a gap. */
const DEMAND_GAP = 30
const DEMAND_LOW = 10

export function sampleLabel(n: number): string {
  if (n === 0) return 'Nenhuma vaga cadastrada ainda.'
  if (n < SAMPLE_TINY) return `Amostra muito pequena (${n} ${n === 1 ? 'vaga' : 'vagas'}): use como pista, não como conclusão.`
  if (n < SAMPLE_SMALL) return `Amostra limitada (${n} vagas): já mostra padrões, mas ainda muda bastante.`
  return `${n} vagas: dá para comparar, lembrando que são as vagas que você escolheu, não o mercado inteiro.`
}

/** Postings that count for the comparison: discarded ones stay in the history but leave the numbers. */
export function countedPostings(postings: JobPosting[]): JobPosting[] {
  return postings.filter((p) => p.status !== 'descartada')
}

export function buildRadar(
  postings: JobPosting[], practice: SkillPractice[], sessions: ExternalStudy[], today: string,
  allSkillIds: string[] = Object.keys(SKILLS),
): RadarRow[] {
  const sample = countedPostings(postings)
  const bySkill = new Map(practice.map((p) => [p.skill, p]))
  const weekStart = addDays(today, -6)
  const minutes = (subject: string | undefined, since?: string) => !subject ? 0 : sessions
    .filter((s) => s.subject_id === subject && (!since || s.session_date >= since))
    .reduce((sum, s) => sum + s.minutes, 0)

  return RADAR_SKILLS.map((skill) => {
    const asking = sample.filter((p) => p.required.includes(skill.id) || p.nice.includes(skill.id))
    const required = sample.filter((p) => p.required.includes(skill.id)).length
    const dq = dqSkillsOf(skill, allSkillIds)
    const practised = dq.map((id) => bySkill.get(id)).filter((p): p is SkillPractice => !!p && p.answers > 0)
    const answers = practised.reduce((s, p) => s + p.answers, 0)
    const correct = practised.reduce((s, p) => s + p.correct, 0)
    const share = sample.length ? Math.round((100 * asking.length) / sample.length) : 0
    const row: RadarRow = {
      skill, postings: asking.length, required, nice: asking.length - required, share,
      dqTotal: dq.length, dqPracticed: practised.length, answers,
      accuracy: answers ? Math.round((100 * correct) / answers) : null,
      externalMinutes: minutes(skill.subject), externalWeek: minutes(skill.subject, weekStart),
      signal: 'sem_dados',
      firstSeen: asking.length ? asking.map((p) => p.found_on).sort()[0] : null,
    }
    row.signal = signalOf(row, sample.length)
    return row
  })
}

function signalOf(row: RadarRow, sample: number): Signal {
  if (sample === 0 || row.postings === 0) return 'sem_dados'
  if (row.skill.group === 'formal' && row.skill.id !== 'ingles') return 'formal'
  const studying = row.dqPracticed > 0 || row.externalMinutes > 0
  if (row.share >= DEMAND_GAP && !studying) return 'lacuna'
  // In the game but barely touched: under a third of its topics practised.
  if (row.share >= DEMAND_GAP && row.dqTotal > 0 && row.dqPracticed / row.dqTotal < 1 / 3) return 'pouco'
  if (row.share < DEMAND_LOW && sample >= SAMPLE_TINY) return 'pouco_pedido'
  return 'em_dia'
}

export const SIGNAL_LABEL: Record<Signal, string> = {
  lacuna: 'Lacuna: o mercado pede e você não estudou',
  pouco: 'Pouco praticado para o quanto aparece',
  em_dia: 'Você está estudando',
  pouco_pedido: 'Aparece pouco nas suas vagas',
  formal: 'Requisito formal',
  sem_dados: 'Ainda não apareceu',
}

/** Competencies that appeared for the first time in the last 7 days. */
export function newThisWeek(rows: RadarRow[], today: string): RadarRow[] {
  const weekStart = addDays(today, -6)
  return rows.filter((r) => r.firstSeen && r.firstSeen >= weekStart)
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
