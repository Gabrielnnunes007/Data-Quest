import { fetchAll, supabase, unwrap } from '@/lib/supabase'
import type { ActivityLog, ExamAttempt, StudySession } from '@/types/database'

export interface HistoryFilters {
  subjectId?: string
  kind?: string
  from?: string
  to?: string
}

export const history = {
  async listActivities(filters: HistoryFilters, limit = 200): Promise<ActivityLog[]> {
    let query = supabase.from('activity_log').select('*').order('occurred_at', { ascending: false }).limit(limit)
    if (filters.subjectId) query = query.eq('subject_id', filters.subjectId)
    if (filters.kind) query = query.eq('kind', filters.kind)
    if (filters.from) query = query.gte('activity_date', filters.from)
    if (filters.to) query = query.lte('activity_date', filters.to)
    return unwrap(await query)
  },

  async listSessions(sinceDate?: string): Promise<StudySession[]> {
    return fetchAll<StudySession>((from, to) => {
      let query = supabase.from('study_sessions').select('*').order('session_date', { ascending: true }).order('id')
      if (sinceDate) query = query.gte('session_date', sinceDate)
      return query.range(from, to)
    })
  },

  async listXp(sinceIso: string): Promise<{ amount: number; created_at: string }[]> {
    // One row per grant: a busy quarter passes the 1000-row cap, so page through it.
    return fetchAll((from, to) => supabase.from('xp_transactions').select('amount, created_at')
      .gte('created_at', sinceIso).order('created_at').order('id').range(from, to))
  },

  async listExamAttempts(stageId: string): Promise<ExamAttempt[]> {
    return unwrap(await supabase.from('exam_attempts').select('*').eq('stage_id', stageId).order('created_at', { ascending: false }).limit(10))
  },
}

export async function fetchMinutesBySubject(): Promise<Record<string, number>> {
  const rows = unwrap<{ subject_id: string; minutes: number }[]>(await supabase.from('study_sessions').select('subject_id, minutes'))
  return rows.reduce<Record<string, number>>((acc, r) => {
    acc[r.subject_id] = (acc[r.subject_id] ?? 0) + r.minutes
    return acc
  }, {})
}
