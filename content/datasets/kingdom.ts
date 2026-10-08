/**
 * "Reino de Eldoria" dataset: the commercial records of the SQL Kingdom.
 * Generated deterministically (seeded PRNG) and validated so that every
 * ordered/ranked exercise has a single correct answer (no ties).
 */

type Store = { id: number; name: string; city: string; region: string; opened: string }
type Product = { id: number; name: string; category: string; price: number }

const stores: Store[] = [
  { id: 1, name: 'Mercado de Eldoria', city: 'Eldoria', region: 'Norte', opened: '2019-03-10' },
  { id: 2, name: 'Forja de Valdris', city: 'Valdris', region: 'Sul', opened: '2020-07-22' },
  { id: 3, name: 'Empório de Myrr', city: 'Myrr', region: 'Leste', opened: '2018-11-05' },
  { id: 4, name: 'Torre de Thornwall', city: 'Thornwall', region: 'Oeste', opened: '2021-01-18' },
  { id: 5, name: 'Bazar de Lunaris', city: 'Lunaris', region: 'Norte', opened: '2022-05-30' },
  { id: 6, name: 'Armazém de Ashford', city: 'Ashford', region: 'Sul', opened: '2017-09-12' },
]

const sellerNames = [
  'Aric', 'Brina', 'Caelum', 'Dara', 'Edrin', 'Faela',
  'Garen', 'Helia', 'Ivo', 'Jora', 'Kael', 'Lyra',
]

const products: Product[] = [
  { id: 1, name: 'Pergaminho de Consulta', category: 'Pergaminhos', price: 12.5 },
  { id: 2, name: 'Grimório de Índices', category: 'Pergaminhos', price: 89.9 },
  { id: 3, name: 'Mapa das Tabelas', category: 'Pergaminhos', price: 34 },
  { id: 4, name: 'Poção de Foco', category: 'Poções', price: 18 },
  { id: 5, name: 'Elixir de Clareza', category: 'Poções', price: 45.5 },
  { id: 6, name: 'Tônico de Memória', category: 'Poções', price: 27.3 },
  { id: 7, name: 'Frasco de Cache', category: 'Poções', price: 62 },
  { id: 8, name: 'Lâmina de Filtro', category: 'Armas', price: 120 },
  { id: 9, name: 'Machado de Partição', category: 'Armas', price: 155 },
  { id: 10, name: 'Arco de Junção', category: 'Armas', price: 98 },
  { id: 11, name: 'Escudo de Integridade', category: 'Armaduras', price: 140 },
  { id: 12, name: 'Elmo de Chave Primária', category: 'Armaduras', price: 76 },
  { id: 13, name: 'Cota de Transações', category: 'Armaduras', price: 210 },
  { id: 14, name: 'Orbe de Agregação', category: 'Artefatos', price: 300 },
  { id: 15, name: 'Cristal de Janela', category: 'Artefatos', price: 245 },
]

const customerNames = [
  'Alda Ventoforte', 'Bram Pedrafria', 'Cira Luzmar', 'Doran Velho', 'Elsa Brumal',
  'Fenrik Alto', 'Gaia Rochedo', 'Hugo Sombral', 'Iara Fontes', 'Jarek Cinza',
  'Kira Solano', 'Leon Marés', 'Mira Ventos', 'Nilo Escarpa', 'Olga Aurora',
  'Pietro Vale', 'Quira Lume', 'Rurik Norte', 'Sel Prado', 'Tomas Ermo',
]
const customerCities = ['Eldoria', 'Valdris', 'Myrr', 'Thornwall', 'Lunaris', 'Ashford']
const tiers = ['bronze', 'prata', 'ouro']

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Sale = {
  date: string
  store: number
  seller: number
  customer: number
  product: number
  qty: number
  price: number
  total: number
}

const START = Date.UTC(2026, 0, 3)
const DAYS = 177 // up to late June 2026
const SALES = 120
const BUYING_CUSTOMERS = 17 // customers 18-20 never bought anything

function isoDay(offset: number): string {
  return new Date(START + offset * 86400000).toISOString().slice(0, 10)
}

function money(n: number): number {
  return Math.round(n * 100) / 100
}

function allDistinct(values: number[]): boolean {
  return new Set(values.map((v) => v.toFixed(2))).size === values.length
}

function sumBy<T>(items: T[], key: (t: T) => number | string, val: (t: T) => number) {
  const m = new Map<number | string, number>()
  for (const it of items) m.set(key(it), money((m.get(key(it)) ?? 0) + val(it)))
  return m
}

function generateSales(seed: number): Sale[] | null {
  const rnd = mulberry32(seed)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)]
  const sales: Sale[] = []
  const sellerDates = new Map<number, Set<string>>()
  const sellerTotals = new Map<number, Set<string>>()
  let guard = 0
  while (sales.length < SALES && guard++ < 20000) {
    const store = pick(stores).id
    const seller = (store - 1) * 2 + 1 + Math.floor(rnd() * 2)
    const date = isoDay(Math.floor(rnd() * DAYS))
    const product = pick(products)
    const qty = 1 + Math.floor(rnd() * 5)
    const total = money(qty * product.price)
    const dates = sellerDates.get(seller) ?? new Set()
    const totals = sellerTotals.get(seller) ?? new Set()
    if (dates.has(date) || totals.has(total.toFixed(2))) continue
    dates.add(date)
    totals.add(total.toFixed(2))
    sellerDates.set(seller, dates)
    sellerTotals.set(seller, totals)
    sales.push({
      date, store, seller, product: product.id, qty, price: product.price, total,
      customer: 1 + Math.floor(rnd() * BUYING_CUSTOMERS),
    })
  }
  if (sales.length < SALES) return null
  sales.sort((a, b) => (a.date === b.date ? a.seller - b.seller : a.date.localeCompare(b.date)))

  // Uniqueness checks so rankings and "top N" questions have one answer.
  const checks = [
    [...sumBy(sales, (s) => s.product, (s) => s.total).values()],
    [...sumBy(sales, (s) => s.store, (s) => s.total).values()],
    [...sumBy(sales, (s) => s.seller, (s) => s.total).values()],
    [...sumBy(sales, (s) => s.date.slice(0, 7), (s) => s.total).values()],
    [...sumBy(sales, (s) => s.customer, (s) => s.total).values()],
    sales.filter((s) => s.date.startsWith('2026-04')).map((s) => s.total),
  ]
  if (!checks.every(allDistinct)) return null
  // every customer 1..17 must have bought at least once
  if (new Set(sales.map((s) => s.customer)).size !== BUYING_CUSTOMERS) return null
  return sales
}

function findSales(): Sale[] {
  for (let seed = 42; seed < 5000; seed++) {
    const sales = generateSales(seed)
    if (sales) return sales
  }
  throw new Error('Could not generate a tie-free kingdom dataset')
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`

export function kingdomSql(): string {
  const sales = findSales()
  const lines: string[] = []
  lines.push(`CREATE TABLE stores (store_id int PRIMARY KEY, name text NOT NULL, city text NOT NULL, region text NOT NULL, opened_on date NOT NULL);`)
  lines.push(`CREATE TABLE sellers (seller_id int PRIMARY KEY, name text NOT NULL, store_id int NOT NULL REFERENCES stores, hired_on date NOT NULL);`)
  lines.push(`CREATE TABLE products (product_id int PRIMARY KEY, name text NOT NULL, category text NOT NULL, unit_price numeric(10,2) NOT NULL);`)
  lines.push(`CREATE TABLE customers (customer_id int PRIMARY KEY, name text NOT NULL, city text, tier text NOT NULL, joined_on date NOT NULL);`)
  lines.push(`CREATE TABLE sales (sale_id int PRIMARY KEY, sale_date date NOT NULL, store_id int NOT NULL REFERENCES stores, seller_id int NOT NULL REFERENCES sellers, customer_id int NOT NULL REFERENCES customers, product_id int NOT NULL REFERENCES products, quantity int NOT NULL, unit_price numeric(10,2) NOT NULL, total numeric(10,2) NOT NULL);`)

  lines.push(`INSERT INTO stores VALUES\n${stores.map((s) => `(${s.id}, ${q(s.name)}, ${q(s.city)}, ${q(s.region)}, ${q(s.opened)})`).join(',\n')};`)

  const sellers = sellerNames.map((name, i) => {
    const hired = isoDay(-900 + i * 61 + (i % 3) * 17)
    return `(${i + 1}, ${q(name)}, ${Math.floor(i / 2) + 1}, ${q(hired)})`
  })
  lines.push(`INSERT INTO sellers VALUES\n${sellers.join(',\n')};`)

  lines.push(`INSERT INTO products VALUES\n${products.map((p) => `(${p.id}, ${q(p.name)}, ${q(p.category)}, ${p.price.toFixed(2)})`).join(',\n')};`)

  const customers = customerNames.map((name, i) => {
    const city = [4, 11, 19].includes(i + 1) ? 'NULL' : q(customerCities[i % customerCities.length])
    return `(${i + 1}, ${q(name)}, ${city}, ${q(tiers[i % 3])}, ${q(isoDay(-400 + i * 19))})`
  })
  lines.push(`INSERT INTO customers VALUES\n${customers.join(',\n')};`)

  lines.push(
    `INSERT INTO sales VALUES\n${sales
      .map((s, i) => `(${i + 1}, ${q(s.date)}, ${s.store}, ${s.seller}, ${s.customer}, ${s.product}, ${s.qty}, ${s.price.toFixed(2)}, ${s.total.toFixed(2)})`)
      .join(',\n')};`,
  )
  lines.push(`CREATE TABLE returns (return_id int PRIMARY KEY, sale_id int NOT NULL REFERENCES sales, returned_on date NOT NULL, reason text, refund numeric(10,2) NOT NULL);`)
  lines.push(`INSERT INTO returns VALUES\n${returnsFor(sales).join(',\n')};`)
  return lines.join('\n\n')
}

/**
 * Returns (devoluções): a deterministic sample of sales, some without a
 * reason (NULL) and some partially refunded. Used by CASE/NULL, dates and
 * business questions.
 */
function returnsFor(sales: Sale[]): string[] {
  const reasons = ['Defeito', 'Arrependimento', null, 'Produto errado', 'Defeito', null, 'Atraso na entrega', 'Arrependimento', null, 'Defeito', 'Produto errado']
  const rows: string[] = []
  sales.forEach((s, i) => {
    const n = rows.length
    if (i % 11 !== 6 || n >= reasons.length) return
    const days = 2 + ((i * 7) % 19)
    const returned = new Date(Date.parse(s.date) + days * 86400000).toISOString().slice(0, 10)
    const refund = n % 3 === 2 ? money(s.total / 2) : s.total
    const reason = reasons[n]
    rows.push(`(${n + 1}, ${i + 1}, ${q(returned)}, ${reason === null ? 'NULL' : q(reason)}, ${refund.toFixed(2)})`)
  })
  return rows
}
