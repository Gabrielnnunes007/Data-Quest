import { SKILLS, type SkillId } from '../../content/skills'

/** Readable name of a skill id (content/skills.ts is the single source). */
export function skillLabel(id: string): string {
  return SKILLS[id as SkillId]?.label ?? id
}
