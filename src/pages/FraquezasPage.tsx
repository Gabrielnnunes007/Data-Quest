import { Link } from 'react-router-dom'
import { BookOpen, Crosshair, Info, Timer } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { MASTERY_LABEL, MIN_SAMPLES, stageMastery, type StageMastery } from '@/lib/mastery'
import { playableCampaigns } from '@/lib/game'
import { engine } from '@/services/engine'
import { EmptyState, ErrorNote, FullScreenLoader } from '@/components/ui/Misc'
import type { StageStats } from '@/types/events'
import { cx } from '@/utils/format'

const LEVEL_STYLE: Record<StageMastery['level'], { tile: string; text: string }> = {
  strong: { tile: 'bg-life/10 ring-life/40', text: 'text-life' },
  medium: { tile: 'bg-gold/10 ring-gold/40', text: 'text-gold' },
  weak: { tile: 'bg-blood/15 ring-blood/50', text: 'text-[#ff8a96]' },
  none: { tile: 'bg-void/40 ring-white/10', text: 'text-fog' },
}

export default function FraquezasPage() {
  const { content } = useGame()
  const map = useAsync(() => engine.getWeaknessMap(), [])

  if (map.loading && !map.data) return <FullScreenLoader inline label="Desenhando o mapa..." />
  if (map.error) return <ErrorNote message={map.error} onRetry={map.reload} />
  const data = map.data!

  const rows = data.stages.map((s) => ({ stats: s, mastery: stageMastery(s), stage: content.stages.find((st) => st.id === s.stage_id) }))
    .filter((r) => r.stage)
  const byStage = new Map(rows.map((r) => [r.stats.stage_id, r]))
  // Weakest first, but only where there is enough evidence to say so.
  const weakest = rows.filter((r) => r.mastery.score !== null && r.mastery.samples >= MIN_SAMPLES && r.mastery.score < 80)
    .sort((a, b) => a.mastery.score! - b.mastery.score!).slice(0, 3)
  const stageName = (id: string) => content.stages.find((s) => s.id === id)?.name ?? id

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <p className="eyebrow">Mapa de Fraquezas</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Onde você está forte e onde precisa treinar</h1>
        <p className="mt-1 max-w-2xl text-sm text-mist">
          Cada fase recebe uma nota de domínio de 0 a 100, calculada com tudo o que você já fez nela: missões, revisões do Grimório, provas, simulados e ataques ao boss.
        </p>
      </header>

      {rows.every((r) => r.mastery.score === null) ? (
        <EmptyState icon={<Crosshair size={24} />} title="Ainda não há dados suficientes"
          text="Resolva algumas missões e o mapa começa a se desenhar sozinho."
          action={<Link to="/campanha" className="btn btn-primary">Ir para a campanha</Link>} />
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            {weakest.length === 0 ? (
              <div className="panel p-5 text-sm text-mist md:col-span-3">
                Nenhum ponto fraco claro por enquanto. Continue revisando no Grimório e faça um simulado para testar de verdade.
              </div>
            ) : weakest.map(({ stats, mastery, stage }) => (
              <article key={stats.stage_id} className="panel panel-blood space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="eyebrow text-blood">Ponto a reforçar</p>
                    <p className="title-display text-lg font-bold">{stage!.name}</p>
                  </div>
                  <span className="title-display text-3xl font-extrabold tabular-nums text-[#ff8a96]">{mastery.score}</span>
                </div>
                <SignalList mastery={mastery} />
                <div className="flex flex-wrap gap-2">
                  {stats.reviews_due > 0 && <Link to="/grimorio" className="btn btn-gold btn-sm"><BookOpen size={14} /> {stats.reviews_due} no Grimório</Link>}
                  <Link to={`/fase/${stats.stage_id}`} className="btn btn-ghost btn-sm">Ir para a fase</Link>
                </div>
              </article>
            ))}
          </section>

          {data.weak_skills.length > 0 && (
            <section className="panel p-5">
              <p className="eyebrow mb-1">Habilidades que mais derrubaram você nas provas</p>
              <p className="mb-3 text-xs text-fog">Quantas vezes cada habilidade apareceu nas questões que você errou no Modo Prova.</p>
              <ul className="flex flex-wrap gap-2">
                {data.weak_skills.map((w) => (
                  <li key={`${w.stage_id}-${w.skill}`}>
                    <Link to={`/fase/${w.stage_id}`} className="chip gap-2 hover:text-ink" title={stageName(w.stage_id)}>
                      {w.skill} <span className="text-fog">· {stageName(w.stage_id)}</span>
                      <span className="rounded bg-blood/20 px-1.5 font-bold tabular-nums text-[#ff8a96]">{w.misses}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {playableCampaigns(content).map((c) => {
            const stages = content.stages.filter((s) => s.campaign_id === c.id && s.is_published).sort((a, b) => a.position - b.position)
            return (
              <section key={c.id} className="panel p-5">
                <p className="eyebrow mb-3">{c.name}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {stages.map((s) => <StageTile key={s.id} name={s.name} stageId={s.id} row={byStage.get(s.id)} />)}
                </div>
              </section>
            )
          })}

          <section className="panel flex gap-3 p-5 text-xs text-mist">
            <Info size={16} className="mt-0.5 shrink-0 text-arcane-light" />
            <p>
              Como a nota é calculada: a média ponderada das taxas de acerto que existem para a fase. Revisões e simulados pesam mais, porque mostram o que ficou na memória
              sem a ajuda do contexto da missão. Nos simulados, questão sem resposta conta como erro. Fases com menos de {MIN_SAMPLES} respostas aparecem com a nota marcada como provisória.
              <span className="ml-1 inline-flex items-center gap-1 text-ink"><Timer size={12} /> Quer uma nota mais confiável? Faça um <Link to="/simulado" className="text-arcane-light hover:underline">simulado</Link>.</span>
            </p>
          </section>
        </>
      )}
    </div>
  )
}

function StageTile({ name, stageId, row }: { name: string; stageId: string; row?: { stats: StageStats; mastery: StageMastery } }) {
  const mastery = row?.mastery
  const level = mastery?.level ?? 'none'
  const style = LEVEL_STYLE[level]
  const tentative = mastery && mastery.score !== null && mastery.samples < MIN_SAMPLES
  const content = (
    <>
      <p className="truncate text-xs font-semibold">{name}</p>
      <p className={cx('title-display text-2xl font-extrabold tabular-nums', style.text)}>
        {mastery?.score ?? '–'}{tentative && <span className="text-sm">*</span>}
      </p>
      <p className={cx('text-[11px]', style.text)}>{row ? MASTERY_LABEL[level] : 'Bloqueada'}{tentative ? ' · provisória' : ''}</p>
    </>
  )
  if (!row) return <div className={cx('rounded-xl p-3 ring-1 opacity-50', style.tile)}>{content}</div>
  return (
    <Link to={`/fase/${stageId}`} className={cx('rounded-xl p-3 ring-1 transition hover:brightness-125', style.tile)}
      title={mastery?.signals.map((s) => `${s.label}: ${s.pct}% (${s.samples})`).join('\n') || 'Sem dados ainda'}>
      {content}
    </Link>
  )
}

function SignalList({ mastery }: { mastery: StageMastery }) {
  return (
    <ul className="space-y-1 text-xs text-mist">
      {mastery.signals.map((s) => (
        <li key={s.key} className="flex justify-between gap-2">
          <span>{s.label}</span>
          <span className="tabular-nums text-ink">{s.pct}% <span className="text-fog">({s.samples})</span></span>
        </li>
      ))}
    </ul>
  )
}
