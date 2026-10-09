import type { CampaignDef, ExamQuestionDef, ExerciseDef } from '../types.ts'

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never

/** Extra exercises per mission and extra exam questions per stage, authored without ids. */
export interface ContentExtra {
  exercises?: Record<string, WithoutId<ExerciseDef>[]>
  exam?: Record<string, Omit<ExamQuestionDef, 'id'>[]>
}

/** Deterministic option rotation so the right answer is not always in the same slot. */
function rotate<T extends { options: string[]; correct: number }>(id: string, item: T): T {
  const n = item.options.length
  const shift = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % n
  return {
    ...item,
    options: item.options.map((_, k) => item.options[(k + shift) % n]),
    correct: (item.correct - shift + n) % n,
  }
}

/**
 * Appends extras after the existing content, continuing the id sequence
 * (`<mission>-e<n>`, `<stage>-q<n>`) so existing ids and player progress stay valid.
 * Unknown mission or stage ids fail loudly instead of being dropped.
 */
export function applyExtras(campaign: CampaignDef, ...extras: ContentExtra[]): CampaignDef {
  const missionIds = new Set(campaign.stages.flatMap((s) => s.missions.map((m) => m.id)))
  const stageIds = new Set(campaign.stages.map((s) => s.id))
  for (const extra of extras) {
    for (const id of Object.keys(extra.exercises ?? {})) if (!missionIds.has(id)) throw new Error(`extra: unknown mission ${id} in ${campaign.id}`)
    for (const id of Object.keys(extra.exam ?? {})) if (!stageIds.has(id)) throw new Error(`extra: unknown stage ${id} in ${campaign.id}`)
  }

  return {
    ...campaign,
    stages: campaign.stages.map((stage) => ({
      ...stage,
      missions: stage.missions.map((mission) => {
        const added = extras.flatMap((x) => x.exercises?.[mission.id] ?? [])
        const exercises = [...mission.exercises]
        for (const ex of added) {
          const id = `${mission.id}-e${exercises.length + 1}`
          exercises.push((ex.kind === 'choice' ? rotate(id, { ...ex, id }) : { ...ex, id }) as ExerciseDef)
        }
        return { ...mission, exercises }
      }),
      exam: (() => {
        const exam = [...stage.exam]
        for (const q of extras.flatMap((x) => x.exam?.[stage.id] ?? [])) {
          const id = `${stage.id}-q${exam.length + 1}`
          exam.push(rotate(id, { ...q, id }))
        }
        return exam
      })(),
    })),
  }
}
