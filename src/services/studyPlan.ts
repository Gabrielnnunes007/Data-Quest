import { fetchAll, supabase, unwrap } from '@/lib/supabase'
import { DEFAULT_PLAN, cleanPlan, type MinuteRow, type Plan } from '@/lib/studyPlan'

export interface StoredPlan { weekday: Plan; weekend: Plan; custom: boolean }

/** Plano do dia (migration 0017). Owner-only through RLS. */
export const studyPlan = {
  /** The player's plan, or the default one when there is none (or the table is not there yet). */
  async get(): Promise<StoredPlan> {
    const res = await supabase.from('study_plans').select('weekday, weekend').maybeSingle()
    if (res.error || !res.data) return { ...DEFAULT_PLAN, custom: false }
    return { weekday: cleanPlan(res.data.weekday as Plan), weekend: cleanPlan(res.data.weekend as Plan), custom: true }
  },

  async save(plan: { weekday: Plan; weekend: Plan }): Promise<void> {
    unwrap(await supabase.from('study_plans').upsert(
      { weekday: cleanPlan(plan.weekday), weekend: cleanPlan(plan.weekend) },
      { onConflict: 'user_id' },
    ))
  },

  /** Back to the default plan. */
  async reset(): Promise<void> {
    unwrap(await supabase.from('study_plans').delete().not('user_id', 'is', null))
  },

  /** Minutes measured on a day (one row per minute), with what was studied. */
  async minutesOn(day: string): Promise<MinuteRow[]> {
    return fetchAll<MinuteRow>((from, to) => supabase.from('study_minutes').select('activity, subject_id')
      .eq('day', day).order('minute').range(from, to))
  },
}
