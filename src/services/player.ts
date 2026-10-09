import { fetchAll, supabase, unwrap } from '@/lib/supabase'
import type {
  DailyGoal, Profile, RecoveryQuest, StageProgress, Streak, UserAchievement, UserBoss, UserInventory,
} from '@/types/database'

/** Everything about the player that changes while playing. */
export interface PlayerState {
  profile: Profile
  streak: Streak
  today: DailyGoal | null
  stageProgress: StageProgress[]
  completedMissions: Set<string>
  solvedExercises: Set<string>
  bosses: UserBoss[]
  achievements: UserAchievement[]
  inventory: UserInventory[]
  recoveryQuests: RecoveryQuest[]
}

export function localDate(timezone: string, date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(date)
}

/** Users whose bootstrap already ran in this browser session. */
const bootstrapped = new Set<string>()

export async function fetchPlayer(userId: string): Promise<PlayerState> {
  if (!bootstrapped.has(userId)) {
    // Idempotent repair: creates a missing profile (accounts older than the
    // signup trigger) and opens the first stage of campaigns published after
    // the player joined. Runs once per session.
    unwrap(await supabase.rpc('bootstrap_player'))
    bootstrapped.add(userId)
  }
  const profile = unwrap<Profile>(await supabase.from('profiles').select('*').eq('id', userId).maybeSingle())
  const today = localDate(profile.timezone)

  const [streak, goal, stages, missions, solved, bosses, achievements, inventory, quests] = await Promise.all([
    supabase.from('streaks').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('daily_goals').select('*').eq('user_id', userId).eq('goal_date', today).maybeSingle(),
    supabase.from('user_stage_progress').select('*').eq('user_id', userId),
    supabase.from('user_missions').select('mission_id').eq('user_id', userId),
    // First correct solve only (replays are is_review): one row per exercise, paged past the 1000-row cap.
    fetchAll<{ exercise_id: string }>((from, to) => supabase.from('mission_attempts').select('exercise_id')
      .eq('user_id', userId).eq('correct', true).eq('is_review', false).order('id').range(from, to)),
    supabase.from('user_bosses').select('*').eq('user_id', userId),
    supabase.from('user_achievements').select('achievement_id, unlocked_at').eq('user_id', userId),
    supabase.from('user_inventory').select('item_id, quantity').eq('user_id', userId),
    supabase.from('recovery_quests').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
  ])

  return {
    profile,
    streak: unwrap<Streak | null>(streak) ?? {
      user_id: userId, current_streak: 0, best_streak: 0, last_active_date: null, last_grace_date: null, shields_used: 0,
    },
    today: unwrap<DailyGoal | null>(goal),
    stageProgress: unwrap(stages),
    completedMissions: new Set(unwrap<{ mission_id: string }[]>(missions).map((m) => m.mission_id)),
    solvedExercises: new Set(solved.map((m) => m.exercise_id)),
    bosses: unwrap(bosses),
    achievements: unwrap(achievements),
    inventory: unwrap(inventory),
    recoveryQuests: unwrap(quests),
  }
}

export async function updateProfile(userId: string, patch: Partial<Pick<Profile, 'display_name' | 'avatar' | 'timezone'>>) {
  unwrap(await supabase.from('profiles').update(patch).eq('id', userId))
}
