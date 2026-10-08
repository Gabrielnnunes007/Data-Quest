import { supabase, unwrap } from '@/lib/supabase'
import type { BossAttempt, BossHint } from '@/types/database'
import type { BossAttemptResult, EngineResult, ExamResult, ExerciseResult } from '@/types/events'

/**
 * Thin wrappers around the game engine RPCs. All rules (XP, unlocks,
 * streaks...) run in Postgres; the client only renders the returned events.
 */
export const engine = {
  async logStudySession(input: {
    subjectId: string; topic: string; minutes: number; exercises: number; notes: string; minimum: boolean
  }): Promise<EngineResult> {
    return unwrap(await supabase.rpc('log_study_session', {
      p_subject: input.subjectId,
      p_topic: input.topic,
      p_minutes: input.minutes,
      p_exercises: input.exercises,
      p_notes: input.notes,
      p_minimum: input.minimum,
    }))
  },

  async submitExercise(exerciseId: string, fingerprint: string, query: string): Promise<ExerciseResult> {
    return unwrap(await supabase.rpc('submit_exercise', { p_exercise: exerciseId, p_fingerprint: fingerprint, p_query: query }))
  },

  /** `answers` are 1-based option indexes, in question order. */
  async submitExam(stageId: string, answers: number[]): Promise<ExamResult> {
    return unwrap(await supabase.rpc('submit_exam', { p_stage: stageId, p_answers: answers }))
  },

  async submitBossAttempt(bossId: string, query: string, fingerprints: string[]): Promise<BossAttemptResult> {
    return unwrap(await supabase.rpc('submit_boss_attempt', { p_boss: bossId, p_query: query, p_fingerprints: fingerprints }))
  },

  async getBossHints(bossId: string): Promise<BossHint[]> {
    return unwrap(await supabase.rpc('get_boss_hints', { p_boss: bossId }))
  },

  async buyHint(slotId: string, useToken: boolean): Promise<EngineResult & { body: string }> {
    return unwrap(await supabase.rpc('buy_hint', { p_slot: slotId, p_use_token: useToken }))
  },

  async getBossAttempts(bossId: string): Promise<BossAttempt[]> {
    return unwrap(await supabase.from('boss_attempts').select('*').eq('boss_id', bossId)
      .order('created_at', { ascending: false }).limit(20))
  },

  async redeemReward(rewardId: string): Promise<EngineResult> {
    return unwrap(await supabase.rpc('redeem_reward', { p_reward: rewardId }))
  },

  async buyItem(itemId: string): Promise<EngineResult> {
    return unwrap(await supabase.rpc('buy_item', { p_item: itemId }))
  },

  async useItem(itemId: string): Promise<EngineResult> {
    return unwrap(await supabase.rpc('use_item', { p_item: itemId }))
  },
}
