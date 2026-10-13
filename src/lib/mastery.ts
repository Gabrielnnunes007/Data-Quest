import type { MasteryState, StageStats } from '@/types/events'

/**
 * Mapa de Fraquezas: turns the raw per-stage counts from get_weakness_map()
 * into a 0-100 mastery score. Each signal is an accuracy; the score is their
 * weighted average over the signals that have data, so a stage is judged
 * only by what the player has actually done there.
 */
export interface MasterySignal {
  key: 'missions' | 'reviews' | 'exam' | 'mock' | 'boss'
  label: string
  pct: number
  samples: number
}

export interface StageMastery {
  score: number | null
  signals: MasterySignal[]
  samples: number
  level: 'strong' | 'medium' | 'weak' | 'none'
}

const WEIGHTS: Record<MasterySignal['key'], number> = {
  missions: 1, reviews: 1.25, exam: 1, mock: 1.25, boss: 0.5,
}

/** Below this many answers the score is shown, but flagged as tentative. */
export const MIN_SAMPLES = 5

const ratio = (hit: number, total: number) => Math.round((100 * hit) / total)

export function stageMastery(s: StageStats): StageMastery {
  const signals: MasterySignal[] = []
  if (s.mission_attempts > 0) {
    signals.push({ key: 'missions', label: 'Missões (acertos por tentativa)', pct: ratio(s.mission_solved, s.mission_attempts), samples: s.mission_attempts })
  }
  if (s.review_attempts > 0) {
    signals.push({ key: 'reviews', label: 'Revisões', pct: ratio(s.review_correct, s.review_attempts), samples: s.review_attempts })
  }
  if (s.exam_attempts > 0 && s.exam_last_pct !== null) {
    signals.push({ key: 'exam', label: 'Última prova', pct: s.exam_last_pct, samples: s.exam_attempts })
  }
  if (s.mock_answers > 0) {
    signals.push({ key: 'mock', label: 'Simulados', pct: ratio(s.mock_correct, s.mock_answers), samples: s.mock_answers })
  }
  if (s.boss_attempts > 0) {
    signals.push({ key: 'boss', label: 'Ataques ao boss com dano', pct: ratio(s.boss_attempts - s.boss_misses, s.boss_attempts), samples: s.boss_attempts })
  }

  const weight = signals.reduce((sum, sig) => sum + WEIGHTS[sig.key], 0)
  const score = weight > 0 ? Math.round(signals.reduce((sum, sig) => sum + sig.pct * WEIGHTS[sig.key], 0) / weight) : null
  const samples = signals.reduce((sum, sig) => sum + sig.samples, 0)
  const level = score === null ? 'none' : score >= 80 ? 'strong' : score >= 60 ? 'medium' : 'weak'
  return { score, signals, samples, level }
}

export const MASTERY_LABEL: Record<StageMastery['level'], string> = {
  strong: 'Dominado', medium: 'Em progresso', weak: 'Ponto fraco', none: 'Sem dados',
}

/** Spec §8 states, decided by the server (get_mastery). */
export const STATE_LABEL: Record<MasteryState, string> = {
  em_andamento: 'Em andamento',
  dados_insuficientes: 'Dados insuficientes',
  em_consolidacao: 'Em consolidação',
  concluido: 'Concluída',
  dominado: 'Dominada',
}

