import { supabase, unwrap } from '@/lib/supabase'
import type {
  Achievement, Boss, BossObjective, Campaign, Dataset, ExamQuestion, Exercise,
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
  exercises: Exercise[]
  examQuestions: ExamQuestion[]
  bosses: Boss[]
  objectives: BossObjective[]
  achievements: Achievement[]
  items: InventoryItem[]
}

export async function fetchContent(): Promise<GameContent> {
  const [config, titles, subjects, topics, campaigns, stages, missions, exercises, examQuestions, bosses, objectives, achievements, items] =
    await Promise.all([
      supabase.from('game_config').select('key, value'),
      supabase.from('titles').select('*').order('min_level'),
      supabase.from('subjects').select('*').order('sort_order'),
      supabase.from('topics').select('*').order('id'),
      supabase.from('campaigns').select('*').order('sort_order'),
      supabase.from('campaign_stages').select('*').order('position'),
      supabase.from('missions').select('*').order('position'),
      supabase.from('exercises').select('*').order('position'),
      supabase.from('exam_questions').select('*').order('position'),
      supabase.from('bosses').select('*'),
      supabase.from('boss_objectives').select('*').order('position'),
      supabase.from('achievements').select('*').order('sort_order'),
      supabase.from('inventory_items').select('*'),
    ])

  return {
    config: Object.fromEntries(unwrap<GameConfigRow[]>(config).map((r) => [r.key, Number(r.value)])),
    titles: unwrap(titles),
    subjects: unwrap(subjects),
    topics: unwrap(topics),
    campaigns: unwrap(campaigns),
    stages: unwrap(stages),
    missions: unwrap(missions),
    exercises: unwrap(exercises),
    examQuestions: unwrap(examQuestions),
    bosses: unwrap(bosses),
    objectives: unwrap(objectives),
    achievements: unwrap(achievements),
    items: unwrap(items),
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
