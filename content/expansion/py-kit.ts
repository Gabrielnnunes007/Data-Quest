import type { ContextDef, Difficulty } from '../types.ts'
import type { NewMission } from './helpers.ts'

/**
 * Compact authoring helpers shared by the Python expansion stages (py-io,
 * py-exceptions, py-eda, py-debug, py-pipeline and ext-python). They only
 * build the plain objects the content types already describe.
 */
type Ex = NewMission['exercises'][number]
type H3 = [string, string, string]

export const F = 'forest'
export const K = 'kingdom'

/** Template-literal helper that keeps backslashes and newlines of Python code intact. */
export const py = String.raw

interface CodeOpt {
  ds?: string
  d?: Difficulty
  starter?: string
  ordered?: boolean
  ctx?: ContextDef
  /** Wrong solutions with the message that names the mistake. */
  errs?: [string, string][]
}

/** A Python exercise. The explanation is the commented solution plus the reason it works. */
export function code(prompt: string, cols: string[], solution: string, skills: string[], hints: H3, why: string, o: CodeOpt = {}): Ex {
  return {
    kind: 'python', dataset: o.ds ?? F, prompt, expectedColumns: cols, solution,
    ...(o.d ? { difficulty: o.d } : {}),
    ...(o.starter ? { starter: o.starter } : {}),
    ...(o.ordered ? { ordered: true } : {}),
    ...(o.ctx ? { context: o.ctx } : {}),
    skills, hints,
    explanation: `${solution}\n\n${why}`,
    ...(o.errs?.length ? { commonErrors: o.errs.map(([s, message]) => ({ solution: s, message })) } : {}),
  } as Ex
}

interface PickOpt { d?: Difficulty; ctx?: ContextDef }

/** A single-choice exercise. `errs` names wrong options (0-based, in the authored order). */
export function pick(prompt: string, options: string[], correct: number, skills: string[], hints: H3, why: string, errs: [number, string][] = [], o: PickOpt = {}): Ex {
  return {
    kind: 'choice', prompt, options, correct, explanation: why, skills, hints,
    ...(o.d ? { difficulty: o.d } : {}),
    ...(o.ctx ? { context: o.ctx } : {}),
    ...(errs.length ? { commonErrors: errs.map(([option, message]) => ({ option, message })) } : {}),
  } as Ex
}

/** A typed-answer exercise (number by default). */
export function num(prompt: string, answers: (string | number)[], skills: string[], hints: H3, why: string, errs: [string | number, string][] = [], o: PickOpt & { text?: boolean } = {}): Ex {
  return {
    kind: 'answer', prompt, answers, format: o.text ? 'text' : 'number', explanation: why, skills, hints,
    ...(o.d ? { difficulty: o.d } : {}),
    ...(o.ctx ? { context: o.ctx } : {}),
    ...(errs.length ? { commonErrors: errs.map(([answer, message]) => ({ answer, message })) } : {}),
  } as Ex
}

/** Code shown as context of an exercise. */
export const snippet = (source: string, text?: string): ContextDef => ({ ...(text ? { text } : {}), code: { language: 'python', source } })

/** Exam question (ids and option rotation are added by buildStage). */
export const q = (prompt: string, options: string[], correct: number, skill: string, explanation: string) => ({ prompt, options, correct, skill, explanation })

const HINT_COSTS = [10, 20, 30, 60] as const
/** Boss hints: title + body; cost grows with the hint. */
export const bossHints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))
