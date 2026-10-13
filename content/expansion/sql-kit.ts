import type { ContextDef, Difficulty, ExerciseDef } from '../types.ts'

/** Authoring shortcuts shared by the SQL expansion files (not a stage: it is never loaded by index.ts). */
type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never
type Hints = [string, string, string]

export const K = 'kingdom'
export const G = 'gatekeeper'
export const L = 'ledger'

/** SQL exercise. `sol` is shown in the explanation followed by `why`. */
export function sq(o: {
  ds?: string
  p: string
  ctx?: ContextDef
  cols: string[]
  sol: string
  sk: string[]
  h: Hints
  why: string
  err?: [string, string][]
  ordered?: boolean
  d?: Difficulty
}): WithoutId<ExerciseDef> {
  return {
    dataset: o.ds ?? K,
    prompt: o.p,
    ...(o.ctx ? { context: o.ctx } : {}),
    ...(o.d ? { difficulty: o.d } : {}),
    expectedColumns: o.cols,
    ...(o.ordered ? { ordered: true } : {}),
    solution: o.sol.trim(),
    skills: o.sk,
    hints: o.h,
    explanation: `${o.sol.trim()}\n\n${o.why}`,
    commonErrors: (o.err ?? []).map(([solution, message]) => ({ solution, message })),
  } as WithoutId<ExerciseDef>
}

/** Single-choice exercise; `ok` is the 0-based index of the right option in the authored order. */
export function ch(o: {
  p: string
  ctx?: ContextDef
  opts: string[]
  ok: number
  sk: string[]
  h: Hints
  why: string
  err?: [number, string][]
  d?: Difficulty
}): WithoutId<ExerciseDef> {
  return {
    kind: 'choice',
    prompt: o.p,
    ...(o.ctx ? { context: o.ctx } : {}),
    ...(o.d ? { difficulty: o.d } : {}),
    options: o.opts,
    correct: o.ok,
    skills: o.sk,
    hints: o.h,
    explanation: o.why,
    commonErrors: (o.err ?? []).map(([option, message]) => ({ option, message })),
  } as WithoutId<ExerciseDef>
}

/** Typed-answer exercise. */
export function an(o: {
  p: string
  ctx?: ContextDef
  ans: (string | number)[]
  fmt?: 'number' | 'text'
  sk: string[]
  h: Hints
  why: string
  err?: [string | number, string][]
  d?: Difficulty
}): WithoutId<ExerciseDef> {
  return {
    kind: 'answer',
    prompt: o.p,
    ...(o.ctx ? { context: o.ctx } : {}),
    ...(o.d ? { difficulty: o.d } : {}),
    answers: o.ans,
    format: o.fmt ?? 'number',
    skills: o.sk,
    hints: o.h,
    explanation: o.why,
    commonErrors: (o.err ?? []).map(([answer, message]) => ({ answer, message })),
  } as WithoutId<ExerciseDef>
}

/** Code snippet context. */
export const code = (source: string, text?: string): ContextDef => ({ ...(text ? { text } : {}), code: { language: 'sql', source } })
export const tbl = (caption: string, columns: string[], rows: (string | number | null)[][]): ContextDef => ({ table: { caption, columns, rows } })
