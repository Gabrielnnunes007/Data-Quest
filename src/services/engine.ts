import { supabase, unwrap } from '@/lib/supabase'
import type { BossAttempt, BossHint, ExerciseHint, ExplanationState, StudyTimeRow } from '@/types/database'
import type {
  BossAttemptResult, DailyChallenge, DailyChallengeResult, DrillProgress, DrillStepResult, EngineResult, ExamDraw, ExamResult, ExerciseResult,
  AdventureCenter, Dungeon, DungeonAnswerResult, DungeonRun, Mastery, MemoryAnswerResult, MemoryBattle, MockFinishResult, MockTest, ReviewQueue, ReviewResult, StreakSummary, WeaknessMap,
} from '@/types/events'

/**
 * Thin wrappers around the game engine RPCs. All rules (XP, unlocks,
 * streaks...) run in Postgres; the client only renders the returned events.
 */
export const engine = {
  /** `date` (YYYY-MM-DD, up to 7 days back) is sent only when it is not today, so older databases keep working. */
  async logStudySession(input: {
    subjectId: string; topic: string; minutes: number; exercises: number; notes: string; minimum: boolean; date?: string
  }): Promise<EngineResult> {
    return unwrap(await supabase.rpc('log_study_session', {
      p_subject: input.subjectId,
      p_topic: input.topic,
      p_minutes: input.minutes,
      p_exercises: input.exercises,
      p_notes: input.notes,
      p_minimum: input.minimum,
      ...(input.date ? { p_date: input.date } : {}),
    }))
  },

  /** Corrects (or, with `remove`, deletes) a session logged in the last 24 hours. XP stays as paid. */
  async updateStudySession(id: string, input: {
    subjectId: string; topic: string; minutes: number; exercises: number; notes: string; remove?: boolean
  }): Promise<EngineResult> {
    return unwrap(await supabase.rpc('update_study_session', {
      p_id: id, p_subject: input.subjectId, p_topic: input.topic, p_minutes: input.minutes,
      p_exercises: input.exercises, p_notes: input.notes, p_delete: input.remove ?? false,
    }))
  },

  async getStreak(): Promise<StreakSummary> {
    return unwrap(await supabase.rpc('get_streak'))
  },

  /** One minute of active study in the app; the same minute is only counted once. */
  async recordStudyPulse(subjectId: string | null, activity: string): Promise<EngineResult & { counted: boolean }> {
    return unwrap(await supabase.rpc('record_study_pulse', { p_subject: subjectId, p_activity: activity }))
  },

  async getStudyTime(from: string, to: string): Promise<StudyTimeRow[]> {
    return unwrap(await supabase.rpc('get_study_time', { p_from: from, p_to: to }))
  },

  /** Opens one hint level (in order: 1, then 2, then 3). Free; reopening returns the same text. */
  async getExerciseHint(exerciseId: string, level: number): Promise<ExerciseHint> {
    return unwrap(await supabase.rpc('get_exercise_hint', { p_exercise: exerciseId, p_level: level }))
  },

  /** The hints this player already opened for an exercise. */
  async getOpenedHints(exerciseId: string): Promise<ExerciseHint[]> {
    return unwrap(await supabase.rpc('get_opened_hints', { p_exercise: exerciseId }))
  },

  /** The message for a known wrong answer, or null. */
  async getCommonError(exerciseId: string, fingerprint: string): Promise<string | null> {
    return unwrap(await supabase.rpc('get_common_error', { p_exercise: exerciseId, p_fingerprint: fingerprint }))
  },

  /** The commented solution: after solving, or after 3 misses with the last hint opened. */
  async getExerciseExplanation(exerciseId: string): Promise<ExplanationState> {
    return unwrap(await supabase.rpc('get_exercise_explanation', { p_exercise: exerciseId }))
  },

  async submitExercise(exerciseId: string, fingerprint: string, query: string): Promise<ExerciseResult> {
    return unwrap(await supabase.rpc('submit_exercise', { p_exercise: exerciseId, p_fingerprint: fingerprint, p_query: query }))
  },

  /** Opens (or resumes, after a reload) a Modo Prova attempt: the drawn questions. */
  async startExam(stageId: string): Promise<ExamDraw> {
    return unwrap(await supabase.rpc('start_exam', { p_stage: stageId }))
  },

  /** `answers[position - 1]` is the 1-based option chosen for the question at that position (null if not drawn). */
  async submitExam(stageId: string, answers: (number | null)[]): Promise<ExamResult> {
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

  async getReviewQueue(limit = 20): Promise<ReviewQueue> {
    return unwrap(await supabase.rpc('get_review_queue', { p_limit: limit }))
  },

  async submitReview(exerciseId: string, fingerprint: string, query: string): Promise<ReviewResult> {
    return unwrap(await supabase.rpc('submit_review', { p_exercise: exerciseId, p_fingerprint: fingerprint, p_query: query }))
  },

  /**
   * Answers a due card with the exercise shown: the card's own one, or its
   * variant of the day (same skill). Only a variant needs migration 0012.
   */
  async submitReviewAs(cardId: string, exerciseId: string, fingerprint: string, query: string): Promise<ReviewResult> {
    if (cardId === exerciseId) return engine.submitReview(exerciseId, fingerprint, query)
    return unwrap(await supabase.rpc('submit_review_as', { p_card: cardId, p_exercise: exerciseId, p_fingerprint: fingerprint, p_query: query }))
  },

  /** Puts a piece the player owns on its slot (replaces what was there). */
  async equipItem(itemId: string): Promise<EngineResult> {
    return unwrap(await supabase.rpc('equip_item', { p_item: itemId }))
  },

  async unequipItem(slot: string): Promise<EngineResult> {
    return unwrap(await supabase.rpc('unequip_item', { p_slot: slot }))
  },

  /** Drops the player has not been told about yet; reading them marks them as seen. Empty before migration 0013. */
  async getNewLoot(): Promise<{ source: string; item_id: string; duplicate_coins: number }[]> {
    return unwrap(await supabase.rpc('get_new_loot'))
  },

  /** The dungeons and this player's state in each. Fails before migration 0014. */
  async getDungeons(): Promise<Dungeon[]> {
    return unwrap(await supabase.rpc('get_dungeons'))
  },

  async startDungeon(dungeonId: string): Promise<DungeonRun> {
    return unwrap(await supabase.rpc('start_dungeon', { p_dungeon: dungeonId }))
  },

  async submitDungeonAnswer(runId: string, exerciseId: string, fingerprint: string, query: string): Promise<DungeonAnswerResult> {
    return unwrap(await supabase.rpc('submit_dungeon_answer', { p_run: runId, p_exercise: exerciseId, p_fingerprint: fingerprint, p_query: query }))
  },

  async getMastery(): Promise<Mastery> {
    return unwrap(await supabase.rpc('get_mastery'))
  },

  async getAdventureCenter(): Promise<AdventureCenter> {
    return unwrap(await supabase.rpc('get_adventure_center'))
  },

  /** Opens (or returns) today's Chefe da Memória. */
  async startMemoryBattle(): Promise<MemoryBattle> {
    return unwrap(await supabase.rpc('start_memory_battle'))
  },

  /** Opens (or returns) the Portão da Memória of a stage. */
  async startMemoryGate(stageId: string): Promise<MemoryBattle> {
    return unwrap(await supabase.rpc('start_memory_gate', { p_stage: stageId }))
  },

  async submitMemoryAnswer(battleId: string, exerciseId: string, fingerprint: string, query: string): Promise<MemoryAnswerResult> {
    return unwrap(await supabase.rpc('submit_memory_answer', { p_battle: battleId, p_exercise: exerciseId, p_fingerprint: fingerprint, p_query: query }))
  },

  /** Returns the open test when there is one, otherwise starts a new one. */
  async startMockTest(campaignId: string, size: number, minutes: number): Promise<MockTest> {
    return unwrap(await supabase.rpc('start_mock_test', { p_campaign: campaignId, p_size: size, p_minutes: minutes }))
  },

  async getMockTest(testId: string): Promise<MockTest> {
    return unwrap(await supabase.rpc('get_mock_test', { p_test: testId }))
  },

  async submitMockAnswer(testId: string, exerciseId: string, fingerprint: string, answer: string): Promise<{ saved: boolean; answered: number }> {
    return unwrap(await supabase.rpc('submit_mock_answer', { p_test: testId, p_exercise: exerciseId, p_fingerprint: fingerprint, p_answer: answer }))
  },

  async finishMockTest(testId: string): Promise<MockFinishResult> {
    return unwrap(await supabase.rpc('finish_mock_test', { p_test: testId }))
  },

  async listMockTests(): Promise<Pick<MockTest, 'id' | 'campaign_id' | 'started_at' | 'deadline' | 'finished_at' | 'score' | 'total' | 'xp' | 'minutes'>[]> {
    return unwrap(await supabase.from('mock_tests').select('id, campaign_id, started_at, deadline, finished_at, score, total, xp, minutes')
      .order('started_at', { ascending: false }).limit(10))
  },

  async getWeaknessMap(): Promise<WeaknessMap> {
    return unwrap(await supabase.rpc('get_weakness_map'))
  },

  async submitDrillStep(exerciseId: string, fingerprint: string, answer: string): Promise<DrillStepResult> {
    return unwrap(await supabase.rpc('submit_drill_step', { p_exercise: exerciseId, p_fingerprint: fingerprint, p_answer: answer }))
  },

  async getDrillProgress(): Promise<DrillProgress> {
    const [steps, drills] = await Promise.all([
      supabase.from('drill_attempts').select('exercise_id').eq('correct', true),
      supabase.from('user_drills').select('drill_id'),
    ])
    return {
      solvedSteps: new Set(unwrap<{ exercise_id: string }[]>(steps).map((r) => r.exercise_id)),
      completed: new Set(unwrap<{ drill_id: string }[]>(drills).map((r) => r.drill_id)),
    }
  },

  async getDailyChallenge(): Promise<DailyChallenge> {
    return unwrap(await supabase.rpc('get_daily_challenge'))
  },

  async submitDailyChallenge(fingerprint: string, answer: string): Promise<DailyChallengeResult> {
    return unwrap(await supabase.rpc('submit_daily_challenge', { p_fingerprint: fingerprint, p_answer: answer }))
  },

  /** The player's recent days, for the streak strip. */
  async listDailyResults(limit = 14): Promise<{ day: string; solved_at: string | null }[]> {
    return unwrap(await supabase.from('daily_challenge_results').select('day, solved_at')
      .order('day', { ascending: false }).limit(limit))
  },
}
