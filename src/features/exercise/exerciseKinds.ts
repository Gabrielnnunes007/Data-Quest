import type { ExerciseCore } from '@/types/database'

export const KIND_LABEL: Record<ExerciseCore['kind'], string> = {
  sql: 'SQL', python: 'Python', choice: 'Escolha', answer: 'Resposta', deliverable: 'Entrega',
}

/** Forgets unsent work saved by the solvers (same key scheme as code drafts). */
export function clearDraft(draftKey: string) {
  try { localStorage.removeItem(`dq-draft:${draftKey}`) } catch { /* storage unavailable */ }
}
