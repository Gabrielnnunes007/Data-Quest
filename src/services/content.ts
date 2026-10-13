import { fetchAll, supabase, unwrap } from '@/lib/supabase'
import type {
  Achievement, Boss, BossObjective, Campaign, Dataset, Drill, DrillStep, ExamQuestion, Exercise,
  GameConfigRow, InventoryItem, Mission, Stage, Subject, Title, Topic,
} from '@/types/database'

/** Static game content. Loaded once per session: it only changes with a new seed. */
export interface GameContent {
  config: Record<string, number>
  titles: Title[]
  subjects: Subject[]
  topics: Topic[]
  campaigns: Campaign[]
  stages: Stage[]
  missions: Mission[]
  /** Mission exercises only; drill steps live in drillSteps. */
  exercises: Exercise[]
  drills: Drill[]
  drillSteps: DrillStep[]
  examQuestions: ExamQuestion[]
  bosses: Boss[]
  objectives: BossObjective[]
  achievements: Achievement[]
  items: InventoryItem[]
}

export async function fetchContent(): Promise<GameContent> {
  const [config, titles, subjects, topics, campaigns, stages, missions, exercises, practice, examQuestions, bosses, objectives, achievements, items] =
    await Promise.all([
      supabase.from('game_config').select('key, value'),
      supabase.from('titles').select('*').order('min_level'),
      supabase.from('subjects').select('*').order('sort_order'),
      supabase.from('topics').select('*').order('id'),
      supabase.from('campaigns').select('*').order('sort_order'),
      supabase.from('campaign_stages').select('*').order('position'),
      supabase.from('missions').select('*').order('position'),
      fetchAll<Exercise>((from, to) => supabase.from('exercises').select('*').not('mission_id', 'is', null).order('position').order('id').range(from, to)),
      fetchPractice(),
      fetchAll<ExamQuestion>((from, to) => supabase.from('exam_questions').select('*').order('position').order('id').range(from, to)),
      supabase.from('bosses').select('*'),
      supabase.from('boss_objectives').select('*').order('position'),
      supabase.from('achievements').select('*').order('sort_order'),
      supabase.from('inventory_items').select('*'),
    ])

  // Content removed from /content is archived, not deleted (migration 0008): it
  // stays in the database for the players' history but leaves the game.
  return {
    config: Object.fromEntries(unwrap<GameConfigRow[]>(config).map((r) => [r.key, Number(r.value)])),
    titles: unwrap(titles),
    subjects: unwrap(subjects),
    topics: unwrap(topics),
    campaigns: unwrap(campaigns),
    stages: unwrap(stages),
    missions: active(unwrap<Mission[]>(missions)),
    exercises: active(exercises),
    ...practice,
    examQuestions: active(examQuestions),
    bosses: active(unwrap<Boss[]>(bosses)),
    objectives: active(unwrap<BossObjective[]>(objectives)),
    achievements: unwrap(achievements),
    items: unwrap(items),
  }
}

function active<T extends { archived_at?: string | null }>(rows: T[]): T[] {
  return rows.filter((r) => !r.archived_at)
}

/**
 * Drills and their steps. They arrive with migration 0006: until it runs on
 * the database, the rest of the game keeps working and the practice hub is empty.
 */
async function fetchPractice(): Promise<{ drills: Drill[]; drillSteps: DrillStep[] }> {
  try {
    const [drills, drillSteps] = await Promise.all([
      fetchAll<Drill>((from, to) => supabase.from('drills').select('*').order('position').order('id').range(from, to)),
      fetchAll<DrillStep>((from, to) => supabase.from('exercises').select('*').not('drill_id', 'is', null).order('position').order('id').range(from, to)),
    ])
    return { drills, drillSteps: active(drillSteps) }
  } catch {
    return { drills: [], drillSteps: [] }
  }
}

const datasetCache = new Map<string, Dataset>()

/** Dataset setup SQL is only needed on the solver/battle screens. */
export async function fetchDataset(id: string): Promise<Dataset> {
  const cached = datasetCache.get(id)
  if (cached) return cached
  const dataset = unwrap<Dataset>(await supabase.from('datasets').select('*').eq('id', id).single())
  datasetCache.set(id, dataset)
  return dataset
}
