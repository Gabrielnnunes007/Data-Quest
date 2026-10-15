import { fetchAll, supabase, unwrap } from '@/lib/supabase'
import type { ExternalStudy, JobPosting } from '@/lib/radar'

export type JobPostingInput = Omit<JobPosting, 'id' | 'created_at'>

const COLUMNS = 'id, company, title, url, seniority, work_mode, required, nice, other_requirements, status, notes, found_on, created_at'

/** Job postings of the Radar de vagas (migration 0016). Owner-only through RLS. */
export const radar = {
  async list(): Promise<JobPosting[]> {
    return fetchAll<JobPosting>((from, to) => supabase.from('job_postings').select(COLUMNS)
      .order('found_on', { ascending: false }).order('created_at', { ascending: false }).order('id').range(from, to))
  },

  async create(input: JobPostingInput): Promise<JobPosting> {
    return unwrap(await supabase.from('job_postings').insert(clean(input)).select(COLUMNS).single())
  },

  async update(id: string, input: Partial<JobPostingInput>): Promise<JobPosting> {
    return unwrap(await supabase.from('job_postings').update(clean(input)).eq('id', id).select(COLUMNS).single())
  },

  async remove(id: string): Promise<void> {
    unwrap(await supabase.from('job_postings').delete().eq('id', id))
  },

  /** External study (Bruce Academy, docs, videos...) already logged in the game, by subject and day. */
  async externalStudy(): Promise<ExternalStudy[]> {
    return fetchAll<ExternalStudy>((from, to) => supabase.from('study_sessions').select('subject_id, minutes, session_date')
      .is('deleted_at', null).order('session_date').order('id').range(from, to))
  },
}

/** Blank optional text becomes null; a skill is never both required and nice. */
function clean<T extends Partial<JobPostingInput>>(input: T): T {
  const out = { ...input }
  for (const key of ['url', 'other_requirements', 'notes'] as const) {
    if (key in out) {
      const v = (out[key] as string | null | undefined)?.trim()
      ;(out as Record<string, unknown>)[key] = v ? v : null
    }
  }
  if (out.company !== undefined) out.company = out.company.trim()
  if (out.title !== undefined) out.title = out.title.trim()
  if (out.required && out.nice) out.nice = out.nice.filter((s) => !out.required!.includes(s))
  return out
}
