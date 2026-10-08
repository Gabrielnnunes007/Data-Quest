import { useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  ArrowRight, Check, ChevronLeft, ClipboardCheck, Database, Info, Link2, Play, Send, Terminal, X,
} from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { CodeEditor } from '@/features/sql/CodeEditor'
import { ResultTable } from '@/features/sql/ResultTable'
import { SchemaExplorer } from '@/features/sql/SchemaExplorer'
import { useCodeWorkbench } from '@/features/sql/useCodeWorkbench'
import { ContextBlock, RichText } from '@/features/content/ContextBlock'
import { ChoiceList, answerHint, answerPlaceholder } from '@/features/content/AnswerInputs'
import { answerFingerprint, choiceFingerprint, resultSetFingerprint } from '@/lib/sql/fingerprint'
import { difficultyLabel, missionStatus, stageMissions } from '@/lib/game'
import { engine } from '@/services/engine'
import { CoinBadge, ErrorNote, Spinner, XpBadge } from '@/components/ui/Misc'
import type { Exercise } from '@/types/database'
import { cx } from '@/utils/format'

type Feedback =
  | { kind: 'correct'; review: boolean; missionDone: boolean; explanation?: string | null }
  | { kind: 'wrong'; reasons: string[] }

const KIND_LABEL: Record<Exercise['kind'], string> = {
  sql: 'SQL', python: 'Python', choice: 'Escolha', answer: 'Resposta', deliverable: 'Entrega',
}

export default function MissionPage() {
  const { missionId } = useParams()
  const { content, player } = useGame()
  const mission = content.missions.find((m) => m.id === missionId)
  const exercises = useMemo(() => content.exercises.filter((e) => e.mission_id === missionId), [content.exercises, missionId])
  const [index, setIndex] = useState(() => {
    const firstOpen = exercises.findIndex((e) => !player.solvedExercises.has(e.id))
    return firstOpen < 0 ? 0 : firstOpen
  })

  if (!mission) return <Navigate to="/missoes" replace />
  const status = missionStatus(content, player, mission)
  if (status === 'locked') return <Navigate to={`/fase/${mission.stage_id}`} replace />
  const stage = content.stages.find((s) => s.id === mission.stage_id)!
  const exercise = exercises[index]
  const nextExercise = index + 1 < exercises.length ? () => setIndex(index + 1) : undefined

  return (
    <div className="space-y-5">
      <Link to={`/fase/${stage.id}`} className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink">
        <ChevronLeft size={16} /> {stage.name}
      </Link>

      <header className="panel p-5 animate-rise">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">{stage.name} · Missão {mission.position} · {difficultyLabel(mission.difficulty)}</p>
            <h1 className="title-display text-2xl font-bold">{mission.title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-mist">{mission.briefing}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm sm:flex-col sm:items-end sm:gap-1">
            {status === 'completed' ? (
              <span className="chip border-life/40 bg-life/10 text-life"><Check size={12} /> Concluída · modo revisão</span>
            ) : (
              <>
                <XpBadge amount={(content.config.xp_mission ?? 50) + (content.config.xp_exercise ?? 10) * exercises.length} />
                <CoinBadge amount={(content.config.coins_mission ?? 20) + (content.config.coins_exercise ?? 3) * exercises.length} />
              </>
            )}
          </div>
        </div>
        {exercises.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {exercises.map((e, i) => (
              <button key={e.id} onClick={() => setIndex(i)}
                className={cx('btn btn-sm', i === index ? 'btn-primary' : 'btn-ghost')}>
                {player.solvedExercises.has(e.id) && <Check size={12} />} Exercício {i + 1}
                <span className="text-[10px] font-normal opacity-70">{KIND_LABEL[e.kind]}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {exercise && <ExerciseSolver key={exercise.id} exercise={exercise} missionId={mission.id} onNextExercise={nextExercise} />}
    </div>
  )
}

function ExerciseSolver(props: { exercise: Exercise; missionId: string; onNextExercise?: () => void }) {
  switch (props.exercise.kind) {
    case 'choice': return <ChoiceSolver {...props} />
    case 'answer': return <AnswerSolver {...props} />
    case 'deliverable': return <DeliverableSolver {...props} />
    default: return <CodeSolver {...props} />
  }
}

/** Submission state shared by every solver. */
function useSubmission(exercise: Exercise) {
  const { act } = useGame()
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function submit(fingerprint: Promise<string> | string, evidence: string, wrongReasons: () => string[]) {
    setSubmitError(null)
    setFeedback(null)
    setSubmitting(true)
    try {
      const fp = await fingerprint
      const res = await act(() => engine.submitExercise(exercise.id, fp, evidence))
      setFeedback(res.correct
        ? { kind: 'correct', review: Boolean(res.review), explanation: res.explanation, missionDone: res.events.some((e) => e.type === 'mission_completed') }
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

function Prompt({ exercise }: { exercise: Exercise }) {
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

function FeedbackPanel({ feedback, exercise, missionId, onNextExercise }: {
  feedback: Feedback | null; exercise: Exercise; missionId: string; onNextExercise?: () => void
}) {
  const { content } = useGame()
  if (!feedback) return null
  if (feedback.kind === 'wrong') {
    return (
      <section className="panel p-5 ring-1 ring-ember/40 animate-rise">
        <p className="flex items-center gap-2 font-semibold text-ember"><X size={18} /> Ainda não. A resposta não confere.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mist">
          {feedback.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
        <p className="mt-2 text-xs text-fog">Errar faz parte. Nenhum progresso foi perdido.</p>
      </section>
    )
  }
  const mission = content.missions.find((m) => m.id === missionId)!
  const next = stageMissions(content, mission.stage_id).find((m) => m.position === mission.position + 1)
  let action: ReactNode
  if (onNextExercise) {
    action = <button className="btn btn-primary" onClick={onNextExercise}>Próximo exercício <ArrowRight size={15} /></button>
  } else if (next) {
    action = <Link to={`/missao/${next.id}`} className="btn btn-primary">Próxima missão <ArrowRight size={15} /></Link>
  } else {
    action = <Link to={`/fase/${mission.stage_id}`} className="btn btn-gold">Voltar à fase <ArrowRight size={15} /></Link>
  }
  return (
    <section className="panel space-y-3 p-5 ring-1 ring-life/50 animate-pop">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-life/20 text-life"><Check size={26} /></span>
        <div className="flex-1">
          <p className="title-display text-lg font-bold text-life">
            {exercise.kind === 'deliverable' ? (feedback.review ? 'Entrega registrada de novo' : 'Entrega registrada!') : feedback.review ? 'Revisão correta' : 'Resposta correta!'}
          </p>
          <p className="text-sm text-mist">
            {feedback.review ? 'Sem XP repetido, mas conta para Recovery Quests e para o mínimo diário.'
              : feedback.missionDone ? 'Missão concluída. O caminho adiante se abre.'
                : onNextExercise ? 'Continue para o próximo exercício da missão.' : 'Muito bem.'}
          </p>
        </div>
        {action}
      </div>
      {feedback.explanation && (
        <div className="rounded-xl bg-life/5 p-3 text-sm text-mist ring-1 ring-life/20">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-life">Por quê</p>
          <RichText text={feedback.explanation} />
        </div>
      )}
    </section>
  )
}

function SolvedNote({ solved }: { solved: boolean }) {
  if (!solved) return null
  return <p className="rounded-xl bg-life/10 p-3 text-xs text-life ring-1 ring-life/30">Você já resolveu este exercício. Resolver de novo é uma ótima revisão.</p>
}

// ---------------------------------------------------------------------------
// SQL / Python
// ---------------------------------------------------------------------------
function CodeSolver({ exercise, missionId, onNextExercise }: { exercise: Exercise; missionId: string; onNextExercise?: () => void }) {
  const { player } = useGame()
  const language = exercise.kind === 'python' ? 'python' : 'sql'
  const wb = useCodeWorkbench(language, exercise.dataset_id, exercise.id, exercise.starter_code ?? '')
  const sub = useSubmission(exercise)
  const solved = player.solvedExercises.has(exercise.id)

  async function submit() {
    sub.clear()
    const result = await wb.run()
    if (!result) return
    await sub.submit(resultSetFingerprint(result.rows, exercise.ordered), wb.query,
      () => diagnose(exercise, result.fields, result.rows.length))
  }

  const loading = !wb.schema && !wb.engineError
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-4">
        <Prompt exercise={exercise} />
        <section className="panel space-y-3 p-4">
          <CodeEditor language={language} value={wb.query} docVersion={wb.docVersion} onChange={wb.setQuery} onRun={() => void wb.run()} schema={wb.schema} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-fog">
              Ctrl/⌘ + Enter executa · {language === 'python'
                ? 'Python + pandas rodando no seu navegador. Guarde a resposta em resultado (ou termine com uma expressão).'
                : 'roda em um PostgreSQL local, no seu navegador'}
            </p>
            <div className="flex gap-2">
              <button className="btn btn-ghost" onClick={() => void wb.run()} disabled={wb.running || !wb.schema}>
                {wb.running ? <Spinner /> : <Play size={15} />} Executar
              </button>
              <button className="btn btn-life" onClick={() => void submit()} disabled={sub.submitting || wb.running || !wb.schema || !wb.query.trim()}>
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

        <FeedbackPanel feedback={sub.feedback} exercise={exercise} missionId={missionId} onNextExercise={onNextExercise} />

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
        <SolvedNote solved={solved} />
      </aside>
    </div>
  )
}

/** Generic, non-spoiling hints about what is structurally off. */
function diagnose(exercise: Exercise, fields: string[], rowCount: number): string[] {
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
function ChoiceSolver({ exercise, missionId, onNextExercise }: { exercise: Exercise; missionId: string; onNextExercise?: () => void }) {
  const { player } = useGame()
  const sub = useSubmission(exercise)
  const [choice, setChoice] = useState<number | null>(null)
  const correct = sub.feedback?.kind === 'correct'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Prompt exercise={exercise} />
      <section className="panel space-y-4 p-5">
        <ChoiceList options={exercise.options ?? []} value={choice} disabled={sub.submitting || correct}
          locked={correct ? choice : null} onChange={(i) => { setChoice(i); if (sub.feedback?.kind === 'wrong') sub.clear() }} />
        <div className="flex justify-end">
          <button className="btn btn-life" disabled={choice === null || sub.submitting || correct}
            onClick={() => void sub.submit(choiceFingerprint(exercise.id, choice! + 1), String(choice! + 1),
              () => ['Releia o enunciado com calma e elimine as opções que claramente não respondem à pergunta.'])}>
            {sub.submitting ? <Spinner /> : <Send size={15} />} Confirmar
          </button>
        </div>
        {sub.submitError && <ErrorNote message={sub.submitError} />}
      </section>
      <FeedbackPanel feedback={sub.feedback} exercise={exercise} missionId={missionId} onNextExercise={onNextExercise} />
      <SolvedNote solved={player.solvedExercises.has(exercise.id) && !correct} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Typed answer
// ---------------------------------------------------------------------------
function AnswerSolver({ exercise, missionId, onNextExercise }: { exercise: Exercise; missionId: string; onNextExercise?: () => void }) {
  const { player } = useGame()
  const sub = useSubmission(exercise)
  const [value, setValue] = useState('')
  const format = exercise.answer_format === 'number' ? 'number' : 'text'
  const correct = sub.feedback?.kind === 'correct'

  function send() {
    if (!value.trim()) return
    void sub.submit(answerFingerprint(exercise.id, value, format), value, () => [
      format === 'number' ? 'Refaça a conta passo a passo e confira se usou as linhas certas.' : 'Confira a grafia e se respondeu exatamente o que foi perguntado.',
    ])
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Prompt exercise={exercise} />
      <section className="panel space-y-3 p-5">
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); send() }}>
          <input className="input flex-1 font-mono" value={value} disabled={correct} inputMode={format === 'number' ? 'decimal' : 'text'}
            placeholder={answerPlaceholder(format)} onChange={(e) => { setValue(e.target.value); if (sub.feedback?.kind === 'wrong') sub.clear() }} aria-label="Sua resposta" />
          <button className="btn btn-life" disabled={!value.trim() || sub.submitting || correct}>
            {sub.submitting ? <Spinner /> : <Send size={15} />} Enviar
          </button>
        </form>
        <p className="text-[11px] text-fog">{answerHint(format)}</p>
        {sub.submitError && <ErrorNote message={sub.submitError} />}
      </section>
      <FeedbackPanel feedback={sub.feedback} exercise={exercise} missionId={missionId} onNextExercise={onNextExercise} />
      <SolvedNote solved={player.solvedExercises.has(exercise.id) && !correct} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Deliverable (real-world task with evidence)
// ---------------------------------------------------------------------------
function DeliverableSolver({ exercise, missionId, onNextExercise }: { exercise: Exercise; missionId: string; onNextExercise?: () => void }) {
  const { player } = useGame()
  const sub = useSubmission(exercise)
  const checklist = exercise.checklist ?? []
  const [checked, setChecked] = useState<boolean[]>(() => checklist.map(() => false))
  const [evidence, setEvidence] = useState('')
  const isUrl = exercise.answer_format === 'url'
  const urlOk = !isUrl || /^https?:\/\/\S+\.\S+/i.test(evidence.trim())
  const ready = checked.every(Boolean) && evidence.trim().length >= 15 && urlOk
  const correct = sub.feedback?.kind === 'correct'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Prompt exercise={exercise} />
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
      <FeedbackPanel feedback={sub.feedback} exercise={exercise} missionId={missionId} onNextExercise={onNextExercise} />
      <SolvedNote solved={player.solvedExercises.has(exercise.id) && !correct} />
    </div>
  )
}
