import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, RotateCcw, Sparkles, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { ExplanationText } from '@/features/exercise/Hints'
import { ExerciseSolver, type Feedback } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL, clearDraft } from '@/features/exercise/exerciseKinds'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import { EmptyState, ErrorNote, FullScreenLoader } from '@/components/ui/Misc'
import type { ReviewCard, ReviewQueue, ReviewResult } from '@/types/events'
import { cx, fmtDate } from '@/utils/format'
import { skillLabel } from '@/lib/skills'
import { PageTitle } from '@/components/ui/PageTitle'

/** Leitner boxes: how long a card rests after a correct answer. */
const BOXES = [
  { box: 1, rest: '1 dia' },
  { box: 2, rest: '3 dias' },
  { box: 3, rest: '7 dias' },
  { box: 4, rest: '14 dias' },
  { box: 5, rest: '30 dias' },
]

const SESSION_SIZE = 20

export default function GrimorioPage() {
  const queue = useAsync(() => engine.getReviewQueue(SESSION_SIZE), [])
  const [session, setSession] = useState<ReviewCard[] | null>(null)

  if (queue.loading && !queue.data) return <FullScreenLoader inline label="Abrindo o Grimório..." />
  if (queue.error) return <ErrorNote message={queue.error} onRetry={queue.reload} />
  const q = queue.data!

  if (session) {
    return <ReviewSession cards={session} onExit={() => { setSession(null); void queue.reload() }} />
  }

  return (
    <div className="space-y-5">
      <PageTitle section="Grimório" title="O que você aprendeu não pode se perder"
        description="Cada exercício resolvido vira um card. Acertou na revisão? Ele descansa mais tempo antes de voltar. Errou? Volta para a caixa 1 e reaparece amanhã. É a repetição espaçada: revisar no momento em que você está quase esquecendo." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.4fr]">
        <TodayCard queue={q} onStart={() => setSession(q.cards)} />
        <BoxesCard queue={q} />
      </div>
    </div>
  )
}

function TodayCard({ queue, onStart }: { queue: ReviewQueue; onStart: () => void }) {
  const { content } = useGame()
  const cap = content.config.review_daily_rewarded ?? 30
  if (queue.total === 0) {
    return (
      <EmptyState icon={<BookOpen size={24} />} title="Seu Grimório está vazio"
        text="Resolva exercícios nas missões. Cada um que você acertar entra aqui para ser revisado nos próximos dias."
        action={<Link to="/campanha" className="btn btn-primary">Ir para a campanha</Link>} />
    )
  }
  if (queue.due === 0) {
    return (
      <EmptyState icon={<Check size={24} />} title="Nada para revisar hoje"
        text={queue.next_due_on ? `O próximo card volta em ${fmtDate(queue.next_due_on, { day: '2-digit', month: 'long' })}.` : 'Volte amanhã.'} />
    )
  }
  return (
    <section className="panel panel-gold flex flex-col gap-4 p-5">
      <div>
        <p className="eyebrow text-gold">Hoje</p>
        <p className="title-display text-4xl font-extrabold tabular-nums">{queue.due}</p>
        <p className="text-sm text-mist">{queue.due === 1 ? 'card para revisar' : 'cards para revisar'}</p>
      </div>
      {(queue.overdue ?? 0) > 0 && (
        <p className="rounded-lg bg-ember/10 px-3 py-2 text-xs text-ember ring-1 ring-ember/30">
          {queue.overdue} {queue.overdue === 1 ? 'card está atrasado' : 'cards estão atrasados'} há mais de 2 dias. Comece por eles: são os que você está mais perto de esquecer.
        </p>
      )}
      <p className="text-xs text-fog">
        Cada acerto vale +{content.config.xp_review ?? 5} XP, até {cap} cards por dia (hoje: {Math.min(queue.rewarded_today, cap)}/{cap}).
        Acertos também contam para o mínimo diário.
      </p>
      <button className="btn btn-gold" onClick={onStart}>
        <Sparkles size={16} /> Revisar {Math.min(queue.due, queue.cards.length)} {queue.cards.length === 1 ? 'card' : 'cards'}
      </button>
    </section>
  )
}

function BoxesCard({ queue }: { queue: ReviewQueue }) {
  const max = Math.max(1, ...BOXES.map((b) => queue.boxes[String(b.box)] ?? 0))
  return (
    <section className="panel p-5">
      <p className="eyebrow mb-1">As 5 caixas</p>
      <p className="mb-4 text-sm text-mist">{queue.total} {queue.total === 1 ? 'card' : 'cards'} no total. Quanto mais à direita, mais firme está a memória.</p>
      <div className="grid grid-cols-5 items-end gap-2" role="list">
        {BOXES.map(({ box, rest }) => {
          const n = queue.boxes[String(box)] ?? 0
          return (
            <div key={box} role="listitem" className="flex flex-col items-center gap-1.5" title={`Caixa ${box}: ${n} cards`}>
              <span className="text-xs font-semibold tabular-nums text-ink">{n}</span>
              <div className="flex h-28 w-full items-end rounded-lg bg-void/50 ring-1 ring-white/5">
                <div className="w-full rounded-lg bg-gradient-to-t from-arcane to-violet transition-all" style={{ height: `${Math.max(n > 0 ? 6 : 0, (n / max) * 100)}%` }} />
              </div>
              <span className="text-[11px] font-semibold text-mist">Caixa {box}</span>
              <span className="text-[10px] text-fog">{rest}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function ReviewSession({ cards, onExit }: { cards: ReviewCard[]; onExit: () => void }) {
  const { content, act } = useGame()
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Record<string, ReviewResult>>({})

  const done = Object.keys(results).length
  if (index >= cards.length) {
    const hits = Object.values(results).filter((r) => r.correct).length
    return (
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <section className="panel panel-gold space-y-3 p-8 animate-pop">
          <Sparkles className="mx-auto text-gold" size={32} />
          <h1 className="title-display text-2xl font-bold">Sessão concluída</h1>
          <p className="text-mist">Você acertou <span className="font-bold text-life">{hits}</span> de {done} {done === 1 ? 'card' : 'cards'}.</p>
          {hits < done && <p className="text-sm text-fog">Os cards que você errou voltam amanhã. Errar na revisão é exatamente o que fortalece a memória.</p>}
          <button className="btn btn-gold" onClick={onExit}><RotateCcw size={15} /> Voltar ao Grimório</button>
        </section>
      </div>
    )
  }

  const card = cards[index]
  // The variant of the day: another exercise of the same skill, so the card trains the idea and not the memorised answer.
  const variant = card.variant_id ? content.exercises.find((e) => e.id === card.variant_id) : undefined
  const exercise = variant ?? content.exercises.find((e) => e.id === card.exercise_id)
  const mission = exercise && content.missions.find((m) => m.id === exercise.mission_id)
  const stage = mission && content.stages.find((s) => s.id === mission.stage_id)
  const next = () => setIndex(index + 1)
  if (!exercise || !mission || !stage) {
    return <ErrorNote message="Este card aponta para um exercício que não existe mais." onRetry={next} />
  }
  const draftKey = `review:${exercise.id}`

  return (
    <div className="space-y-5">
      <header className="panel p-5 animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Grimório · card {index + 1} de {cards.length}</p>
            <h1 className="title-display text-xl font-bold">{mission.title}</h1>
            <p className="text-sm text-mist">{stage.name} · {KIND_LABEL[exercise.kind]} · caixa {card.box}</p>
            {variant && (
              <p className="mt-1 text-xs text-arcane-light">
                Variação do card: mesma habilidade{card.skill_tags?.length ? ` (${skillLabel(card.skill_tags[0])})` : ''}, outro exercício.
              </p>
            )}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onExit}>Encerrar sessão</button>
        </div>
        <div className="mt-4 flex gap-1" aria-hidden>
          {cards.map((c, i) => {
            const r = results[c.exercise_id]
            return <span key={c.exercise_id} className={cx('h-1.5 flex-1 rounded-full',
              r ? (r.correct ? 'bg-life' : 'bg-blood') : i === index ? 'bg-arcane-light' : 'bg-white/10')} />
          })}
        </div>
      </header>

      <ExerciseSolver
        key={card.exercise_id}
        exercise={exercise}
        draftKey={draftKey}
        submit={async (fingerprint, evidence) => {
          if (results[card.exercise_id]) throw new Error('Este card já foi revisado nesta sessão.')
          const res = await act(() => engine.submitReviewAs(card.exercise_id, exercise.id, fingerprint, evidence))
          setResults((prev) => ({ ...prev, [card.exercise_id]: res }))
          if (res.correct) clearDraft(draftKey)
          return { correct: res.correct, review: true, explanation: res.explanation }
        }}
        renderFeedback={(feedback) => (
          <ReviewFeedback feedback={feedback} result={results[card.exercise_id]} missionId={mission.id}
            isLast={index + 1 >= cards.length} onNext={next} />
        )}
      />
    </div>
  )
}

function ReviewFeedback({ feedback, result, missionId, isLast, onNext }: {
  feedback: Feedback | null; result?: ReviewResult; missionId: string; isLast: boolean; onNext: () => void
}) {
  if (!feedback || !result || feedback.kind === 'saved') return null
  const nextButton = (
    <button className="btn btn-primary" onClick={onNext}>{isLast ? 'Ver resumo' : 'Próximo card'} <ArrowRight size={15} /></button>
  )
  if (feedback.kind === 'wrong') {
    return (
      <section className="panel space-y-3 p-5 ring-1 ring-ember/40 animate-rise">
        <p className="flex items-center gap-2 font-semibold text-ember"><X size={18} /> Não foi dessa vez.</p>
        <p className="text-sm text-mist">O card voltou para a caixa 1 e reaparece amanhã. Se quiser reforçar agora, refaça a missão com calma.</p>
        <div className="flex flex-wrap gap-2">
          {nextButton}
          <Link to={`/missao/${missionId}`} className="btn btn-ghost">Estudar a missão</Link>
        </div>
      </section>
    )
  }
  return (
    <section className="panel space-y-3 p-5 ring-1 ring-life/50 animate-pop">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-life/20 text-life"><Check size={26} /></span>
        <div className="flex-1">
          <p className="title-display text-lg font-bold text-life">Lembrou!</p>
          <p className="text-sm text-mist">
            Subiu para a caixa {result.box}. Ele volta em {fmtDate(result.due_on, { day: '2-digit', month: 'long' })}.
          </p>
        </div>
        {nextButton}
      </div>
      {feedback.explanation && (
        <div className="rounded-xl bg-life/5 p-3 text-sm text-mist ring-1 ring-life/20">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-life">Por quê</p>
          <ExplanationText text={feedback.explanation} />
        </div>
      )}
    </section>
  )
}
