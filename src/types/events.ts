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
