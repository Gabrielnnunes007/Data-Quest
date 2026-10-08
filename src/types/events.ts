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
