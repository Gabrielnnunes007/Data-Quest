/**
 * "Arquivos Partidos" dataset used by THE GATEKEEPER.
 * The North archive references customers by id; the South archive only kept
 * the legacy customer code, and some of its codes no longer exist.
 */

const q = (s: string) => `'${s.replace(/'/g, "''")}'`

const regions = [
  [1, 'Norte Gelado'],
  [2, 'Sul Ardente'],
  [3, 'Ilhas do Leste'],
] as const

const cities = [
  [1, 'Frostholm', 1],
  [2, 'Eldoria', 1],
  [3, 'Valdris', 2],
  [4, 'Ashford', 2],
  [5, 'Coralin', 3],
] as const

// customer_id, legacy_code, name, city_id
const customers = [
  [1, 'S-101', 'Aldric Ferro', 1],
  [2, 'S-102', 'Brenna Vale', 2],
  [3, 'S-103', 'Corin Lago', 3],
  [4, 'S-104', 'Dalia Rubra', 4],
  [5, 'S-105', 'Evan Brisa', 5],
  [6, 'S-106', 'Freya Gume', 1],
  [7, 'S-107', 'Gunnar Pó', 3],
  [8, 'S-108', 'Hilda Mar', 5],
  [9, 'S-109', 'Ivar Torre', 2],
  [10, 'S-110', 'Juna Cinza', 4],
  [11, 'S-111', 'Kato Prumo', 3],
  [12, 'S-112', 'Liv Sereno', 1],
] as const

// order_id, customer_id, order_date, amount
const northOrders = [
  [1001, 1, '2026-02-03', 120.0], [1002, 2, '2026-02-07', 75.5], [1003, 1, '2026-02-15', 300.0],
  [1004, 6, '2026-03-01', 48.9], [1005, 9, '2026-03-04', 210.0], [1006, 12, '2026-03-11', 99.9],
  [1007, 2, '2026-03-20', 150.0], [1008, 5, '2026-03-28', 62.4], [1009, 6, '2026-04-02', 180.0],
  [1010, 1, '2026-04-09', 45.0], [1011, 9, '2026-04-17', 88.8], [1012, 12, '2026-04-25', 240.0],
  [1013, 8, '2026-05-02', 130.0], [1014, 2, '2026-05-14', 35.0], [1015, 6, '2026-05-21', 95.0],
] as const

// order_id, client_code, order_date, amount
const southOrders = [
  [2001, 'S-103', '2026-02-05', 140.0], [2002, 'S-104', '2026-02-09', 260.0], [2003, 'S-107', '2026-02-18', 55.0],
  [2004, 'S-199', '2026-02-22', 410.0], [2005, 'S-110', '2026-03-02', 77.7], [2006, 'S-103', '2026-03-09', 99.0],
  [2007, 'S-111', '2026-03-15', 315.0], [2008, 'S-104', '2026-03-24', 42.0], [2009, 'S-150', '2026-04-01', 128.0],
  [2010, 'S-107', '2026-04-06', 190.5], [2011, 'S-105', '2026-04-13', 66.0], [2012, 'S-110', '2026-04-27', 205.0],
  [2013, 'S-177', '2026-05-03', 59.9], [2014, 'S-111', '2026-05-12', 85.0], [2015, 'S-103', '2026-05-19', 230.0],
  [2016, 'S-102', '2026-05-26', 112.0],
] as const

export function gatekeeperSql(): string {
  return [
    `CREATE TABLE regions (region_id int PRIMARY KEY, name text NOT NULL);`,
    `CREATE TABLE cities (city_id int PRIMARY KEY, name text NOT NULL, region_id int NOT NULL REFERENCES regions);`,
    `CREATE TABLE customers (customer_id int PRIMARY KEY, legacy_code text UNIQUE NOT NULL, name text NOT NULL, city_id int NOT NULL REFERENCES cities);`,
    `CREATE TABLE north_orders (order_id int PRIMARY KEY, customer_id int NOT NULL REFERENCES customers, order_date date NOT NULL, amount numeric(10,2) NOT NULL);`,
    `CREATE TABLE south_orders (order_id int PRIMARY KEY, client_code text NOT NULL, order_date date NOT NULL, amount numeric(10,2) NOT NULL);`,
    `INSERT INTO regions VALUES\n${regions.map(([id, n]) => `(${id}, ${q(n)})`).join(',\n')};`,
    `INSERT INTO cities VALUES\n${cities.map(([id, n, r]) => `(${id}, ${q(n)}, ${r})`).join(',\n')};`,
    `INSERT INTO customers VALUES\n${customers.map(([id, c, n, city]) => `(${id}, ${q(c)}, ${q(n)}, ${city})`).join(',\n')};`,
    `INSERT INTO north_orders VALUES\n${northOrders.map(([id, c, d, a]) => `(${id}, ${c}, ${q(d)}, ${a.toFixed(2)})`).join(',\n')};`,
    `INSERT INTO south_orders VALUES\n${southOrders.map(([id, c, d, a]) => `(${id}, ${q(c)}, ${q(d)}, ${a.toFixed(2)})`).join(',\n')};`,
  ].join('\n\n')
}
