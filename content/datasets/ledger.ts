/**
 * "Livro-razão da Guilda" dataset: the merchants' guild of Eldoria merged the
 * ledgers of two old systems (the "novo" one and the "legado" one) and the
 * result is DIRTY ON PURPOSE. It is the practice ground of the stages about
 * data quality (sql-dirty-data) and query investigation (sql-investigation).
 *
 * Deliberate problems (keep them: exercises depend on every one of them):
 *
 * clients
 *  - names with stray spaces and inconsistent case ('doran velho', 'FENRIK ALTO', 'Elsa Brumal  ');
 *  - the same person registered more than once: emails that only differ by
 *    case and spaces (Bram: 2, 18, 21; Cira: 3, 17; Hugo: 8, 23);
 *  - "disguised" missing values: email NULL or '' ; city NULL, '' or 'N/A';
 *  - city spelled in several ways ('Eldoria', 'eldoria', 'VALDRIS', ' Lunaris', 'Myrr ');
 *  - signup_date out of range: the placeholder 1900-01-01 (client 16) and a
 *    date in the future 2027-03-01 (client 24).
 *  - client 20 signed up on 2026-05-10 but has an order of 2026-04-23
 *    (bought before signing up: an inconsistency between tables);
 *  - clients 11, 22 and 24 never ordered.
 *
 * items
 *  - category with inconsistent case and trailing spaces ('armas', 'ARMADURAS ', 'poções ').
 *    Only ASCII letters vary in case, so LOWER/INITCAP behave the same under any locale.
 *
 * orders (one row per imported entry; entry_id is the only real key)
 *  - double import: 6 entries are exact copies of earlier ones (same order_ref
 *    and the same content, new entry_id);
 *  - a correction: order G-1012 was imported as 'pendente' and later again as
 *    'pago' (the latest entry_id is the valid version);
 *  - orphan client_id: 99 (2 entries) and 77 (1 entry) do not exist in clients;
 *    2 entries have client_id NULL;
 *  - item_code written in other ways ('p-03', ' P-05', 'P-07 '): FALSE orphans,
 *    they match after UPPER(TRIM()); 'P-99' is a true orphan;
 *  - quantity out of range: 0, -2 and 500 (typo for 5); amount NULL in one entry;
 *  - order_date out of range: 1900-01-01 (placeholder) and 2062-03-15 (typo for 2026);
 *  - status in several spellings: 'pago', 'PAGO', 'Pago ', 'cancelado',
 *    'Cancelado', 'pendente', 'pendente '.
 *
 * payments (text exported by the two systems)
 *  - paid_on as text: 'YYYY-MM-DD' (source 'novo') or 'DD/MM/YYYY' (source 'legado');
 *  - amount_text as text: '240.00' (novo) or 'R$ 98,00' (legado);
 *  - method in several spellings ('pix', 'PIX ', 'cartao', 'Cartao', 'dinheiro');
 *  - payments of orders that do not exist (G-0999, G-2001) and one order paid twice (G-1020).
 */

const q = (s: string) => `'${s.replace(/'/g, "''")}'`
const lit = (v: string | number | null) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : q(v))

// client_id, name, email, city, signup_date
const clients: [number, string, string | null, string | null, string][] = [
  [1, 'Alda Ventoforte', 'alda@guilda.el', 'Eldoria', '2025-01-10'],
  [2, 'Bram Pedrafria', 'bram@guilda.el', 'Valdris', '2025-01-22'],
  [3, 'Cira Luzmar', 'cira@guilda.el', 'Myrr', '2025-02-03'],
  [4, 'doran velho', 'doran@guilda.el', 'eldoria', '2025-02-15'],
  [5, 'Elsa Brumal  ', 'elsa@guilda.el', 'Thornwall', '2025-03-01'],
  [6, 'FENRIK ALTO', 'fenrik@guilda.el', ' Lunaris', '2025-03-12'],
  [7, 'Gaia Rochedo', null, 'Ashford', '2025-03-30'],
  [8, 'Hugo Sombral', 'hugo@guilda.el', 'VALDRIS', '2025-04-08'],
  [9, 'Iara Fontes', '', null, '2025-04-19'],
  [10, 'Jarek Cinza', 'jarek@guilda.el', 'Myrr ', '2025-05-02'],
  [11, 'Kira Solano', 'kira@guilda.el', '', '2025-05-14'],
  [12, 'Leon Mares', 'leon@guilda.el', 'Eldoria', '2025-05-28'],
  [13, 'Mira Ventos', 'mira@guilda.el', 'N/A', '2025-06-09'],
  [14, 'Nilo Escarpa', 'nilo@guilda.el', 'Thornwall', '2025-06-21'],
  [15, 'Olga Aurora', 'olga@guilda.el', 'Lunaris', '2025-07-04'],
  [16, 'Pietro Vale', 'pietro@guilda.el', 'ashford', '1900-01-01'],
  [17, ' Cira Luzmar', 'CIRA@guilda.el ', 'Myrr', '2025-08-11'],
  [18, 'Bram Pedrafria', 'Bram@Guilda.el', 'Valdris', '2025-09-02'],
  [19, 'Quira Lume', 'quira@guilda.el', 'Valdris', '2025-09-15'],
  [20, 'Rurik Norte', 'rurik@guilda.el', 'Eldoria', '2026-05-10'],
  [21, 'bram pedrafria', ' bram@guilda.el', 'valdris', '2025-11-20'],
  [22, 'Sel Prado', 'sel@guilda.el', 'Myrr', '2025-12-05'],
  [23, 'Hugo Sombral', 'hugo@guilda.el', 'Valdris', '2026-01-07'],
  [24, 'Tomas Ermo', null, 'Ashford', '2027-03-01'],
]

// item_code, name, category, unit_price
const items: [string, string, string, number][] = [
  ['P-01', 'Lâmina de Filtro', 'Armas', 120],
  ['P-02', 'Arco de Junção', 'armas', 98],
  ['P-03', 'Escudo de Integridade', 'Armaduras', 140],
  ['P-04', 'Elmo de Chave Primária', 'ARMADURAS ', 76],
  ['P-05', 'Pergaminho de Consulta', 'Pergaminhos', 12.5],
  ['P-06', 'Mapa das Tabelas', 'pergaminhos', 34],
  ['P-07', 'Orbe de Agregação', 'Artefatos', 300],
  ['P-08', 'Cristal de Janela', 'Artefatos', 245],
  ['P-09', 'Frasco de Cache', 'Poções', 62],
  ['P-10', 'Tônico de Memória', 'poções ', 27.3],
]

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Order = {
  entry: number; ref: string; client: number | null; item: string; date: string
  qty: number; amount: number | null; status: string
}

const money = (n: number) => Math.round(n * 100) / 100
const price = (code: string) => items.find(([c]) => c === code.trim().toUpperCase())?.[3] ?? 50

// Clients that place orders (11, 22 and 24 never order; 17, 18, 21, 23 are duplicate records still in use).
const buyers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23]
const statuses = ['pago', 'pago', 'pago', 'PAGO', 'pago', 'Pago ', 'pago', 'cancelado', 'pago', 'pendente', 'pago', 'Cancelado', 'pago', 'pendente ']

function baseOrders(): Order[] {
  const rnd = mulberry32(2026)
  const out: Order[] = []
  const start = Date.UTC(2026, 0, 5)
  for (let k = 1; k <= 70; k++) {
    const day = Math.floor(((k - 1) * 172) / 70) + Math.floor(rnd() * 2)
    const date = new Date(start + day * 86400000).toISOString().slice(0, 10)
    const client = buyers[Math.floor(rnd() * buyers.length)]
    const item = items[Math.floor(rnd() * items.length)][0]
    const qty = 1 + Math.floor(rnd() * 4)
    out.push({ entry: k, ref: `G-${1000 + k}`, client, item, date, qty, amount: money(qty * price(item)), status: statuses[k % statuses.length] })
  }
  return out
}

function ledgerOrders(): Order[] {
  const o = baseOrders()
  const at = (ref: string) => o.find((x) => x.ref === ref)!
  // item codes typed in other ways (false orphans) and one true orphan
  at('G-1009').item = 'p-03'; at('G-1009').amount = money(at('G-1009').qty * 140)
  at('G-1024').item = ' P-05'; at('G-1024').amount = money(at('G-1024').qty * 12.5)
  at('G-1041').item = 'P-07 '; at('G-1041').amount = money(at('G-1041').qty * 300)
  at('G-1057').item = 'P-99'; at('G-1057').amount = 80
  // orphan and missing clients
  at('G-1015').client = 99
  at('G-1038').client = 99
  at('G-1052').client = 77
  at('G-1027').client = null
  at('G-1063').client = null
  // quantities out of range
  at('G-1018').qty = 0; at('G-1018').amount = 0
  at('G-1033').qty = -2; at('G-1033').amount = money(-2 * price(at('G-1033').item))
  at('G-1046').qty = 500; at('G-1046').amount = money(500 * price(at('G-1046').item))
  at('G-1060').amount = null
  // dates out of range
  at('G-1021').date = '1900-01-01'
  at('G-1049').date = '2062-03-15'
  // the correction: G-1012 first imported as pending
  at('G-1012').status = 'pendente'
  const copies = ['G-1004', 'G-1013', 'G-1029', 'G-1036', 'G-1044', 'G-1066'].map((ref, i) => ({ ...at(ref), entry: 71 + i }))
  const correction = { ...at('G-1012'), entry: 77, status: 'pago' }
  return [...o, ...copies, correction]
}

type Payment = { id: number; ref: string; paidOn: string; amountText: string; method: string; source: 'novo' | 'legado' }

function ledgerPayments(orders: Order[]): Payment[] {
  const methods = ['pix', 'cartao', 'PIX ', 'dinheiro', 'Cartao', 'pix', 'cartao']
  const seen = new Set<string>()
  const out: Payment[] = []
  const add = (ref: string, date: string, amount: number, k: number) => {
    const legacy = k % 3 === 1
    const [y, m, d] = date.split('-')
    out.push({
      id: out.length + 1,
      ref,
      paidOn: legacy ? `${d}/${m}/${y}` : date,
      amountText: legacy ? `R$ ${amount.toFixed(2).replace('.', ',')}` : amount.toFixed(2),
      method: methods[k % methods.length],
      source: legacy ? 'legado' : 'novo',
    })
  }
  let k = 0
  for (const ord of orders) {
    const paid = ord.status.trim().toLowerCase() === 'pago'
    if (!paid || seen.has(ord.ref) || ord.amount === null || ord.amount <= 0 || ord.qty > 100) continue
    if (ord.date < '2026-01-01' || ord.date > '2026-12-31') continue
    seen.add(ord.ref)
    const pay = new Date(Date.parse(ord.date) + (1 + (k % 4)) * 86400000).toISOString().slice(0, 10)
    add(ord.ref, pay, ord.amount, k++)
  }
  // an order paid twice and payments of orders that do not exist
  const twice = out.find((p) => p.ref === 'G-1020')
  if (twice) out.push({ ...twice, id: out.length + 1 })
  add('G-0999', '2026-02-11', 150, 1)
  add('G-2001', '2026-06-27', 64.5, 2)
  return out
}

export function ledgerSql(): string {
  const orders = ledgerOrders()
  const payments = ledgerPayments(orders)
  return [
    `CREATE TABLE clients (client_id int PRIMARY KEY, name text NOT NULL, email text, city text, signup_date date NOT NULL);`,
    `CREATE TABLE items (item_code text PRIMARY KEY, name text NOT NULL, category text NOT NULL, unit_price numeric(10,2) NOT NULL);`,
    `CREATE TABLE orders (entry_id int PRIMARY KEY, order_ref text NOT NULL, client_id int, item_code text NOT NULL, order_date date NOT NULL, quantity int NOT NULL, amount numeric(10,2), status text NOT NULL);`,
    `CREATE TABLE payments (payment_id int PRIMARY KEY, order_ref text NOT NULL, paid_on text NOT NULL, amount_text text NOT NULL, method text NOT NULL, source text NOT NULL);`,
    `INSERT INTO clients VALUES\n${clients.map((c) => `(${c.map(lit).join(', ')})`).join(',\n')};`,
    `INSERT INTO items VALUES\n${items.map(([c, n, cat, p]) => `(${q(c)}, ${q(n)}, ${q(cat)}, ${p.toFixed(2)})`).join(',\n')};`,
    `INSERT INTO orders VALUES\n${orders
      .map((o) => `(${o.entry}, ${q(o.ref)}, ${lit(o.client)}, ${q(o.item)}, ${q(o.date)}, ${o.qty}, ${o.amount === null ? 'NULL' : o.amount.toFixed(2)}, ${q(o.status)})`)
      .join(',\n')};`,
    `INSERT INTO payments VALUES\n${payments
      .map((p) => `(${p.id}, ${q(p.ref)}, ${q(p.paidOn)}, ${q(p.amountText)}, ${q(p.method)}, ${q(p.source)})`)
      .join(',\n')};`,
  ].join('\n\n')
}
