import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, Coins as CoinsIcon, Flame, Lock, Package, Skull, Swords, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { ExplanationText } from '@/features/exercise/Hints'
import { ExerciseSolver, type Feedback } from '@/features/exercise/ExerciseSolver'
import { KIND_LABEL, clearDraft } from '@/features/exercise/exerciseKinds'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import { SceneBackdrop } from '@/components/art/DungeonArt'
import { CoinBadge, ErrorNote, FullScreenLoader, Spinner, XpBadge } from '@/components/ui/Misc'
import { PageTitle } from '@/components/ui/PageTitle'
import type { Dungeon, DungeonRoom, DungeonRun } from '@/types/events'
import { cx } from '@/utils/format'

const ROOM_LABEL: Record<DungeonRoom['kind'], string> = { monster: 'Monstro', trap: 'Armadilha', chest: 'Baú', boss: 'Chefe' }
const ROOM_RULE: Record<DungeonRoom['kind'], string> = {
  monster: 'Errar não custa nada.',
  trap: 'Cada erro apaga uma tocha.',
  chest: 'Abre sozinho quando a sala anterior cai.',
  boss: 'Dois golpes certos. Cada erro apaga uma tocha.',
}

/**
 * Masmorras (/masmorras and /masmorras/:id), Etapa 8. A run is six rooms drawn
 * from stages the player already opened. The server checks every answer, burns
 * torches in traps and boss rooms, and never takes progress away: a retreat
 * only ends the run. The first clear pays XP and coins; after that one clear a
 * day rolls loot.
 */
export default function DungeonsPage() {
  const { dungeonId } = useParams<{ dungeonId: string }>()
  const list = useAsync(() => engine.getDungeons(), [])
  if (list.loading && !list.data) return <FullScreenLoader inline label="Acendendo as tochas..." />
  if (list.error) {
    return (
      <div className="space-y-5">
        <PageTitle section="Masmorras" title="Travessias sob os reinos" />
        <ErrorNote message="As masmorras ainda não estão disponíveis neste banco de dados. Rode a migration da Etapa 8." onRetry={list.reload} />
      </div>
    )
  }
  const dungeon = dungeonId ? list.data!.find((d) => d.id === dungeonId) : undefined
  if (dungeonId) {
    if (!dungeon) return <ErrorNote message="Masmorra não encontrada." />
    return <RunView key={dungeon.id} dungeon={dungeon} onChanged={list.reload} />
  }
  return <DungeonList dungeons={list.data!} />
}

function DungeonList({ dungeons }: { dungeons: Dungeon[] }) {
  const { player } = useGame()
  return (
    <div className="space-y-5">
      <PageTitle section="Masmorras" title="Travessias sob os reinos" />
      <p className="mx-auto max-w-2xl text-center text-sm text-mist">
        Seis salas com monstros, armadilhas, um baú e um chefe. Os desafios vêm de fases que você já abriu. Recuar não custa nada, e vencer pode render espólios.
      </p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {dungeons.map((d, i) => (
          <Link key={d.id} to={d.locked ? '#' : `/masmorras/${d.id}`} onClick={(e) => d.locked && e.preventDefault()}
            className={cx('panel relative overflow-hidden p-5', d.locked ? 'opacity-70' : 'panel-interactive')}>
            <SceneBackdrop dungeon deep={i === 1} />
            <div className="relative space-y-3">
              <p className="eyebrow">{d.locked ? <><Lock size={12} className="mr-1 inline" /> Abre no nível {d.min_level}</> : d.active ? 'Travessia em andamento' : d.ever_cleared ? 'Já vencida' : 'Nível ' + d.min_level}</p>
              <h2 className="title-display text-xl font-bold">{d.name}</h2>
              <p className="text-sm text-mist">{d.description}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-fog">
                <span className="chip">{d.rooms.length} salas</span>
                <span className="chip"><Flame size={12} /> 3 tochas</span>
                {!d.ever_cleared && <><XpBadge amount={d.xp} /><CoinBadge amount={d.coins + d.rooms.reduce((n, r) => n + (r.coins ?? 0), 0)} /></>}
                {d.ever_cleared && <span className="chip"><Package size={12} /> {d.looted_today ? 'Espólio de hoje já rolado' : 'Espólio de hoje disponível'}</span>}
              </div>
              {player.profile.level < d.min_level && <p className="text-xs text-ember">Você está no nível {player.profile.level}.</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

function RunView({ dungeon, onChanged }: { dungeon: Dungeon; onChanged: () => void }) {
  const [run, setRun] = useState<DungeonRun | null>(dungeon.active)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function start() {
    setBusy(true)
    setError(null)
    try {
      setRun(await engine.startDungeon(dungeon.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const deep = dungeon.min_level >= 20
  if (run && run.status === 'active') return <ActiveRun dungeon={dungeon} run={run} setRun={setRun} onChanged={onChanged} />

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink />
      {run && <Outcome dungeon={dungeon} run={run} />}
      <section className="panel relative overflow-hidden p-6 animate-rise">
        <SceneBackdrop dungeon deep={deep} />
        <div className="relative space-y-4">
          <Skull size={32} className="text-gold" />
          <div>
            <p className="eyebrow">Masmorra · nível {dungeon.min_level}</p>
            <h1 className="title-display text-2xl font-bold">{dungeon.name}</h1>
            <p className="mt-2 text-sm text-mist">{dungeon.description}</p>
          </div>
          <ol className="space-y-2">
            {dungeon.rooms.map((r, i) => (
              <li key={i} className="rounded-xl bg-void/40 p-3 ring-1 ring-white/10">
                <p className="text-sm font-semibold">{i + 1}. {r.name} <span className="text-xs font-normal text-fog">· {ROOM_LABEL[r.kind]}</span></p>
                <p className="text-xs text-mist">{ROOM_RULE[r.kind]}</p>
              </li>
            ))}
          </ol>
          <ul className="list-disc space-y-1 pl-5 text-sm text-mist">
            <li>Você tem 3 tochas. Se elas apagarem, a travessia termina e você pode recomeçar na hora. Nada do seu progresso é perdido.</li>
            <li>As dicas valem, e os acertos contam para o domínio das fases.</li>
            <li>{dungeon.ever_cleared
              ? 'A recompensa de XP e moedas foi paga na primeira vez. Agora, uma vitória por dia pode render um espólio.'
              : `A primeira vitória paga ${dungeon.xp} XP e ${dungeon.coins + dungeon.rooms.reduce((n, r) => n + (r.coins ?? 0), 0)} moedas. Depois, uma vitória por dia pode render um espólio.`}</li>
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn btn-gold" onClick={() => void start()} disabled={busy}>{busy ? <Spinner /> : <Swords size={16} />} Entrar</button>
            {error && <p className="text-sm text-ember">{error}</p>}
          </div>
        </div>
      </section>
    </div>
  )
}

function BackLink() {
  return <Link to="/masmorras" className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> Masmorras</Link>
}

function Outcome({ dungeon, run }: { dungeon: Dungeon; run: DungeonRun }) {
  if (run.status === 'cleared') {
    return (
      <section className="panel panel-gold space-y-3 p-6 text-center animate-pop">
        <Skull className="mx-auto text-gold" size={36} />
        <h2 className="title-display text-xl font-bold">{dungeon.name} vencida</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {run.paid_xp > 0 && <XpBadge amount={run.paid_xp} />}
          {run.paid_coins > 0 && <CoinBadge amount={run.paid_coins} />}
          {run.looted && <span className="chip"><Package size={12} /> Espólio rolado hoje</span>}
        </div>
        <p className="text-sm text-mist">
          {run.paid_xp > 0 ? 'Primeira travessia concluída. Se algo caiu, o aviso do espólio aparece no topo.' : run.looted ? 'Se algo caiu, o aviso do espólio aparece no topo.' : 'O espólio de hoje já foi rolado. Volte amanhã.'}
        </p>
      </section>
    )
  }
  return (
    <section className="panel space-y-2 p-6 text-center ring-1 ring-ember/40 animate-pop">
      <Flame className="mx-auto text-ember" size={32} />
      <h2 className="title-display text-xl font-bold">As tochas se apagaram</h2>
      <p className="text-sm text-mist">Você recuou da sala {Math.min(run.room + 1, dungeon.rooms.length)}. Nada foi perdido: XP, moedas e fases continuam como estavam.</p>
    </section>
  )
}

function ActiveRun({ dungeon, run, setRun, onChanged }: { dungeon: Dungeon; run: DungeonRun; setRun: (r: DungeonRun) => void; onChanged: () => void }) {
  const { content, act } = useGame()
  const [last, setLast] = useState<{ explanation?: string | null } | null>(null)
  const roomIndex = Math.min(run.room, dungeon.rooms.length - 1)
  const room = dungeon.rooms[roomIndex]
  const roomExercises = run.layout[roomIndex]?.exercises ?? []
  const exerciseId = roomExercises.find((id) => !run.solved_ids.includes(id))
  const exercise = content.exercises.find((e) => e.id === exerciseId)
  const mission = exercise && content.missions.find((m) => m.id === exercise.mission_id)
  const origin = mission && content.stages.find((s) => s.id === mission.stage_id)
  const deep = dungeon.min_level >= 20

  return (
    <div className="space-y-5">
      <BackLink />
      <header className="panel relative overflow-hidden p-5 animate-rise">
        <SceneBackdrop dungeon deep={deep} />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow">{dungeon.name} · sala {roomIndex + 1} de {dungeon.rooms.length}</p>
              <h1 className="title-display text-xl font-bold">{room.name}</h1>
              <p className="text-sm text-mist">{room.text}</p>
              <p className="mt-1 text-xs text-fog">{ROOM_LABEL[room.kind]} · {ROOM_RULE[room.kind]}{origin && exercise ? ` · De ${origin.name} · ${KIND_LABEL[exercise.kind]}` : ''}</p>
            </div>
            <div className="flex items-center gap-1" aria-label={`${run.torches} tochas`}>
              {[0, 1, 2].map((i) => <Flame key={i} size={22} className={i < run.torches ? 'text-ember' : 'text-fog/40'} />)}
            </div>
          </div>
          <ol className="flex flex-wrap gap-2" aria-label="Salas">
            {dungeon.rooms.map((r, i) => {
              const done = i < run.room
              return (
                <li key={i} className={cx('chip gap-1.5', i === roomIndex && 'ring-1 ring-arcane-light text-ink', done && 'text-life')}>
                  {done ? <Check size={12} /> : r.kind === 'chest' ? <CoinsIcon size={12} /> : <span className="tabular-nums">{i + 1}</span>} {ROOM_LABEL[r.kind]}
                </li>
              )
            })}
          </ol>
        </div>
      </header>

      {room.kind === 'chest' ? (
        <ErrorNote message="Recarregue a página: o baú já deveria ter aberto." />
      ) : !exercise ? (
        <ErrorNote message="Este desafio não está no conteúdo carregado. Recarregue a página." />
      ) : (
        <>
          {last?.explanation && (
            <section className="panel space-y-2 p-5 ring-1 ring-life/40">
              <p className="flex items-center gap-2 font-semibold text-life"><Check size={18} /> Sala anterior vencida</p>
              <ExplanationText text={last.explanation} className="text-sm text-mist" />
            </section>
          )}
          <ExerciseSolver
            key={`${run.id}:${exercise.id}`}
            exercise={exercise}
            draftKey={`dungeon:${run.id}:${exercise.id}`}
            note={<p className="text-xs text-fog">{room.kind === 'monster' ? 'Errar não custa tochas aqui. Use as dicas se travar.' : 'Cuidado: cada erro nesta sala apaga uma tocha.'}</p>}
            submit={async (fingerprint, evidence) => {
              const res = await act(() => engine.submitDungeonAnswer(run.id, exercise.id, fingerprint, evidence))
              setRun(res.run)
              setLast(res.correct ? { explanation: res.explanation } : null)
              if (res.correct) clearDraft(`dungeon:${run.id}:${exercise.id}`)
              if (res.run.status !== 'active') onChanged()
              return { correct: res.correct, review: true, explanation: res.explanation }
            }}
            renderFeedback={(feedback) => <DungeonFeedback feedback={feedback} room={room} />}
          />
          {run.room > 0 && roomExercises.length > 1 && <p className="text-center text-xs text-fog">Sala do chefe: {roomExercises.filter((id) => run.solved_ids.includes(id)).length} de {roomExercises.length} golpes dados.</p>}
        </>
      )}
      <p className="flex items-center justify-center gap-1 text-xs text-fog"><ArrowRight size={12} /> Sair da página não perde a travessia: ela continua onde parou.</p>
    </div>
  )
}

function DungeonFeedback({ feedback, room }: { feedback: Feedback | null; room: DungeonRoom }) {
  if (!feedback || feedback.kind !== 'wrong') return null
  return (
    <section className="panel space-y-2 p-5 ring-1 ring-ember/40 animate-rise">
      <p className="flex items-center gap-2 font-semibold text-ember">
        <X size={18} /> {room.kind === 'monster' ? 'O golpe não entrou.' : 'Uma tocha se apagou.'}
      </p>
      {feedback.reasons.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-mist">{feedback.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      )}
    </section>
  )
}
