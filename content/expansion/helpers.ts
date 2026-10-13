import type { BossDef, ExamQuestionDef, ExerciseDef, MissionDef, StageDef } from '../types.ts'

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never

/** A mission authored without ids: `<stage>-m<n>` and `<mission>-e<n>` are assigned in order. */
export interface NewMission extends Omit<MissionDef, 'id' | 'exercises'> {
  exercises: WithoutId<ExerciseDef>[]
}

/** A stage of the expansion (Etapa 5): ids of missions, exercises and exam questions are derived. */
export interface NewStage extends Omit<StageDef, 'missions' | 'exam' | 'boss' | 'nightmare'> {
  missions: NewMission[]
  exam: Omit<ExamQuestionDef, 'id'>[]
  boss: BossDef
}

/** Deterministic option rotation, the same one the original exams use. */
export function rotate<T extends { options: string[]; correct: number }>(id: string, item: T): T {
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

function withId(id: string, ex: WithoutId<ExerciseDef>): ExerciseDef {
  return (ex.kind === 'choice' ? rotate(id, { ...ex, id }) : { ...ex, id }) as ExerciseDef
}

export function buildStage(def: NewStage): StageDef {
  return {
    ...def,
    missions: def.missions.map((m, mi) => {
      const id = `${def.id}-m${mi + 1}`
      return { ...m, id, exercises: m.exercises.map((ex, ei) => withId(`${id}-e${ei + 1}`, ex)) }
    }),
    exam: def.exam.map((q, qi) => {
      const id = `${def.id}-q${qi + 1}`
      return rotate(id, { ...q, id })
    }),
  }
}

/** New stages of one campaign, each placed right after an existing (or earlier new) stage. */
export type Insertions = { after: string; stage: StageDef }[]

export function insertStages<T extends { id: string; stages: StageDef[] }>(campaign: T, insertions: Insertions): T {
  const stages = [...campaign.stages]
  for (const { after, stage } of insertions) {
    const at = stages.findIndex((s) => s.id === after)
    if (at < 0) throw new Error(`expansion: unknown stage ${after} in ${campaign.id}`)
    if (stages.some((s) => s.id === stage.id)) throw new Error(`expansion: duplicate stage ${stage.id}`)
    stages.splice(at + 1, 0, stage)
  }
  return { ...campaign, stages }
}
