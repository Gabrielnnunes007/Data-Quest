import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  Check, ChevronLeft, Coins, Database, Heart, History, Lightbulb, Lock, Play, RotateCcw, ScrollText, Swords, Target, Trophy,
} from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { CodeEditor } from '@/features/sql/CodeEditor'
import { ResultTable } from '@/features/sql/ResultTable'
import { SchemaExplorer } from '@/features/sql/SchemaExplorer'
import { useCodeWorkbench } from '@/features/sql/useCodeWorkbench'
import { ContextBlock, RichText } from '@/features/content/ContextBlock'
import { ChoiceList, answerHint, answerPlaceholder } from '@/features/content/AnswerInputs'
import { BossArt } from '@/components/art/BossArt'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { CoinBadge, ErrorNote, Spinner, XpBadge } from '@/components/ui/Misc'
import { Modal } from '@/components/ui/Modal'
import { answerFingerprint, candidateFingerprints, choiceFingerprint } from '@/lib/sql/fingerprint'
import { bossStatus, inventoryCount } from '@/lib/game'
import { engine } from '@/services/engine'
import { useAsync } from '@/hooks/useAsync'
import type { Boss, BossHint, BossObjective } from '@/types/database'
import type { BossAttemptResult } from '@/types/events'
import { cx, fmtDateTime } from '@/utils/format'

export default function BossBattlePage() {
  const { bossId } = useParams()
  const { content, player } = useGame()
  const boss = content.bosses.find((b) => b.id === bossId)
  if (!boss) return <Navigate to="/missoes" replace />
  const status = bossStatus(content, player, boss)
  if (status === 'locked') return <LockedBoss boss={boss} />
  return <Battle boss={boss} />
}

function LockedBoss({ boss }: { boss: Boss }) {
  const { content } = useGame()
  const stage = content.stages.find((s) => s.id === boss.stage_id)!
  return (
    <div className="mx-auto max-w-lg space-y-4 text-center">
      <div className="panel panel-blood overflow-hidden">
        <div className="h-64"><BossArt artKey={boss.art_key} locked /></div>
        <div className="space-y-3 p-6">
          <p className="eyebrow">{boss.requires_boss_id ? 'Pesadelo adormecido' : 'Boss bloqueado'}</p>
          <h1 className="title-display text-2xl font-bold">{boss.name}</h1>
          <p className="text-sm text-mist">
            {boss.requires_boss_id
              ? `Derrote o boss da fase ${stage.name} para despertar este Pesadelo.`
              : `Complete as missões da fase ${stage.name} e passe no Modo Prova para enfrentar este guardião.`}
          </p>
          <Link to={`/fase/${stage.id}`} className="btn btn-primary"><Lock size={15} /> Ir para a fase</Link>
        </div>
      </div>
    </div>
  )
}

function Battle({ boss }: { boss: Boss }) {
  const { content, player, act } = useGame()
  const objectives = useMemo(() => content.objectives.filter((o) => o.boss_id === boss.id), [content.objectives, boss.id])

  const state = player.bosses.find((b) => b.boss_id === boss.id)
  const hp = state?.hp ?? boss.max_hp
  const solved = new Set(state?.solved_objectives ?? [])
  const defeated = Boolean(state?.defeated_at)
  const stage = content.stages.find((s) => s.id === boss.stage_id)!

  const attempts = useAsync(() => engine.getBossAttempts(boss.id), [boss.id])
  const [hits, setHits] = useState<{ id: number; damage: number }[]>([])
  const [hurt, setHurt] = useState(false)
  const [showLore, setShowLore] = useState(false)

  /** Sends one attack; the attack area decides how fingerprints are built. */
  const performAttack = useCallback(async (query: string, fingerprints: string[]) => {
    const res = await act(() => engine.submitBossAttempt(boss.id, query, fingerprints))
    if (res.damage > 0) {
      const id = Date.now()
      setHits((h) => [...h, { id, damage: res.damage }])
      setHurt(true)
      window.setTimeout(() => setHurt(false), 600)
      window.setTimeout(() => setHits((h) => h.filter((x) => x.id !== id)), 1500)
    }
    void attempts.reload()
    return res
  }, [act, boss.id, attempts])

  const recovery = player.recoveryQuests.find((q) => q.boss_id === boss.id && q.status === 'open')
  const isQuiz = boss.kind === 'quiz'

  return (
    <div className="space-y-5">
      <Link to={`/fase/${stage.id}`} className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"><ChevronLeft size={16} /> {stage.name}</Link>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Arena */}
        <section className="panel panel-blood relative overflow-hidden">
          <div className="relative h-72 sm:h-96">
            <BossArt artKey={boss.art_key} hurt={hurt} defeated={defeated} />
            {hits.map((h) => <span key={h.id} className="damage-number">-{h.damage}</span>)}
            {defeated && (
              <div className="absolute right-4 top-4 rotate-6 rounded-lg border-2 border-gold/70 bg-void/70 px-3 py-1 title-display text-sm font-extrabold tracking-widest text-gold">
                DERROTADO
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
              <div>
                <p className="eyebrow text-blood">Boss · {boss.theme}</p>
                <h1 className="title-display text-3xl font-extrabold drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{boss.name}</h1>
                <p className="text-sm text-mist">{boss.epithet}</p>
              </div>
              <div className="flex items-center gap-3">
                <Heart size={18} className="shrink-0 fill-blood text-blood" />
                <ProgressBar value={(hp / boss.max_hp) * 100} tone="blood" height={14} className="flex-1" />
                <span className="w-20 text-right font-mono text-sm font-bold tabular-nums">{hp} / {boss.max_hp}</span>
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-mist">{boss.description}</p>
              <button className="btn btn-ghost btn-sm shrink-0" onClick={() => setShowLore(true)}><ScrollText size={14} /> História</button>
            </div>
          </div>
        </section>

        {/* Objectives + rewards */}
        <div className="space-y-5">
          <section className="panel p-5">
            <p className="eyebrow mb-3 flex items-center gap-1.5"><Target size={12} /> Objetivos ({solved.size}/{objectives.length})</p>
            <ul className="space-y-2">
              {objectives.map((o) => {
                const done = solved.has(o.id)
                return (
                  <li key={o.id} className={cx('flex items-center gap-3 rounded-xl p-2.5 ring-1 transition', done ? 'bg-life/10 ring-life/30' : 'bg-void/40 ring-white/5')}>
                    <span className={cx('grid size-6 shrink-0 place-items-center rounded-md', done ? 'bg-life text-void' : 'bg-white/5 text-fog')}>
                      {done ? <Check size={14} strokeWidth={3} /> : <Swords size={12} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cx('text-sm font-semibold', done && 'text-life')}>{o.label}</p>
                      <p className="truncate text-xs text-mist">{o.description}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-blood">-{o.damage} HP</span>
                  </li>
                )
              })}
            </ul>
          </section>
          <section className="panel panel-gold p-5">
            <p className="eyebrow mb-2 flex items-center gap-1.5 text-gold"><Trophy size={12} /> Recompensa</p>
            <div className="flex gap-5"><XpBadge amount={boss.xp_reward} /><CoinBadge amount={boss.coin_reward} /></div>
            <p className="mt-2 text-xs text-mist">
              {boss.requires_boss_id
                ? 'Desafio opcional do Modo Pesadelo: vale para a conquista Lenda dos Dados.'
                : `+ conclusão da fase ${stage.name} e a próxima área revelada.`}
            </p>
          </section>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="panel space-y-3 p-5">
          <p className="eyebrow">O problema</p>
          <RichText text={boss.problem} className="text-[15px] leading-relaxed" />
          <ContextBlock context={boss.context} />
        </section>
        {boss.requires_boss_id ? <NoHintsPanel /> : <HintsPanel bossId={boss.id} />}
      </div>

      {recovery && (
        <section className="panel flex flex-col gap-3 p-5 ring-1 ring-arcane/50 sm:flex-row sm:items-center">
          <RotateCcw className="shrink-0 text-arcane-light" size={22} />
          <div className="flex-1">
            <p className="font-semibold">Você precisa reforçar algumas habilidades</p>
            <p className="text-sm text-mist">{recovery.description} ({recovery.progress}/{recovery.required})</p>
          </div>
          <Link to={`/fase/${recovery.stage_id}`} className="btn btn-primary btn-sm">Iniciar Recovery Quest</Link>
        </section>
      )}

      {isQuiz
        ? <QuizAttack objectives={objectives} solved={solved} attempts={attempts.data ?? []} onAttack={performAttack} />
        : <CodeAttack boss={boss} objectives={objectives} attempts={attempts.data ?? []} onAttack={performAttack} />}

      <Modal open={showLore} onClose={() => setShowLore(false)} title={boss.name}>
        <p className="text-sm italic leading-relaxed text-mist">{boss.lore}</p>
      </Modal>
    </div>
  )
}

type AttackFn = (query: string, fingerprints: string[]) => Promise<BossAttemptResult>
type AttemptRow = { id: string; query: string; damage: number; hp_after: number; created_at: string; objectives_hit: string[] }

/** SQL / Python bosses: one query, every key/value column is a candidate hit. */
function CodeAttack({ boss, objectives, attempts, onAttack }: { boss: Boss; objectives: BossObjective[]; attempts: AttemptRow[]; onAttack: AttackFn }) {
  const language = boss.kind === 'python' ? 'python' : 'sql'
  const wb = useCodeWorkbench(language, boss.dataset_id, `boss:${boss.id}`)
  const keySets = useMemo(() => {
    const seen = new Map<string, string[]>()
    objectives.filter((o) => o.mode === 'column').forEach((o) => seen.set(o.key_columns.join(','), o.key_columns))
    return [...seen.values()]
  }, [objectives])
  const [attacking, setAttacking] = useState(false)
  const [outcome, setOutcome] = useState<BossAttemptResult | null>(null)
  const [attackError, setAttackError] = useState<string | null>(null)

  async function attack() {
    setAttackError(null)
    setOutcome(null)
    const result = await wb.run()
    if (!result) return
    setAttacking(true)
    try {
      setOutcome(await onAttack(wb.query, await candidateFingerprints(result.fields, result.rows, keySets)))
    } catch (err) {
      setAttackError(err instanceof Error ? err.message : String(err))
    } finally {
      setAttacking(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="panel min-w-0 space-y-3 p-4">
        <p className="eyebrow">Sua solução ({language === 'python' ? 'Python' : 'SQL'})</p>
        <CodeEditor language={language} value={wb.query} docVersion={wb.docVersion} onChange={wb.setQuery} onRun={() => void wb.run()} schema={wb.schema} minHeight={220}
          placeholder={language === 'python' ? 'Transforme a pergunta de negócio em código pandas... (guarde em resultado)' : 'Transforme a pergunta de negócio em uma consulta...'} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-fog">Você pode atacar quantas vezes quiser. O importante é aprender.</p>
          <div className="flex gap-2">
            <button className="btn btn-ghost" onClick={() => void wb.run()} disabled={wb.running || !wb.schema}>
              {wb.running ? <Spinner /> : <Play size={15} />} Executar
            </button>
            <button className="btn btn-blood" onClick={() => void attack()} disabled={attacking || wb.running || !wb.schema || !wb.query.trim()}>
              {attacking ? <Spinner /> : <Swords size={15} />} Atacar
            </button>
          </div>
        </div>
        {!wb.schema && !wb.engineError && language === 'python' && (
          <p className="flex items-center gap-2 text-xs text-mist"><Spinner /> Preparando o Python e o pandas...</p>
        )}
        {wb.engineError && <ErrorNote message={`Não foi possível iniciar o ambiente local: ${wb.engineError}`} />}
        {wb.error && <pre className="whitespace-pre-wrap rounded-xl bg-blood/10 p-3 font-mono text-xs text-[#ff9aa4] ring-1 ring-blood/30">{wb.error}</pre>}
        {attackError && <ErrorNote message={attackError} />}
        {outcome && <AttackOutcome outcome={outcome} quiz={false} />}
        {wb.stdout && <pre className="max-h-40 overflow-auto rounded-xl bg-void/80 p-3 font-mono text-xs text-ink/90 ring-1 ring-white/10">{wb.stdout}</pre>}
        {wb.result && <ResultTable result={wb.result} />}
      </section>

      <div className="space-y-5">
        <section className="panel p-4">
          <p className="eyebrow mb-3 flex items-center gap-1.5"><Database size={12} /> {language === 'python' ? 'DataFrames' : 'Dados do reino'}</p>
          <SchemaExplorer schema={wb.schema} loading={!wb.schema && !wb.engineError} />
        </section>
        <AttemptsPanel attempts={attempts} objectives={objectives} onLoad={wb.loadQuery} />
      </div>
    </div>
  )
}

/** Quiz bosses: each open objective is a question of the case. */
function QuizAttack({ objectives, solved, attempts, onAttack }: { objectives: BossObjective[]; solved: Set<string>; attempts: AttemptRow[]; onAttack: AttackFn }) {
  const [answers, setAnswers] = useState<Record<string, string | number>>({})
  const [attacking, setAttacking] = useState(false)
  const [outcome, setOutcome] = useState<BossAttemptResult | null>(null)
  const [attackError, setAttackError] = useState<string | null>(null)
  const open = objectives.filter((o) => !solved.has(o.id))
  const answered = open.filter((o) => answers[o.id] !== undefined && String(answers[o.id]).trim() !== '')

  async function attack() {
    setAttackError(null)
    setOutcome(null)
    setAttacking(true)
    try {
      const fingerprints = await Promise.all(answered.map((o) => o.mode === 'choice'
        ? choiceFingerprint(o.id, Number(answers[o.id]) + 1)
        : answerFingerprint(o.id, String(answers[o.id]), o.answer_format === 'number' ? 'number' : 'text')))
      const summary = answered.map((o) => `${o.label}: ${o.mode === 'choice' ? (o.options ?? [])[Number(answers[o.id])] : answers[o.id]}`).join('\n')
      const res = await onAttack(summary, fingerprints)
      setOutcome(res)
      // Keep only the answers that did not land, so the player can rethink them.
      const hit = new Set(res.hits.map((h) => h.id))
      setAnswers((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !hit.has(id))))
    } catch (err) {
      setAttackError(err instanceof Error ? err.message : String(err))
    } finally {
      setAttacking(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="panel min-w-0 space-y-4 p-5">
        <p className="eyebrow">Suas respostas</p>
        {open.length === 0 && <p className="text-sm text-life">Todos os objetivos foram cumpridos.</p>}
        <ol className="space-y-5">
          {objectives.map((o, i) => {
            const done = solved.has(o.id)
            return (
              <li key={o.id} className={cx('space-y-2', done && 'opacity-60')}>
                <p className="text-sm font-semibold">
                  <span className="mr-2 font-mono text-xs text-fog">{i + 1}.</span>{o.question}
                  {done && <span className="chip ml-2 border-life/40 bg-life/10 text-life"><Check size={11} /> cumprido</span>}
                </p>
                {!done && (o.mode === 'choice' ? (
                  <ChoiceList options={o.options ?? []} value={answers[o.id] === undefined ? null : Number(answers[o.id])}
                    disabled={attacking} onChange={(idx) => setAnswers((a) => ({ ...a, [o.id]: idx }))} />
                ) : (
                  <div>
                    <input className="input font-mono" value={String(answers[o.id] ?? '')} disabled={attacking}
                      inputMode={o.answer_format === 'number' ? 'decimal' : 'text'} placeholder={answerPlaceholder(o.answer_format)}
                      onChange={(e) => setAnswers((a) => ({ ...a, [o.id]: e.target.value }))} aria-label={o.question ?? o.label} />
                    <p className="mt-1 text-[11px] text-fog">{answerHint(o.answer_format)}</p>
                  </div>
                ))}
              </li>
            )
          })}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4">
          <p className="text-[11px] text-fog">Responda quantas quiser e ataque. Cada resposta certa causa dano.</p>
          <button className="btn btn-blood" onClick={() => void attack()} disabled={attacking || answered.length === 0}>
            {attacking ? <Spinner /> : <Swords size={15} />} Atacar ({answered.length})
          </button>
        </div>
        {attackError && <ErrorNote message={attackError} />}
        {outcome && <AttackOutcome outcome={outcome} quiz />}
      </section>
      <AttemptsPanel attempts={attempts} objectives={objectives} />
    </div>
  )
}

function AttackOutcome({ outcome, quiz }: { outcome: BossAttemptResult; quiz: boolean }) {
  if (outcome.defeated && outcome.damage > 0) return null // the victory screen takes over
  if (outcome.damage > 0) {
    return (
      <div className="rounded-xl bg-life/10 p-4 ring-1 ring-life/40 animate-pop">
        <p className="font-semibold text-life">Golpe certeiro! -{outcome.damage} HP</p>
        <ul className="mt-1 text-sm text-mist">{outcome.hits.map((h) => <li key={h.id}>✓ {h.label}</li>)}</ul>
        <p className="mt-1 text-xs text-fog">HP restante: {outcome.hp}/{outcome.max_hp}. Continue: os objetivos que faltam podem vir em outra consulta.</p>
      </div>
    )
  }
  return (
    <div className="rounded-xl bg-ember/10 p-4 ring-1 ring-ember/40 animate-rise">
      <p className="font-semibold text-ember">O boss ainda não foi derrotado.</p>
      <p className="mt-1 text-sm text-mist">
        {quiz
          ? 'Nenhuma resposta nova acertou. Releia o caso e os dados com calma: cada detalhe do enunciado importa.'
          : 'Nenhum novo objetivo foi atingido nesta tentativa. Confira as colunas-chave pedidas no problema (como store_id ou customer_id), se há uma linha por entidade e se os valores fazem sentido para o negócio.'}
      </p>
    </div>
  )
}

function NoHintsPanel() {
  return (
    <section className="panel panel-blood p-5">
      <p className="eyebrow mb-2 flex items-center gap-1.5 text-blood"><Lightbulb size={12} /> Modo Pesadelo</p>
      <p className="text-sm text-mist">Aqui não existem dicas. Use tudo o que você aprendeu na trilha: leia o problema com calma, valide as colunas e confira os números antes de atacar.</p>
    </section>
  )
}

function HintsPanel({ bossId }: { bossId: string }) {
  const { player, act } = useGame()
  const [hints, setHints] = useState<BossHint[]>()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const tokens = inventoryCount(player, 'hint-token')

  const load = useCallback(() => {
    engine.getBossHints(bossId).then(setHints).catch((e) => setError(String(e.message ?? e)))
  }, [bossId])
  useEffect(load, [load])

  async function buy(slot: BossHint, useToken: boolean) {
    setBusy(slot.slot_id)
    setError(null)
    try {
      await act(() => engine.buyHint(slot.slot_id, useToken))
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(null)
    }
  }

  const nextLevel = (hints ?? []).find((h) => !h.unlocked)?.level

  return (
    <section className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="eyebrow flex items-center gap-1.5"><Lightbulb size={12} /> Dicas</p>
        <span className="text-[11px] text-mist">Hint Tokens: <span className="font-semibold text-gold">{tokens}</span></span>
      </div>
      <p className="mb-3 text-xs text-fog">Tente antes de pedir ajuda. Cada dica revela um pouco mais.</p>
      {!hints && !error && <Spinner />}
      <ul className="space-y-2">
        {hints?.map((h) => (
          <li key={h.slot_id} className={cx('rounded-xl p-3 ring-1', h.unlocked ? 'bg-gold/5 ring-gold/30' : 'bg-void/40 ring-white/5')}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">Dica {h.level} · {h.title}</p>
              {!h.unlocked && <span className="flex items-center gap-1 text-xs font-semibold text-gold"><Coins size={12} />{h.cost}</span>}
            </div>
            {h.unlocked ? (
              <p className="mt-1.5 whitespace-pre-wrap text-sm text-mist [&:has(+*)]:mb-0">{h.body}</p>
            ) : h.level === nextLevel ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <button className="btn btn-gold btn-sm" disabled={busy !== null || player.profile.coins < h.cost} onClick={() => void buy(h, false)}>
                  {busy === h.slot_id ? <Spinner /> : <Coins size={13} />} Revelar por {h.cost}
                </button>
                {tokens > 0 && (
                  <button className="btn btn-ghost btn-sm" disabled={busy !== null} onClick={() => void buy(h, true)}>
                    <Lightbulb size={13} /> Usar Hint Token
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-1 flex items-center gap-1 text-xs text-fog"><Lock size={11} /> Libere a dica anterior primeiro</p>
            )}
          </li>
        ))}
      </ul>
      {error && <p className="mt-2 text-sm text-blood">{error}</p>}
    </section>
  )
}

function AttemptsPanel({
  attempts, objectives, onLoad,
}: { attempts: AttemptRow[]; objectives: { id: string; label: string }[]; onLoad?: (q: string) => void }) {
  return (
    <section className="panel p-4">
      <p className="eyebrow mb-3 flex items-center gap-1.5"><History size={12} /> Tentativas ({attempts.length})</p>
      {!attempts.length && <p className="text-sm text-fog">Nenhuma tentativa ainda. O primeiro golpe é o mais difícil.</p>}
      <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {attempts.map((a) => (
          <li key={a.id} className="rounded-lg bg-void/40 p-2.5 ring-1 ring-white/5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-fog">{fmtDateTime(a.created_at)}</span>
              <span className={cx('font-mono font-bold', a.damage ? 'text-life' : 'text-fog')}>{a.damage ? `-${a.damage} HP` : 'sem dano'}</span>
            </div>
            {a.objectives_hit.length > 0 && (
              <p className="mt-1 text-[11px] text-life">{a.objectives_hit.map((id) => objectives.find((o) => o.id === id)?.label).join(' · ')}</p>
            )}
            {onLoad
              ? <button className="mt-1 text-[11px] text-arcane-light hover:underline" onClick={() => onLoad(a.query)}>Carregar consulta</button>
              : a.query && <p className="mt-1 whitespace-pre-line text-[11px] text-fog">{a.query}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
