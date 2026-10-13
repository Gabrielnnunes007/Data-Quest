/** Authoring types for campaign content. The seed builder turns these into SQL. */

export type Difficulty = 'easy' | 'medium' | 'hard'

/** Extra material shown with an exercise or boss: a text, a small table, a snippet. */
export interface ContextDef {
  text?: string
  table?: { caption?: string; columns: string[]; rows: (string | number | null)[][] }
  code?: { language: 'sql' | 'python' | 'dax' | 'text'; source: string }
}

/**
 * A typical wrong answer and the message that names the mistake (spec §7).
 * SQL/Python: a wrong `solution` (run by the build, fingerprinted). Choice: a
 * wrong `option` (0-based). Answer: a wrong `answer`.
 */
export interface CommonErrorDef {
  solution?: string
  option?: number
  answer?: string | number
  message: string
}

/** Learning aids of one exercise (spec §5.2, §6 and §7). */
export interface ExerciseAid {
  /** 1 to 3 skill ids from content/skills.ts. */
  skills?: string[]
  /** Three progressive hints: where to look, which concept, a concrete direction. */
  hints?: [string, string, string]
  /** SQL/Python: the commented solution shown after solving (or after 3 misses with the last hint). */
  explanation?: string
  commonErrors?: CommonErrorDef[]
}

/** Aids written apart from the exercise, keyed by exercise id (content/aids/<stage>.ts). */
export type AidMap = Record<string, ExerciseAid>

interface ExerciseBase {
  id: string
  prompt: string
  difficulty?: Difficulty
  context?: ContextDef
  skills?: string[]
  hints?: [string, string, string]
  commonErrors?: CommonErrorDef[]
}

/** Runs in the browser Postgres (PGlite); verified by result fingerprint. */
export interface SqlExerciseDef extends ExerciseBase {
  kind?: 'sql'
  dataset: string
  /** Column names the answer must return (shown to the player). */
  expectedColumns: string[]
  /** true when row order is part of the answer (ORDER BY questions). */
  ordered?: boolean
  /** Reference solution. Never shipped to the client, only its fingerprint. */
  solution: string
  explanation?: string
}

/** Runs in the browser Python (Pyodide + pandas); verified by result fingerprint. */
export interface PythonExerciseDef extends ExerciseBase {
  kind: 'python'
  dataset: string
  expectedColumns: string[]
  ordered?: boolean
  solution: string
  /** Code the editor starts with. */
  starter?: string
  explanation?: string
}

/** Single choice. `correct` is 0-based. */
export interface ChoiceExerciseDef extends ExerciseBase {
  kind: 'choice'
  options: string[]
  correct: number
  explanation: string
}

/** Short typed answer (a number or a word/expression). Several answers may be accepted. */
export interface AnswerExerciseDef extends ExerciseBase {
  kind: 'answer'
  answers: (string | number)[]
  format?: 'number' | 'text'
  explanation: string
}

/** Real-world task: the player submits a link or a written answer as evidence. */
export interface DeliverableExerciseDef extends ExerciseBase {
  kind: 'deliverable'
  checklist: string[]
  evidence: 'url' | 'text'
}

export type ExerciseDef =
  | SqlExerciseDef
  | PythonExerciseDef
  | ChoiceExerciseDef
  | AnswerExerciseDef
  | DeliverableExerciseDef

export interface MissionDef {
  id: string
  title: string
  briefing: string
  difficulty?: Difficulty
  exercises: ExerciseDef[]
}

export interface ExamQuestionDef {
  id: string
  prompt: string
  options: string[]
  correct: number
  skill: string
  explanation: string
}

interface BossObjectiveBase {
  id: string
  label: string
  description: string
  damage: number
  skill: string
  /** Stage the recovery quest sends the player back to. */
  recoveryStage: string
}

/** SQL/Python boss objective: verified against the result of the player's code. */
export interface DataObjectiveDef extends BossObjectiveBase {
  mode: 'column' | 'resultset'
  keyColumns?: string[]
  /** Reference code and, for column mode, the column holding the answer. */
  solution: string
  solutionColumn?: string
}

/** Quiz boss objective: one question of the case. */
export interface ChoiceObjectiveDef extends BossObjectiveBase {
  mode: 'choice'
  question: string
  options: string[]
  correct: number
}

export interface AnswerObjectiveDef extends BossObjectiveBase {
  mode: 'answer'
  question: string
  answers: (string | number)[]
  format?: 'number' | 'text'
}

export type BossObjectiveDef = DataObjectiveDef | ChoiceObjectiveDef | AnswerObjectiveDef

export interface BossDef {
  id: string
  /** sql (default) and python run code against `dataset`; quiz is a case with questions. */
  kind?: 'sql' | 'python' | 'quiz'
  name: string
  epithet: string
  theme: string
  description: string
  lore: string
  problem: string
  artKey: string
  dataset?: string
  context?: ContextDef
  difficulty: Difficulty
  /** Defaults to 100; objective damage must add up to it. */
  maxHp?: number
  xpReward: number
  coinReward: number
  objectives: BossObjectiveDef[]
  hints: { title: string; body: string; cost: number }[]
}

export interface StageDef {
  id: string
  name: string
  subtitle: string
  description: string
  narrative: string
  artKey: string
  published: boolean
  xpReward: number
  coinReward: number
  missions: MissionDef[]
  exam: ExamQuestionDef[]
  boss?: BossDef
  /** Optional harder rematch, unlocked after `boss` is defeated. It does not gate progression. */
  nightmare?: BossDef
}

export interface CampaignDef {
  id: string
  subjectId: string
  name: string
  tagline: string
  narrative: string
  stages: StageDef[]
}

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never

/** One step of a drill: any verifiable exercise. Its id is derived from the drill. */
export type DrillStepDef = WithoutId<Exclude<ExerciseDef, DeliverableExerciseDef>>

/**
 * Practice outside the campaign, unlocked by a completed stage.
 *  - review: a teammate's query with a bug; find it, fix it, measure the damage.
 *  - stakeholder: a vague business ask; clarify it, answer it with data, tell the story.
 */
export interface DrillDef {
  id: string
  mode: 'review' | 'stakeholder'
  title: string
  briefing: string
  context?: ContextDef
  difficulty: Difficulty
  requiresStage: string
  skill: string
  xpReward: number
  coinReward: number
  steps: DrillStepDef[]
}
