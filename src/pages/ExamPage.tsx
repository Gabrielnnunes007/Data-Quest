import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Check, ChevronLeft, GraduationCap, RotateCcw, Swords, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import { ErrorNote, Spinner } from '@/components/ui/Misc'
import { stageBoss, stageStatus } from '@/lib/game'
import type { ExamDraw, ExamResult } from '@/types/events'
import { cx } from '@/utils/format'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

export default function ExamPage() {
  const { stageId } = useParams()
  const { content, player, act } = useGame()
  const stage = content.stages.find((s) => s.id === stageId)
  const bank = useMemo(() => content.examQuestions.filter((q) => q.stage_id === stageId), [content.examQuestions, stageId])
  const status = stage ? stageStatus(player, stage) : 'locked'
  const examOpen = status !== 'locked' && status !== 'available'
  const [draw, setDraw] = useState<ExamDraw | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [result, setResult] = useState<ExamResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /** Each attempt draws its questions on the server, so a reload cannot re-roll them. */
  const startAttempt = useCallback(async () => {
    if (!stageId) return
    setDraw(null)
    setError(null)
    try {
      setDraw(await engine.startExam(stageId))
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      // Database without migration 0008: the old exam, every question of the bank.
      if (message.includes('start_exam') && stage) {
        setDraw({ question_ids: bank.map((q) => q.id), total: bank.length, pass_score: stage.exam_pass_score })
      } else {
        setError(message)
      }
    }
  }, [stageId, stage, bank])

  useEffect(() => {
    if (examOpen) void startAttempt()
  }, [examOpen, startAttempt])

  if (!stage) return <Navigate to="/campanha" replace />
  if (!examOpen) return <Navigate to={`/fase/${stage.id}`} replace />
  const boss = stageBoss(content, stage.id)
  const questions = (draw?.question_ids ?? [])
    .map((id) => bank.find((q) => q.id === id))
    .filter((q) => q !== undefined)
  const answered = questions.filter((q) => answers[q.id] !== undefined).length

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      // Indexed by question position; questions outside the draw stay null.
      const byPosition: (number | null)[] = Array.from({ length: Math.max(0, ...questions.map((q) => q.position)) }, () => null)
      for (const q of questions) byPosition[q.position - 1] = answers[q.id] === undefined ? null : answers[q.id] + 1
      setResult(await act(() => engine.submitExam(stage!.id, byPosition)))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  function retry() {
    setAnswers({})
    setResult(null)
    void startAttempt()
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={`/fase/${stage.id}`} className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> {stage.name}</Link>

      <header className="panel panel-gold p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-gold/15 text-gold ring-1 ring-gold/40"><GraduationCap size={24} /></span>
          <div>
            <p className="eyebrow text-gold">Modo Prova</p>
            <h1 className="title-display text-2xl font-bold">{stage.name}</h1>
            <p className="text-sm text-mist">
              {draw ? `${draw.total} desafios sorteados de ${bank.length}` : 'Sorteando os desafios...'}
              {' · '}necessário {draw?.pass_score ?? stage.exam_pass_score}/{draw?.total ?? '-'} para desbloquear {boss ? 'o boss' : 'a próxima fase'}
            </p>
          </div>
        </div>
      </header>

      {result && <ExamOutcome result={result} bossId={boss?.id} stageId={stage.id} campaignId={stage.campaign_id} onRetry={retry} />}

      {!result && !draw && !error && <div className="grid place-items-center py-10"><Spinner /></div>}
      {!result && !draw && error && <ErrorNote message={error} />}

      {!result && draw && (
        <>
          <ol className="space-y-4">
            {questions.map((q, qi) => (
              <li key={q.id} className="panel p-5 animate-rise" style={{ animationDelay: `${qi * 50}ms` }}>
                <p className="eyebrow mb-1">Desafio {qi + 1}</p>
                <p className="font-medium leading-relaxed">{q.prompt}</p>
                <div className="mt-3 grid gap-2">
                  {q.options.map((opt, oi) => {
                    const selected = answers[q.id] === oi
                    return (
                      <button key={oi} onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className={cx('flex items-start gap-3 rounded-xl p-3 text-left text-sm ring-1 transition',
                          selected ? 'bg-arcane/20 ring-arcane/70' : 'bg-void/40 ring-white/10 hover:bg-white/[0.04] hover:ring-white/20')}>
                        <span className={cx('grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold', selected ? 'bg-arcane text-white' : 'bg-white/5 text-mist')}>{LETTERS[oi]}</span>
                        <span className={cx(opt.includes('(') || opt.includes('SELECT') ? 'font-mono text-[13px]' : '')}>{opt}</span>
                      </button>
                    )
                  })}
                </div>
              </li>
            ))}
          </ol>
          {error && <ErrorNote message={error} />}
          <div className="sticky bottom-24 z-10 lg:bottom-4">
            <div className="panel flex items-center justify-between gap-3 p-3">
              <p className="pl-2 text-sm text-mist">{answered}/{questions.length} respondidas</p>
              <button className="btn btn-gold" onClick={() => void submit()} disabled={busy || answered < questions.length}>
                {busy && <Spinner />} Entregar prova
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function ExamOutcome({ result, bossId, stageId, campaignId, onRetry }: {
  result: ExamResult; bossId?: string; stageId: string; campaignId: string; onRetry: () => void
}) {
  const { content } = useGame()
  const pct = Math.round((result.score / result.total) * 100)

  return (
    <section className={cx('panel space-y-5 p-6 animate-pop', result.passed ? 'ring-1 ring-life/50' : 'ring-1 ring-ember/40')}>
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="relative grid size-28 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
            <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="50" cy="50" r="44" fill="none" stroke={result.passed ? '#34d399' : '#ff8a4c'} strokeWidth="8" strokeLinecap="round"
              strokeDasharray={`${(pct / 100) * 276.5} 276.5`} className="transition-[stroke-dasharray] duration-1000" />
          </svg>
          <span className="title-display text-3xl font-extrabold">{result.score}/{result.total}</span>
        </div>
        <h2 className={cx('title-display text-2xl font-bold', result.passed ? 'text-life' : 'text-ember')}>
          {result.passed ? 'Aprovado!' : 'Ainda não dominado'}
        </h2>
        <p className="max-w-md text-sm text-mist">
          {result.passed
            ? bossId ? 'O caminho até o boss está aberto. Prepare-se.' : 'Fase concluída. Uma nova área foi revelada.'
            : `Você precisa de ${result.pass_score}/${result.total}. Seu progresso continua intacto: revise as habilidades abaixo e tente de novo.`}
        </p>
      </div>

      {!result.passed && result.review_skills.length > 0 && (
        <section className="panel space-y-2 p-4">
          <p className="text-sm font-semibold">Habilidades para revisar</p>
          <div className="flex flex-wrap gap-1.5">
            {result.review_skills.map((s) => <span key={s} className="chip text-ember">{s}</span>)}
          </div>
          <p className="text-xs text-fog">O gabarito de cada desafio aparece quando você for aprovado. Pode tentar de novo agora: a nova tentativa sorteia outros desafios.</p>
        </section>
      )}

      <ul className="space-y-2">
        {result.results.map((r, i) => {
          const q = content.examQuestions.find((x) => x.id === r.question_id)
          return (
            <li key={r.question_id} className={cx('rounded-xl p-3 ring-1', r.correct ? 'bg-life/5 ring-life/25' : 'bg-ember/5 ring-ember/25')}>
              <div className="flex items-start gap-2">
                {r.correct ? <Check size={16} className="mt-0.5 shrink-0 text-life" /> : <X size={16} className="mt-0.5 shrink-0 text-ember" />}
                <div className="text-sm">
                  <p><span className="text-fog">Desafio {i + 1} · </span>{q?.prompt}</p>
                  {!r.correct && <p className="mt-1 text-xs text-ember">Revisar: {r.skill}</p>}
                  {r.explanation && <p className="mt-1 text-xs text-mist">{r.explanation}</p>}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-wrap justify-center gap-2">
        {result.passed && bossId && <Link to={`/boss/${bossId}`} className="btn btn-blood"><Swords size={16} /> Enfrentar o boss</Link>}
        {result.passed && !bossId && <Link to={`/campanha/${campaignId}`} className="btn btn-primary">Ver o mapa</Link>}
        {!result.passed && <Link to={`/fase/${stageId}`} className="btn btn-ghost">Revisar missões</Link>}
        <button className="btn btn-ghost" onClick={onRetry}><RotateCcw size={15} /> Tentar novamente</button>
      </div>
    </section>
  )
}
