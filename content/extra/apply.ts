import type { CampaignDef, ExamQuestionDef, ExerciseDef, MissionDef } from '../types.ts'

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never

/** A whole new mission, authored without ids (`<stage>-m<n>`, `<mission>-e<n>` are assigned). */
export interface ExtraMission extends Omit<MissionDef, 'id' | 'exercises'> {
  exercises: WithoutId<ExerciseDef>[]
}

/** Extra exercises per mission, extra missions per stage and extra exam questions per stage, authored without ids. */
export interface ContentExtra {
  exercises?: Record<string, WithoutId<ExerciseDef>[]>
  missions?: Record<string, ExtraMission[]>
  exam?: Record<string, Omit<ExamQuestionDef, 'id'>[]>
}

function withId(id: string, ex: WithoutId<ExerciseDef>): ExerciseDef {
  return (ex.kind === 'choice' ? rotate(id, { ...ex, id }) : { ...ex, id }) as ExerciseDef
}

/** Deterministic option rotation so the right answer is not always in the same slot. */
function rotate<T extends { options: string[]; correct: number }>(id: string, item: T): T {
  const n = item.options.length
  const shift = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % n
  const moved = (o: number) => (o - shift + n) % n
  const errors = (item as { commonErrors?: { option?: number }[] }).commonErrors
  return {
    ...item,
    options: item.options.map((_, k) => item.options[(k + shift) % n]),
    correct: moved(item.correct),
    // Common errors name an option in the authored order: follow it to its new slot.
    ...(errors ? { commonErrors: errors.map((ce) => (ce.option === undefined ? ce : { ...ce, option: moved(ce.option) })) } : {}),
  }
}

/**
 * Appends extras after the existing content, continuing the id sequence
 * (`<mission>-e<n>`, `<stage>-q<n>`) so existing ids and player progress stay valid.
 * Unknown mission or stage ids fail loudly instead of being dropped.
 */
export function applyExtras(campaign: CampaignDef, ...extras: ContentExtra[]): CampaignDef {
  // One at a time: a later extra may extend a mission that an earlier one created.
  return extras.reduce(applyOne, campaign)
}

function applyOne(campaign: CampaignDef, extra: ContentExtra): CampaignDef {
  const extras = [extra]
  const missionIds = new Set(campaign.stages.flatMap((s) => s.missions.map((m) => m.id)))
  const stageIds = new Set(campaign.stages.map((s) => s.id))
  for (const extra of extras) {
    for (const id of Object.keys(extra.exercises ?? {})) if (!missionIds.has(id)) throw new Error(`extra: unknown mission ${id} in ${campaign.id}`)
    for (const id of Object.keys(extra.exam ?? {})) if (!stageIds.has(id)) throw new Error(`extra: unknown stage ${id} in ${campaign.id}`)
    for (const id of Object.keys(extra.missions ?? {})) if (!stageIds.has(id)) throw new Error(`extra: unknown stage ${id} in ${campaign.id}`)
  }

  return {
    ...campaign,
    stages: campaign.stages.map((stage) => ({
      ...stage,
      missions: (() => {
        const missions: MissionDef[] = stage.missions.map((mission) => {
          const added = extras.flatMap((x) => x.exercises?.[mission.id] ?? [])
          const exercises = [...mission.exercises]
          for (const ex of added) exercises.push(withId(`${mission.id}-e${exercises.length + 1}`, ex))
          return { ...mission, exercises }
        })
        // New missions go after the existing ones, so the ids of the old ones never move.
        // Same prefix as the existing missions (the SQL final stage uses `sql-final-m<n>`).
        const prefix = missions[0]?.id.replace(/-m\d+$/, '') ?? stage.id
        for (const m of extras.flatMap((x) => x.missions?.[stage.id] ?? [])) {
          const id = `${prefix}-m${missions.length + 1}`
          missions.push({ ...m, id, exercises: m.exercises.map((ex, i) => withId(`${id}-e${i + 1}`, ex)) })
        }
        return missions
      })(),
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
