import { useState } from 'react'
import { BookOpenCheck, Lightbulb } from 'lucide-react'
import { RichText } from '@/features/content/ContextBlock'
import { Spinner } from '@/components/ui/Misc'
import { engine } from '@/services/engine'
import type { HintState } from '@/features/exercise/useHints'
import { cx } from '@/utils/format'


/** "Dica 1/3" button; sits next to the answer button. */
export function HintButton({ state, className }: { state: HintState; className?: string }) {
  if (!state.total) return null
  const next = state.hints.length + 1
  return (
    <button type="button" className={cx('btn btn-ghost', className)} onClick={() => void state.openNext()}
      disabled={state.opening || state.allOpen} aria-label={state.allOpen ? 'Todas as dicas abertas' : `Abrir dica ${next} de ${state.total}`}>
      {state.opening ? <Spinner /> : <Lightbulb size={15} className="text-gold" />}
      {state.allOpen ? 'Dicas abertas' : `Dica ${next}/${state.total}`}
    </button>
  )
}

const LEVEL_LABEL = ['Pista', 'Orientação', 'Caminho']

/** The opened hints, stacked in order. Never covers the editor: it renders in the flow. */
export function HintList({ state }: { state: HintState }) {
  if (!state.total || (!state.hints.length && !state.error)) return null
  return (
    <div className="space-y-2" aria-live="polite">
      {state.hints.map((h) => (
        <div key={h.level} className="rounded-xl bg-gold/5 p-3 text-sm ring-1 ring-gold/25 animate-rise">
          <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold">
            <Lightbulb size={12} /> Dica {h.level} · {LEVEL_LABEL[h.level - 1] ?? ''}
          </p>
          <RichText text={h.body} className="text-ink/90" />
        </div>
      ))}
      {state.error && <p className="text-xs text-ember">{state.error}</p>}
      {!state.allOpen && state.hints.length > 0 && (
        <p className="text-[11px] text-fog">Tente de novo com essa pista. Se ainda travar, a próxima dica avança um passo.</p>
      )}
    </div>
  )
}

/**
 * The commented solution after being stuck: 3 wrong attempts with every hint
 * opened (spec §7). The server decides; this only asks and shows the answer.
 */
export function StuckSolution({ exerciseId, state, wrongAttempts, code }: { exerciseId: string; state: HintState; wrongAttempts: number; code: boolean }) {
  const [body, setBody] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  if (!state.allOpen || wrongAttempts < 1) return null

  async function load() {
    setLoading(true)
    setNote(null)
    try {
      const res = await engine.getExerciseExplanation(exerciseId)
      if (res.available) setBody(res.body ?? 'Este exercício ainda não tem solução comentada.')
      else setNote(`A solução comentada abre depois de 3 tentativas com todas as dicas abertas (você tem ${res.wrong_attempts}). Cada tentativa conta, mesmo as erradas.`)
    } catch (err) {
      setNote(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  if (body) {
    return (
      <div className="rounded-xl bg-arcane/10 p-3 text-sm ring-1 ring-arcane/30 animate-rise">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-arcane-light">
          <BookOpenCheck size={12} /> Solução comentada
        </p>
        <ExplanationText text={body} code={code} className="text-ink/90" />
        <p className="mt-2 text-[11px] text-fog">Agora escreva a solução com as suas palavras e envie: entender e refazer é o que fixa.</p>
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()} disabled={loading}>
        {loading ? <Spinner /> : <BookOpenCheck size={14} />} Ver solução comentada
      </button>
      {note && <p className="text-xs text-mist">{note}</p>}
    </div>
  )
}

const SQL_START = /^(select|with|from|insert|update|delete)\b/i

/** A paragraph of prose (and not a statement of the reference solution). */
function isProse(p: string): boolean {
  const t = p.trim()
  return /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ"“]/.test(t) && !SQL_START.test(t) && /[.!?:)]$/.test(t) && t.split(' ').length > 4
}

/**
 * An explanation of a SQL/Python exercise: the reference solution first (as
 * code), then the reasoning. Choice/answer explanations are plain text.
 */
export function ExplanationText({ text, code, className }: { text: string; code?: boolean; className?: string }) {
  const paragraphs = text.split(/\n{2,}/)
  const first = paragraphs[0]?.trim() ?? ''
  const looksLikeCode = code ?? (!isProse(first) && (SQL_START.test(first) || /^[A-Za-z_][\w.]*\s*=/.test(first) || first.includes('\n')))
  if (!looksLikeCode) return <RichText text={text} className={className} />
  const firstProse = paragraphs.findIndex(isProse)
  const split = firstProse < 0 ? paragraphs.length : firstProse
  const solution = paragraphs.slice(0, split).join('\n\n')
  const prose = paragraphs.slice(split).join('\n\n')
  return (
    <div className={cx('space-y-2', className)}>
      {solution && <pre className="overflow-x-auto rounded-lg bg-void/80 p-3 font-mono text-xs text-ink/90 ring-1 ring-white/10">{solution}</pre>}
      {prose && <RichText text={prose} />}
    </div>
  )
}
