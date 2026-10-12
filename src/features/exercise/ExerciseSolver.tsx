import { useState, type ReactNode } from 'react'
import { ClipboardCheck, Database, Info, Link2, Play, Send, Terminal } from 'lucide-react'
import { CodeEditor } from '@/features/sql/CodeEditor'
import { ResultTable } from '@/features/sql/ResultTable'
import { SchemaExplorer } from '@/features/sql/SchemaExplorer'
import { useCodeWorkbench } from '@/features/sql/useCodeWorkbench'
import { ContextBlock, RichText } from '@/features/content/ContextBlock'
import { ChoiceList, answerHint, answerPlaceholder } from '@/features/content/AnswerInputs'
import { answerFingerprint, choiceFingerprint, resultSetFingerprint } from '@/lib/sql/fingerprint'
import { ErrorNote, Spinner } from '@/components/ui/Misc'
import type { ExerciseCore } from '@/types/database'
import { cx } from '@/utils/format'

/**
 * The exercise screens (prompt + editor / options / answer box) shared by
 * missions, the Grimório de Revisão, the Simulado, drills and the Desafio Diário. Each caller decides
 * where an answer goes (`submit`) and how the outcome is shown (`renderFeedback`).
 */

/** `correct: null` means the answer was stored without grading (Simulado). */
export interface SubmitOutcome {
  correct: boolean | null
  review?: boolean
  missionDone?: boolean
  explanation?: string | null
}

export type Feedback =
  | { kind: 'correct'; review: boolean; missionDone: boolean; explanation?: string | null }
  | { kind: 'wrong'; reasons: string[] }
  | { kind: 'saved' }

export interface SolverProps {
  exercise: ExerciseCore
  submit: (fingerprint: string, evidence: string) => Promise<SubmitOutcome>
  renderFeedback: (feedback: Feedback | null) => ReactNode
  /** Where unsent work (code, choice, typed answer) is kept between visits. */
  draftKey: string
  /** Side note under the answer area (e.g. "you already solved this"). */
  note?: ReactNode
  /** Simulado: no hints about why an answer is wrong, and answers stay editable. */
  blind?: boolean
}

export function ExerciseSolver(props: SolverProps) {
  switch (props.exercise.kind) {
    case 'choice': return <ChoiceSolver {...props} />
    case 'answer': return <AnswerSolver {...props} />
    case 'deliverable': return <DeliverableSolver {...props} />
    default: return <CodeSolver {...props} />
  }
}

/** A small value kept in localStorage under the same key scheme as code drafts. */
function useDraft<T>(draftKey: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`dq-draft:${draftKey}`)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })
  const update = (next: T) => {
    setValue(next)
    try { localStorage.setItem(`dq-draft:${draftKey}`, JSON.stringify(next)) } catch { /* storage unavailable */ }
  }
  return [value, update]
}

/** Submission state shared by every solver. */
function useSubmission(submitFn: SolverProps['submit']) {
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function submit(fingerprint: Promise<string> | string, evidence: string, wrongReasons: () => string[]) {
    setSubmitError(null)
    setFeedback(null)
    setSubmitting(true)
    try {
      const res = await submitFn(await fingerprint, evidence)
      setFeedback(res.correct === null ? { kind: 'saved' }
        : res.correct ? { kind: 'correct', review: Boolean(res.review), explanation: res.explanation, missionDone: Boolean(res.missionDone) }
          : { kind: 'wrong', reasons: wrongReasons() })
      return res.correct
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : String(err))
      return false
    } finally {
      setSubmitting(false)
    }
  }
  return { submitting, feedback, submitError, submit, clear: () => setFeedback(null) }
}

export function ExercisePrompt({ exercise }: { exercise: ExerciseCore }) {
  return (
    <section className="panel space-y-3 p-5">
      <p className="eyebrow flex items-center gap-1.5"><Info size={12} /> Objetivo</p>
      <RichText text={exercise.prompt} className="text-[15px] leading-relaxed" />
      <ContextBlock context={exercise.context} />
      {(exercise.kind === 'sql' || exercise.kind === 'python') && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
          Colunas esperadas:
          {exercise.expected_columns.map((c) => <code key={c} className="chip font-mono">{c}</code>)}
          {exercise.ordered && <span className="chip border-gold/40 bg-gold/10 text-gold">a ordem das linhas importa</span>}
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// SQL / Python
// ---------------------------------------------------------------------------
function CodeSolver({ exercise, submit, renderFeedback, draftKey, note, blind }: SolverProps) {
  const language = exercise.kind === 'python' ? 'python' : 'sql'
  const wb = useCodeWorkbench(language, exercise.dataset_id, draftKey, exercise.starter_code ?? '')
  const sub = useSubmission(submit)

  async function send() {
    sub.clear()
    const result = await wb.run()
    if (!result) return
    await sub.submit(resultSetFingerprint(result.rows, exercise.ordered), wb.query,
      () => (blind ? [] : diagnose(exercise, result.fields, result.rows.length)))
  }

  const loading = !wb.schema && !wb.engineError
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-4">
        <ExercisePrompt exercise={exercise} />
        <section className="panel space-y-3 p-4">
          <CodeEditor language={language} value={wb.query} docVersion={wb.docVersion} onChange={wb.setQuery} onRun={() => void wb.run()} schema={wb.schema} />
          <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex flex-wrap items-center justify-between gap-2 border-y border-white/5 bg-deep/95 px-4 py-2 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <p className="hidden text-[11px] text-fog sm:block">
              Ctrl/⌘ + Enter executa · {language === 'python'
                ? 'Python + pandas rodando no seu navegador. Guarde a resposta em resultado (ou termine com uma expressão).'
                : 'roda em um PostgreSQL local, no seu navegador'}
            </p>
            <div className="flex w-full gap-2 sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none">
              <button className="btn btn-ghost" onClick={() => void wb.run()} disabled={wb.running || !wb.schema}>
                {wb.running ? <Spinner /> : <Play size={15} />} Executar
              </button>
              <button className="btn btn-life" onClick={() => void send()} disabled={sub.submitting || wb.running || !wb.schema || !wb.query.trim()}>
                {sub.submitting ? <Spinner /> : <Send size={15} />} Enviar resposta
              </button>
            </div>
          </div>
          {loading && language === 'python' && (
            <p className="flex items-center gap-2 text-xs text-mist"><Spinner /> Preparando o Python e o pandas. Na primeira vez leva alguns segundos.</p>
          )}
          {wb.engineError && <ErrorNote message={`Não foi possível iniciar o ambiente local: ${wb.engineError}`} />}
          {wb.error && <pre className="whitespace-pre-wrap rounded-xl bg-blood/10 p-3 font-mono text-xs text-[#ff9aa4] ring-1 ring-blood/30">{wb.error}</pre>}
          {sub.submitError && <ErrorNote message={sub.submitError} />}
        </section>

        {renderFeedback(sub.feedback)}

        {wb.stdout && (
          <section className="space-y-2">
            <p className="eyebrow flex items-center gap-1.5"><Terminal size={12} /> Saída (print)</p>
            <pre className="max-h-48 overflow-auto rounded-xl bg-void/80 p-3 font-mono text-xs text-ink/90 ring-1 ring-white/10">{wb.stdout}</pre>
          </section>
        )}
        {wb.result && (
          <section className="space-y-2">
            <p className="eyebrow">Resultado</p>
            <ResultTable result={wb.result} />
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <section className="panel p-4">
          <p className="eyebrow mb-3 flex items-center gap-1.5"><Database size={12} /> {language === 'python' ? 'DataFrames disponíveis' : 'Tabelas disponíveis'}</p>
          <SchemaExplorer schema={wb.schema} loading={loading} />
        </section>
        {note}
      </aside>
    </div>
  )
}

/** Generic, non-spoiling hints about what is structurally off. */
function diagnose(exercise: ExerciseCore, fields: string[], rowCount: number): string[] {
  const reasons: string[] = []
  if (fields.length !== exercise.expected_columns.length) {
    reasons.push(`Seu resultado tem ${fields.length} coluna(s); a missão pede ${exercise.expected_columns.length}.`)
  }
  if (rowCount === 0) reasons.push('O resultado não tem nenhuma linha. Revise os filtros.')
  if (exercise.ordered) reasons.push('Nesta missão a ordem das linhas faz parte da resposta.')
  reasons.push('Confira os filtros, os agrupamentos e se cada linha aparece só uma vez.')
  return reasons
}

// ---------------------------------------------------------------------------
// Choice
// ---------------------------------------------------------------------------
function ChoiceSolver({ exercise, submit, renderFeedback, draftKey, note, blind }: SolverProps) {
  const sub = useSubmission(submit)
  const [choice, setChoice] = useDraft<number | null>(draftKey, null)
  const correct = sub.feedback?.kind === 'correct'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ExercisePrompt exercise={exercise} />
      <section className="panel space-y-4 p-5">
        <ChoiceList options={exercise.options ?? []} value={choice} disabled={sub.submitting || correct}
          locked={correct ? choice : null} onChange={(i) => { setChoice(i); if (sub.feedback?.kind !== 'correct') sub.clear() }} />
        <div className="flex justify-end">
          <button className="btn btn-life" disabled={choice === null || sub.submitting || correct}
            onClick={() => void sub.submit(choiceFingerprint(exercise.id, choice! + 1), String(choice! + 1),
              () => (blind ? [] : ['Releia o enunciado com calma e elimine as opções que claramente não respondem à pergunta.']))}>
            {sub.submitting ? <Spinner /> : <Send size={15} />} Confirmar
          </button>
        </div>
        {sub.submitError && <ErrorNote message={sub.submitError} />}
      </section>
      {renderFeedback(sub.feedback)}
      {!correct && note}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Typed answer
// ---------------------------------------------------------------------------
function AnswerSolver({ exercise, submit, renderFeedback, draftKey, note, blind }: SolverProps) {
  const sub = useSubmission(submit)
  const [value, setValue] = useDraft(draftKey, '')
  const format = exercise.answer_format === 'number' ? 'number' : 'text'
  const correct = sub.feedback?.kind === 'correct'

  function send() {
    if (!value.trim()) return
    void sub.submit(answerFingerprint(exercise.id, value, format), value, () => (blind ? [] : [
      format === 'number' ? 'Refaça a conta passo a passo e confira se usou as linhas certas.' : 'Confira a grafia e se respondeu exatamente o que foi perguntado.',
    ]))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ExercisePrompt exercise={exercise} />
      <section className="panel space-y-3 p-5">
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); send() }}>
          <input className="input flex-1 font-mono" value={value} disabled={correct} inputMode={format === 'number' ? 'decimal' : 'text'}
            placeholder={answerPlaceholder(format)} onChange={(e) => { setValue(e.target.value); if (sub.feedback?.kind !== 'correct') sub.clear() }} aria-label="Sua resposta" />
          <button className="btn btn-life" disabled={!value.trim() || sub.submitting || correct}>
            {sub.submitting ? <Spinner /> : <Send size={15} />} Enviar
          </button>
        </form>
        <p className="text-[11px] text-fog">{answerHint(format)}</p>
        {sub.submitError && <ErrorNote message={sub.submitError} />}
      </section>
      {renderFeedback(sub.feedback)}
      {!correct && note}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Deliverable (real-world task with evidence)
// ---------------------------------------------------------------------------
function DeliverableSolver({ exercise, submit, renderFeedback, draftKey, note }: SolverProps) {
  const sub = useSubmission(submit)
  const checklist = exercise.checklist ?? []
  const [checked, setChecked] = useState<boolean[]>(() => checklist.map(() => false))
  const [evidence, setEvidence] = useDraft(draftKey, '')
  const isUrl = exercise.answer_format === 'url'
  const urlOk = !isUrl || /^https?:\/\/\S+\.\S+/i.test(evidence.trim())
  const ready = checked.every(Boolean) && evidence.trim().length >= 15 && urlOk
  const correct = sub.feedback?.kind === 'correct'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ExercisePrompt exercise={exercise} />
      <section className="panel space-y-4 p-5">
        <div>
          <p className="eyebrow mb-2 flex items-center gap-1.5"><ClipboardCheck size={12} /> Checklist da entrega</p>
          <ul className="space-y-2">
            {checklist.map((item, i) => (
              <li key={i}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-void/40 px-3 py-2.5 text-sm ring-1 ring-white/10 hover:bg-white/5">
                  <input type="checkbox" className="mt-0.5 size-4 accent-[#3fd68f]" checked={checked[i]} disabled={correct}
                    onChange={(e) => setChecked((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))} />
                  <span className={cx(checked[i] ? 'text-ink' : 'text-mist')}>{item}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <label className="label flex items-center gap-1.5" htmlFor={`ev-${exercise.id}`}>
            {isUrl ? <><Link2 size={12} /> Link da entrega</> : 'Sua entrega'}
          </label>
          {isUrl ? (
            <input id={`ev-${exercise.id}`} className="input font-mono" value={evidence} disabled={correct}
              placeholder="https://github.com/seu-usuario/seu-projeto" onChange={(e) => setEvidence(e.target.value)} />
          ) : (
            <textarea id={`ev-${exercise.id}`} className="input min-h-32" value={evidence} disabled={correct}
              placeholder="Escreva aqui (mínimo de 15 caracteres)" onChange={(e) => setEvidence(e.target.value)} />
          )}
          {isUrl && evidence && !urlOk && <p className="mt-1 text-xs text-ember">Cole um link completo, começando com https://</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="max-w-md text-[11px] text-fog">Entregas não são corrigidas automaticamente: a evidência fica salva no seu histórico. Seja honesto com você mesmo.</p>
          <button className="btn btn-life" disabled={!ready || sub.submitting || correct}
            onClick={() => void sub.submit('', evidence.trim(), () => ['A entrega precisa de pelo menos 15 caracteres (ou um link válido).'])}>
            {sub.submitting ? <Spinner /> : <Send size={15} />} Registrar entrega
          </button>
        </div>
        {sub.submitError && <ErrorNote message={sub.submitError} />}
      </section>
      {renderFeedback(sub.feedback)}
      {!correct && note}
    </div>
  )
}
