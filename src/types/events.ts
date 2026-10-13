/**
 * Events returned by the game engine RPCs. The UI turns them into feedback
 * (toasts, level-up screen, boss defeated screen...). Keep in sync with
 * supabase/migrations/*_game_engine.sql.
 */
export type GameEvent =
  | { type: 'xp'; amount: number; reason: string; boosted?: boolean }
  | { type: 'coins'; amount: number; reason: string }
  | { type: 'level_up'; from: number; to: number; xp: number; bonus_coins: number; new_title: string | null }
  | { type: 'achievement'; id: string; name: string; icon: string; rarity: string; description: string }
  | { type: 'streak'; current: number; previous: number; status: 'extended' | 'preserved' | 'restarted'; shields_used: number; grace_used: boolean }
  | { type: 'daily_minimum' }
  | { type: 'mission_completed'; mission_id: string; title: string }
  | { type: 'exam_unlocked'; stage_id: string }
  | { type: 'boss_unlocked'; stage_id: string; boss_id?: string; name?: string }
  | { type: 'stage_completed'; stage_id: string; name: string }
  | { type: 'stage_unlocked'; stage_id: string; name: string; subtitle: string }
  | { type: 'boss_damage'; boss_id: string; damage: number; hp: number }
  | { type: 'boss_defeated'; boss_id: string; name: string; art_key?: string; xp: number; coins: number }
  | { type: 'recovery_quest'; boss_id: string; skill: string }
  | { type: 'recovery_progress'; title: string; progress: number; required: number }
  | { type: 'recovery_completed'; title: string; boss_id: string }
  | { type: 'item'; item_id: string; name: string; quantity: number }
  | { type: 'item_used'; item_id: string; name: string }
  | { type: 'reward_redeemed'; name: string; cost: number }
  | { type: 'memory_hit'; hp: number }
  | { type: 'memory_defeated'; kind: 'daily' | 'gate'; stage_id: string | null }
  | { type: 'dungeon_hit' }
  | { type: 'dungeon_cleared'; dungeon_id: string; first: boolean }
  | { type: 'dungeon_retreat'; dungeon_id: string }

export interface EngineResult {
  events: GameEvent[]
}

export interface ExerciseResult extends EngineResult {
  correct: boolean
  review?: boolean
  /** Why the answer is right (choice / typed answers). */
  explanation?: string | null
}

/** The streak recomputed by the server (get_streak). */
export interface StreakSummary {
  current: number
  best: number
  at_risk: boolean
  missing_days: number
  last_active_date: string | null
  today: string
  grace_available: boolean
  shields: number
  today_valid: boolean
}

/** The questions of one Modo Prova attempt, in the order they are shown. */
export interface ExamDraw {
  question_ids: string[]
  total: number
  pass_score: number
}

export interface ExamResult extends EngineResult {
  score: number
  total: number
  passed: boolean
  pass_score: number
  review_skills: string[]
  results: { question_id: string; correct: boolean; skill: string; explanation?: string }[]
}

export interface BossAttemptResult extends EngineResult {
  hits: { id: string; label: string; damage: number }[]
  damage: number
  hp: number
  max_hp: number
  defeated: boolean
}

export interface ReviewCard {
  exercise_id: string
  box: number
  due_on: string
  reviews: number
  lapses: number
  /** Migration 0012: the card's skills and, when there is one, another exercise of the same skill to answer today. */
  skill_tags?: string[]
  variant_id?: string | null
}

export interface ReviewQueue {
  today: string
  due: number
  total: number
  next_due_on: string | null
  /** Cards per Leitner box, keyed "1".."5". */
  boxes: Record<string, number>
  rewarded_today: number
  cards: ReviewCard[]
  /** Migration 0012: cards overdue by more than two days. */
  overdue?: number
}

/** Migration 0012 · state of a stage the player holds (spec §8). */
export type MasteryState = 'em_andamento' | 'dados_insuficientes' | 'em_consolidacao' | 'concluido' | 'dominado'

export interface StageMastery {
  stage_id: string
  state: MasteryState
  answers: number
  accuracy_last10: number | null
  hint3_exercises: number
  solved: number
  spaced_successes: number
  review_miss_14d: boolean
}

export interface SkillAccuracy {
  skill: string
  answers: number
  correct: number
  accuracy: number
  last_miss_at: string | null
}

export interface Mastery {
  stages: StageMastery[]
  skills: SkillAccuracy[]
}

/** A Chefe da Memória (daily) or Portão da Memória (gate) battle. */
export interface MemoryBattle {
  id: string
  kind: 'daily' | 'gate'
  battle_day: string
  gate_stage_id: string | null
  exercise_ids: string[]
  solved_ids: string[]
  attempts: number
  hp: number
  defeated_at: string | null
}

export interface MemoryAnswerResult extends EngineResult {
  correct: boolean
  battle: MemoryBattle
  explanation?: string | null
}

export interface MemoryGate {
  stage_id: string
  tier: string
  required: boolean
  battle: MemoryBattle | null
}

export interface AdventureCenter {
  today: string
  reviews_due: number
  reviews_overdue: number
  memory: { reason: string | null; today: MemoryBattle | null }
  gates: MemoryGate[]
  consolidating: string[]
  expeditions: { quick: number; standard: number; deep: number }
}

export interface ReviewResult extends EngineResult {
  correct: boolean
  box: number
  due_on: string
  explanation?: string | null
}

export interface MockTest {
  id: string
  campaign_id: string
  exercise_ids: string[]
  minutes: number
  started_at: string
  deadline: string
  finished_at: string | null
  score: number | null
  total: number
  xp: number
  answered: string[]
  /** Only once the test is finished. */
  results: { exercise_id: string; answered: boolean; correct: boolean; explanation?: string | null }[] | null
}

export interface MockFinishResult extends MockTest, EngineResult {
  passed?: boolean
  pass_pct?: number
}

export interface StageStats {
  stage_id: string
  mission_attempts: number
  mission_solved: number
  review_attempts: number
  review_correct: number
  exam_attempts: number
  exam_best_pct: number | null
  exam_last_pct: number | null
  boss_attempts: number
  boss_misses: number
  mock_answers: number
  mock_correct: number
  reviews_due: number
}

export interface WeaknessMap {
  stages: StageStats[]
  weak_skills: { stage_id: string; skill: string; misses: number }[]
}

export interface DrillStepResult extends EngineResult {
  correct: boolean
  /** The step had already been solved: no new reward. */
  review: boolean
  drill_completed: boolean
  explanation?: string | null
}

/** Player progress in the drills, read straight from their tables (RLS: owner only). */
export interface DrillProgress {
  solvedSteps: Set<string>
  completed: Set<string>
}

export interface DailyChallenge {
  day: string
  exercise_id: string | null
  attempts: number
  solved: boolean
  xp: number
  streak: number
  total_solved: number
  solvers_today: number
  xp_base: number
  coins: number
}

export interface DailyChallengeResult extends EngineResult {
  correct: boolean
  review: boolean
  streak: number
  explanation?: string | null
}

export type DungeonRoomKind = 'monster' | 'trap' | 'chest' | 'boss'

export interface DungeonRoom {
  kind: DungeonRoomKind
  name: string
  text: string
  subject?: string
  count?: number
  coins?: number
}

export interface DungeonRun {
  id: string
  dungeon_id: string
  run_day: string
  exercise_ids: string[]
  solved_ids: string[]
  torches: number
  attempts: number
  status: 'active' | 'cleared' | 'retreated'
  /** Index of the room the player stands in; equals the room count when every room has fallen. */
  room: number
  layout: { room: number; exercises: string[] }[]
  paid_xp: number
  paid_coins: number
  looted: boolean
  finished_at: string | null
}

export interface Dungeon {
  id: string
  name: string
  tagline: string
  description: string
  min_level: number
  xp: number
  coins: number
  rooms: DungeonRoom[]
  locked: boolean
  ever_cleared: boolean
  looted_today: boolean
  active: DungeonRun | null
}

export interface DungeonAnswerResult extends EngineResult {
  correct: boolean
  run: DungeonRun
  explanation?: string | null
}
