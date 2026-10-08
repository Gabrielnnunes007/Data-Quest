/**
 * "Floresta Viva" dataset used by the Python Forest campaign.
 *
 * The Guild of Collectors harvests herbs, fungi, resins and fruits in four
 * zones of the forest and sells them to alchemists. Tables:
 *  - collectors      clean registry (collector 10 never harvested)
 *  - species         catalog with price per kg (species 13 is NOT in it, but appears in harvests)
 *  - harvests        clean harvests jan-jun/2026 (for merge, dates, reshape)
 *  - harvests_2025   archive jul-dec/2025 with the same columns (for concat)
 *  - orders          alchemist orders with shipping and delivery dates (some NULL)
 *  - field_log       RAW field notebook: messy text, numbers stored as text,
 *                    NULLs, exact duplicate rows (for the cleaning stage)
 * Generated deterministically (seeded PRNG) and checked so aggregates used
 * by ranked/ordered exercises have no ties.
 */

const q = (s: string) => `'${s.replace(/'/g, "''")}'`
const lit = (v: string | number | null) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : q(v))

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const money = (n: number) => Math.round(n * 100) / 100
const day = (start: number, offset: number) => new Date(start + offset * 86400000).toISOString().slice(0, 10)

const ZONES = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']

// id, name, guild, home zone index, joined_on
const collectors: [number, string, string, number, string][] = [
  [1, 'Ayla Musgo', 'Raiz', 0, '2023-02-14'],
  [2, 'Bento Carvalho', 'Copa', 1, '2022-08-03'],
  [3, 'Cora Samambaia', 'Musgo', 2, '2024-01-20'],
  [4, 'Davi Junco', 'Raiz', 3, '2021-11-09'],
  [5, 'Elora Cipreste', 'Copa', 0, '2024-06-30'],
  [6, 'Fausto Liquen', 'Musgo', 1, '2020-05-17'],
  [7, 'Gaia Orvalho', 'Raiz', 2, '2025-03-02'],
  [8, 'Heron Seiva', 'Copa', 3, '2023-09-25'],
  [9, 'Iris Bétula', 'Musgo', 0, '2022-12-11'],
  [10, 'Joel Espinho', 'Raiz', 1, '2025-10-06'],
]

// id, name, category, price_kg
const species: [number, string, string, number][] = [
  [1, 'Musgo-lunar', 'Fungo', 42.5],
  [2, 'Cogumelo-rubi', 'Fungo', 88],
  [3, 'Trufa-sombria', 'Fungo', 215],
  [4, 'Erva-de-orvalho', 'Erva', 18.4],
  [5, 'Sálvia-prateada', 'Erva', 27.9],
  [6, 'Raiz-de-ferro', 'Erva', 33.5],
  [7, 'Folha-de-vigília', 'Erva', 12.75],
  [8, 'Resina-âmbar', 'Resina', 120],
  [9, 'Seiva-azul', 'Resina', 64.2],
  [10, 'Baga-noturna', 'Fruto', 23.6],
  [11, 'Pinha-de-cristal', 'Fruto', 51],
  [12, 'Fruto-de-brasa', 'Fruto', 37.8],
]
const priceOf = (id: number) => species.find((s) => s[0] === id)?.[3] ?? 45

type Harvest = { id: number; date: string; collector: number; species: number; zone: string; kg: number; value: number }

function genHarvests(seed: number, n: number, start: number, days: number, firstId: number, orphans: boolean): Harvest[] {
  const rnd = mulberry32(seed)
  const out: Harvest[] = []
  for (let i = 0; i < n; i++) {
    const collector = 1 + Math.floor(rnd() * 9)
    const home = collectors[collector - 1][3]
    const zone = ZONES[rnd() < 0.65 ? home : Math.floor(rnd() * 4)]
    let sp = 1 + Math.floor(rnd() * 12)
    if (orphans && (i === 17 || i === 64 || i === 111)) sp = 13
    const kg = Math.round((0.6 + rnd() * 14) * 100) / 100
    out.push({ id: 0, date: day(start, Math.floor(rnd() * days)), collector, species: sp, zone, kg, value: money(kg * priceOf(sp)) })
  }
  out.sort((a, b) => (a.date === b.date ? a.collector - b.collector : a.date.localeCompare(b.date)))
  out.forEach((h, i) => { h.id = firstId + i })
  return out
}

function distinct(values: number[]) {
  return new Set(values.map((v) => v.toFixed(2))).size === values.length
}
function sums<T>(items: T[], key: (t: T) => string | number, val: (t: T) => number) {
  const m = new Map<string | number, number>()
  for (const it of items) m.set(key(it), money((m.get(key(it)) ?? 0) + val(it)))
  return [...m.values()]
}

function okHarvests(h: Harvest[]): boolean {
  const checks = [
    sums(h, (x) => x.collector, (x) => x.value),
    sums(h, (x) => x.collector, (x) => x.kg),
    sums(h, (x) => x.species, (x) => x.value),
    sums(h, (x) => x.species, (x) => x.kg),
    sums(h, (x) => x.zone, (x) => x.value),
    sums(h, (x) => x.date.slice(0, 7), (x) => x.value),
    sums(h, (x) => `${x.zone}|${x.date.slice(0, 7)}`, (x) => x.value),
    sums(h, (x) => `${x.collector}|${x.date.slice(0, 7)}`, (x) => x.value),
    h.map((x) => x.value),
    h.map((x) => x.kg),
  ]
  if (!checks.every(distinct)) return false
  if (new Set(h.map((x) => x.species)).size < 13) return false
  return true
}

function findHarvests(): Harvest[] {
  for (let seed = 7; seed < 20000; seed++) {
    const h = genHarvests(seed, 140, Date.UTC(2026, 0, 2), 178, 1, true)
    if (okHarvests(h)) return h
  }
  throw new Error('no tie-free forest harvests')
}

function archive(): Harvest[] {
  for (let seed = 900; seed < 20000; seed++) {
    const h = genHarvests(seed, 36, Date.UTC(2025, 6, 1), 183, 1001, false)
    if (distinct(sums(h, (x) => x.collector, (x) => x.value)) && distinct(h.map((x) => x.value))) return h
  }
  throw new Error('no archive')
}

const CLIENTS = ['Alquimista Vesna', 'Botica do Corvo', 'Torre de Ébano', 'Ordem da Névoa', 'Casa Mirtilo', 'Laboratório Faísca']

function genOrders(): string[] {
  for (let seed = 300; seed < 20000; seed++) {
    const rnd = mulberry32(seed)
    const rows: { id: number; client: string; ordered: string; shipped: string | null; delivered: string | null; amount: number; status: string }[] = []
    const start = Date.UTC(2026, 0, 5)
    for (let i = 0; i < 60; i++) {
      const off = Math.floor(rnd() * 170)
      const client = CLIENTS[Math.floor(rnd() * CLIENTS.length)]
      const amount = money(60 + rnd() * 900)
      const r = rnd()
      const ship = 1 + Math.floor(rnd() * 6)
      const deliv = 1 + Math.floor(rnd() * 12)
      let status = 'entregue'
      if (r < 0.08) status = 'cancelado'
      else if (off > 150 && r < 0.5) status = 'pendente'
      else if (off > 140 && r < 0.8) status = 'em trânsito'
      rows.push({
        id: 0, client, ordered: day(start, off), amount, status,
        shipped: status === 'cancelado' || status === 'pendente' ? null : day(start, off + ship),
        delivered: status === 'entregue' ? day(start, off + ship + deliv) : null,
      })
    }
    rows.sort((a, b) => a.ordered.localeCompare(b.ordered) || a.amount - b.amount)
    rows.forEach((o, i) => { o.id = 501 + i })
    const delivered = rows.filter((o) => o.status === 'entregue')
    const leads = delivered.map((o) => (Date.parse(o.delivered!) - Date.parse(o.ordered)) / 86400000)
    const avgByClient = CLIENTS.map((c) => {
      const l = delivered.filter((o) => o.client === c).map((o) => (Date.parse(o.delivered!) - Date.parse(o.ordered)) / 86400000)
      return l.reduce((s, x) => s + x, 0) / Math.max(l.length, 1)
    })
    const okTies = distinct(rows.map((o) => o.amount)) && distinct(sums(rows, (o) => o.client, (o) => o.amount)) &&
      distinct(avgByClient) && distinct(sums(rows, (o) => o.ordered.slice(0, 7), (o) => o.amount))
    const statuses = new Set(rows.map((o) => o.status))
    if (okTies && statuses.size === 4 && rows.filter((o) => o.status !== 'entregue').length >= 6 && Math.max(...leads) > 12) {
      return rows.map((o) => `(${o.id}, ${q(o.client)}, ${q(o.ordered)}, ${lit(o.shipped)}, ${lit(o.delivered)}, ${o.amount.toFixed(2)}, ${q(o.status)})`)
    }
  }
  throw new Error('no orders')
}

/**
 * Raw field notebook. Each row is typed by hand in the forest: names and
 * species with stray spaces and random case, zones written in several ways,
 * weights as text ("12,5", " 8.0 ", "n/d", NULL), dates as text, missing
 * quality grades and exact duplicate rows (the notebook was synced twice).
 */
function fieldLog(): string[] {
  const rnd = mulberry32(2026)
  const zoneVariants: Record<string, string[]> = {
    'Bosque Norte': ['Bosque Norte', 'bosque norte', ' BOSQUE NORTE', 'B. Norte'],
    'Vale Sombrio': ['Vale Sombrio', 'vale sombrio ', 'VALE SOMBRIO', 'Vale  Sombrio'],
    'Clareira Dourada': ['Clareira Dourada', 'clareira dourada', 'CLAREIRA DOURADA '],
    'Pântano Antigo': ['Pântano Antigo', 'pântano antigo', ' Pântano Antigo '],
  }
  const caseVariant = (s: string, i: number) =>
    [s, s.toUpperCase(), `  ${s}`, `${s.toLowerCase()} `, s, ` ${s.toLowerCase()}`][i % 6]
  const grades = ['A', 'B', 'C']
  const rows: string[] = []
  const base: string[] = []
  for (let i = 1; i <= 48; i++) {
    const c = collectors[Math.floor(rnd() * 9)]
    const sp = species[Math.floor(rnd() * 12)]
    const zone = ZONES[rnd() < 0.7 ? c[3] : Math.floor(rnd() * 4)]
    const zv = zoneVariants[zone][Math.floor(rnd() * zoneVariants[zone].length)]
    const kgNum = Math.round((0.5 + rnd() * 12) * 10) / 10
    let kg: string | null = kgNum.toFixed(1)
    if (i % 5 === 0) kg = kgNum.toFixed(1).replace('.', ',')
    if (i % 9 === 4) kg = ` ${kgNum.toFixed(1)} `
    if (i === 11 || i === 29 || i === 41) kg = 'n/d'
    if (i === 23 || i === 37) kg = null
    const date: string | null = i === 19 || i === 44 ? null : day(Date.UTC(2026, 3, 1), Math.floor((i - 1) * 1.25))
    const grade: string | null = i % 7 === 3 ? null : grades[Math.floor(rnd() * 3)]
    const row = `(${i}, ${lit(date)}, ${q(caseVariant(c[1], i + Math.floor(rnd() * 3)))}, ${q(caseVariant(sp[1], i * 5))}, ${q(zv)}, ${lit(kg)}, ${lit(grade)})`
    base.push(row)
  }
  for (const [i, row] of base.entries()) {
    rows.push(row)
    if ([6, 14, 21, 33, 40].includes(i + 1)) rows.push(row)
  }
  return rows
}

export function forestSql(): string {
  const harvests = findHarvests()
  const old = archive()
  const harvestRows = (h: Harvest[]) => h.map((x) => `(${x.id}, ${q(x.date)}, ${x.collector}, ${x.species}, ${q(x.zone)}, ${x.kg.toFixed(2)}, ${x.value.toFixed(2)})`).join(',\n')
  return [
    `CREATE TABLE collectors (collector_id int PRIMARY KEY, name text NOT NULL, guild text NOT NULL, home_zone text NOT NULL, joined_on date NOT NULL);`,
    `INSERT INTO collectors VALUES\n${collectors.map((c) => `(${c[0]}, ${q(c[1])}, ${q(c[2])}, ${q(ZONES[c[3]])}, ${q(c[4])})`).join(',\n')};`,
    `CREATE TABLE species (species_id int PRIMARY KEY, name text NOT NULL, category text NOT NULL, price_kg numeric(10,2) NOT NULL);`,
    `INSERT INTO species VALUES\n${species.map((s) => `(${s[0]}, ${q(s[1])}, ${q(s[2])}, ${s[3].toFixed(2)})`).join(',\n')};`,
    `CREATE TABLE harvests (harvest_id int PRIMARY KEY, harvest_date date NOT NULL, collector_id int NOT NULL, species_id int NOT NULL, zone text NOT NULL, kg numeric(8,2) NOT NULL, value numeric(10,2) NOT NULL);`,
    `INSERT INTO harvests VALUES\n${harvestRows(harvests)};`,
    `CREATE TABLE harvests_2025 (harvest_id int PRIMARY KEY, harvest_date date NOT NULL, collector_id int NOT NULL, species_id int NOT NULL, zone text NOT NULL, kg numeric(8,2) NOT NULL, value numeric(10,2) NOT NULL);`,
    `INSERT INTO harvests_2025 VALUES\n${harvestRows(old)};`,
    `CREATE TABLE orders (order_id int PRIMARY KEY, client text NOT NULL, ordered_on date NOT NULL, shipped_on date, delivered_on date, amount numeric(10,2) NOT NULL, status text NOT NULL);`,
    `INSERT INTO orders VALUES\n${genOrders().join(',\n')};`,
    `CREATE TABLE field_log (log_id int, logged_on text, collector text, species text, zone text, kg text, quality text);`,
    `INSERT INTO field_log VALUES\n${fieldLog().join(',\n')};`,
  ].join('\n\n')
}
