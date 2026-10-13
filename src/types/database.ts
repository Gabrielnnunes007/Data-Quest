/** Row shapes of the Supabase tables the client reads. */

export type Difficulty = 'easy' | 'medium' | 'hard'
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type StageStatus = 'locked' | 'available' | 'exam' | 'boss' | 'completed'

export interface GameConfigRow { key: string; value: number }
export interface Title { id: string; name: string; min_level: number }
export interface Subject { id: string; name: string; icon: string; color: string; target_hours: number; sort_order: number }
export interface Topic { id: number; subject_id: string; name: string }

export interface Campaign {
  id: string
  subject_id: string
  name: string
  tagline: string
  narrative: string
  is_published: boolean
  sort_order: number
}

export interface Stage {
  id: string
  campaign_id: string
  position: number
  name: string
  subtitle: string
  description: string
  narrative: string
  art_key: string
  xp_reward: number
  coin_reward: number
  /** Correct answers needed out of one Modo Prova draw. */
  exam_pass_score: number
  is_published: boolean
  /** SQL, Python and Power BI stages only (migration 0008). */
  tier?: 'inicial' | 'intermediario' | 'avancado' | null
}

export interface Mission {
  id: string
  stage_id: string
  position: number
  title: string
  briefing: string
  difficulty: Difficulty
  xp_reward: number
  coin_reward: number
  /** Bonus mission: pays XP and coins but does not gate the Modo Prova (migration 0008). */
  is_optional?: boolean
  archived_at?: string | null
}

export type ExerciseKind = 'sql' | 'python' | 'choice' | 'answer' | 'deliverable'

/** Extra material for an exercise or boss: a text, a small table, a snippet. */
export interface ContentContext {
  text?: string
  table?: { caption?: string; columns: string[]; rows: (string | number | null)[][] }
  code?: { language: 'sql' | 'python' | 'dax' | 'text'; source: string }
}

/** Fields every verifiable exercise has, whether a mission or a drill owns it. */
export interface ExerciseCore {
  id: string
  archived_at?: string | null
  position: number
  prompt: string
  kind: ExerciseKind
  expected_columns: string[]
  ordered: boolean
  dataset_id: string | null
  difficulty: Difficulty
  /** choice: the options. */
  options: string[] | null
  context: ContentContext | null
  /** answer: 'number' | 'text'; deliverable: 'url' | 'text'. */
  answer_format: 'number' | 'text' | 'url' | null
  starter_code: string | null
  checklist: string[] | null
  /** Migration 0010 (absent before it runs). */
  skill_tags?: string[]
  hint_count?: number
  /** SQL/Python: shape of the expected result, used to explain a wrong one. */
  expected_row_count?: number | null
  expected_null_columns?: string[] | null
}

export interface Exercise extends ExerciseCore {
  mission_id: string
}

/** A step of a drill (Code Review de SQL, Caso do Stakeholder). */
export interface DrillStep extends ExerciseCore {
  drill_id: string
}

export interface Drill {
  id: string
  mode: 'review' | 'stakeholder'
  position: number
  title: string
  briefing: string
  context: ContentContext | null
  difficulty: Difficulty
  requires_stage_id: string | null
  skill_tag: string
  xp_reward: number
  coin_reward: number
}

export interface ExamQuestion {
  id: string
  stage_id: string
  position: number
  prompt: string
  options: string[]
  skill_tag: string
  archived_at?: string | null
}

export interface Boss {
  id: string
  stage_id: string
  name: string
  epithet: string
  theme: string
  description: string
  lore: string
  problem: string
  art_key: string
  kind: 'sql' | 'python' | 'quiz'
  dataset_id: string | null
  context: ContentContext | null
  difficulty: Difficulty
  max_hp: number
  /** Set on a Nightmare rematch: the base boss that must be defeated first. */
  requires_boss_id: string | null
  archived_at?: string | null
  xp_reward: number
  coin_reward: number
}

export interface BossObjective {
  id: string
  boss_id: string
  position: number
  label: string
  description: string
  damage: number
  mode: 'column' | 'resultset' | 'choice' | 'answer'
  key_columns: string[]
  skill_tag: string
  recovery_stage_id: string | null
  /** Quiz bosses: the question, its options (choice) and answer format. */
  question: string | null
  options: string[] | null
  answer_format: 'number' | 'text' | null
  archived_at?: string | null
}

export interface BossHint {
  slot_id: string
  level: number
  title: string
  cost: number
  unlocked: boolean
  body: string | null
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  rarity: Rarity
  condition: Record<string, unknown>
  xp_reward: number
  coin_reward: number
  sort_order: number
}

export interface InventoryItem {
  id: string
  name: string
  description: string
  icon: string
  price_coins: number | null
  effect: { kind: string; hours?: number }
  /** Migration 0013: equipment is cosmetic and unique; consumables have no slot. */
  slot?: EquipmentSlot | null
  rarity?: Rarity | null
  unique_item?: boolean
  obtain?: 'shop' | 'loot'
  min_level?: number
}

export type EquipmentSlot = 'arma' | 'armadura' | 'botas' | 'anel' | 'amuleto' | 'reliquia'

export interface UserEquipment { slot: EquipmentSlot; item_id: string }

export interface DatasetTable { columns: string[]; types: ('number' | 'date' | 'text')[]; rows: unknown[][] }

export interface Dataset {
  id: string
  name: string
  description: string
  setup_sql: string
  /** Same data as JSON tables, loaded into DataFrames by the Python sandbox. */
  tables: Record<string, DatasetTable>
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

export interface Profile {
  id: string
  display_name: string
  avatar: string
  timezone: string
  level: number
  xp_total: number
  coins: number
  title_id: string
  xp_boost_until: string | null
  created_at: string
}

export interface Streak {
  user_id: string
  current_streak: number
  best_streak: number
  last_active_date: string | null
  last_grace_date: string | null
  shields_used: number
  /** From get_streak (migration 0009): the chain broke but a grace day or shield can still save it today. */
  at_risk?: boolean
  grace_available?: boolean
  shields?: number
  today_valid?: boolean
}

export interface DailyGoal {
  goal_date: string
  /** Minutes logged by hand (external study). */
  minutes_done: number
  exercises_done: number
  minimum_met: boolean
  /** Migration 0009: wrong attempts, Modo Prova hand-ins and minutes measured in the app. */
  attempts_done?: number
  exams_done?: number
  internal_minutes?: number
}

export interface StreakProtection {
  protected_date: string
  kind: 'grace' | 'shield'
}

/** Minutes per day and area: measured in the app (internal) and logged by hand (external). */
export interface StudyTimeRow {
  day: string
  subject_id: string | null
  internal: number
  external: number
}

export interface StageProgress {
  stage_id: string
  status: Exclude<StageStatus, 'locked'>
  unlocked_at: string
  exam_passed_at: string | null
  completed_at: string | null
}

export interface UserBoss {
  boss_id: string
  hp: number
  solved_objectives: string[]
  attempts: number
  misses_in_row: number
  defeated_at: string | null
}

export interface BossAttempt {
  id: string
  boss_id: string
  query: string
  objectives_hit: string[]
  damage: number
  hp_after: number
  created_at: string
}

export interface RecoveryQuest {
  id: string
  boss_id: string
  objective_id: string | null
  stage_id: string
  title: string
  description: string
  required: number
  progress: number
  status: 'open' | 'completed'
  created_at: string
}

export interface UserAchievement { achievement_id: string; unlocked_at: string }
export interface UserInventory { item_id: string; quantity: number }

export interface Reward {
  id: string
  name: string
  description: string
  cost: number
  category: string
  icon: string
  image_url: string | null
  status: 'active' | 'archived'
  created_at: string
}

export interface RewardRedemption {
  id: string
  reward_id: string | null
  reward_name: string
  cost: number
  redeemed_at: string
}

export interface ActivityLog {
  id: number
  occurred_at: string
  activity_date: string
  subject_id: string | null
  topic: string | null
  kind: string
  title: string
  minutes: number
  exercises: number
  xp: number
  coins: number
  note: string | null
}

export interface ExamAttempt {
  id: string
  stage_id: string
  score: number
  total: number
  passed: boolean
  review_skills: string[]
  created_at: string
}

export interface StudySession {
  id: string
  subject_id: string
  topic: string | null
  minutes: number
  exercises: number
  mode: 'full' | 'minimum'
  notes: string | null
  session_date: string
  xp_awarded: number
  created_at: string
  deleted_at?: string | null
}

/** One opened hint level (migration 0010). */
export interface ExerciseHint {
  level: number
  body: string
}

/** The commented solution, or why it is still locked. */
export type ExplanationState =
  | { available: true; body: string | null }
  | { available: false; wrong_attempts: number; last_hint_opened: boolean }
