/**
 * Result fingerprints used to verify SQL answers without shipping the answers.
 *
 * The seed build script runs the reference solutions and stores only these
 * hashes in a private schema. The browser runs the player's query in a local
 * Postgres (PGlite), computes the same hashes and the server compares them.
 * Both sides MUST use this exact module, so keep it dependency-free.
 */

export type Cell = unknown
export type Row = Cell[]

const NUMERIC_RE = /^-?\d+(\.\d+)?$/

/** Normalizes a single value so that equivalent answers hash identically. */
export function normalizeValue(value: Cell, nullAsZero = false): string {
  if (value === null || value === undefined) return nullAsZero ? '0.00' : 'null'
  if (typeof value === 'bigint') return Number(value).toFixed(2)
  if (typeof value === 'number') return roundTo2(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const text = String(value).trim()
  if (NUMERIC_RE.test(text)) return roundTo2(Number(text))
  return text
}

function roundTo2(n: number): string {
  const rounded = Math.round((n + Math.sign(n) * Number.EPSILON) * 100) / 100
  return (Object.is(rounded, -0) ? 0 : rounded).toFixed(2)
}

export async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Fingerprint of a whole result set. Column names and column order are
 * ignored (values inside a row are sorted). Row order only matters when
 * `ordered` is true.
 */
export async function resultSetFingerprint(rows: Row[], ordered: boolean): Promise<string> {
  const lines = rows.map((row) =>
    row
      .map((v) => normalizeValue(v))
      .sort()
      .join('␟'),
  )
  if (!ordered) lines.sort()
  return sha256(`${ordered ? 'rso' : 'rs'}|${lines.join('\n')}`)
}

/**
 * Fingerprint of a single column keyed by one or more key columns.
 * Used by boss objectives: the player may name and order columns freely,
 * only the (key -> value) pairs matter. NULL counts as 0 here, so both
 * `LAG(x)` and `COALESCE(LAG(x), 0)` are accepted.
 */
export async function columnFingerprint(
  keyColumns: string[],
  keyValues: Row[],
  values: Cell[],
): Promise<string> {
  const lines = values.map(
    (v, i) => `${keyValues[i].map((k) => normalizeValue(k)).join(',')}=>${normalizeValue(v, true)}`,
  )
  lines.sort()
  return sha256(`k=${keyColumns.map((k) => k.toLowerCase()).join(',')}|${lines.join('\n')}`)
}

/**
 * Computes every candidate fingerprint for a query result: one per
 * (key set, non-key column) pair present in the result, plus the result set
 * fingerprint. The server checks if any of them matches an objective.
 */
export async function candidateFingerprints(
  fields: string[],
  rows: Row[],
  keySets: string[][],
): Promise<string[]> {
  const lower = fields.map((f) => f.toLowerCase())
  const out = new Set<string>([await resultSetFingerprint(rows, false)])

  for (const keys of keySets) {
    const keyIdx = keys.map((k) => lower.indexOf(k.toLowerCase()))
    if (keyIdx.some((i) => i < 0)) continue
    const keyValues = rows.map((r) => keyIdx.map((i) => r[i]))
    for (let col = 0; col < fields.length; col++) {
      if (keyIdx.includes(col)) continue
      out.add(await columnFingerprint(keys, keyValues, rows.map((r) => r[col])))
    }
  }
  return [...out]
}

// ---------------------------------------------------------------------------
// Typed answers (choice / short answer). The scope (exercise or objective id)
// is part of the hash so the same answer never matches a different question.
// ---------------------------------------------------------------------------

export type AnswerFormat = 'number' | 'text'

/**
 * Normalizes a typed answer: case, accents, spacing and trailing punctuation
 * are ignored. Numbers accept comma or dot as decimal separator, plus
 * optional "R$" / "%" decorations ("1.234,5" is not a number: no thousands).
 */
/**
 * Accepts thousands separators in both styles: "52.000" and "52.000,50"
 * (Brazilian) or "50,000" and "50,000.50" (American). Otherwise a single comma
 * is the decimal separator. Groups must be exactly 3 digits after a non-zero
 * lead, so "0.125" and "3.5" stay decimals.
 */
function toPlainNumber(text: string): string {
  if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(text)) return text.replace(/\./g, '').replace(',', '.')
  if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(text)) return text.replace(/,/g, '')
  return text.replace(',', '.')
}

export function normalizeAnswer(raw: string | number, format: AnswerFormat = 'text'): string {
  const text = String(raw).trim()
  if (format === 'number') {
    const compact = toPlainNumber(text.replace(/r\$|%|\s/gi, ''))
    if (/^-?\d+(\.\d+)?$/.test(compact)) return roundTo2(Number(compact))
  }
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/[.!?;]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function choiceFingerprint(scope: string, optionIndex: number): Promise<string> {
  return sha256(`c|${scope}|${optionIndex}`)
}

export function answerFingerprint(scope: string, raw: string | number, format: AnswerFormat = 'text'): Promise<string> {
  return sha256(`a|${scope}|${normalizeAnswer(raw, format)}`)
}
