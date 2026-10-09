import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Hourglass, Play, Timer } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { playableCampaigns } from '@/lib/game'
import { engine } from '@/services/engine'
import { ErrorNote, Spinner } from '@/components/ui/Misc'
import { cx, fmtDateTime } from '@/utils/format'

const SIZES = [5, 10, 15, 20]
const DURATIONS = [15, 30, 45, 60]
const MIN_POOL = 5

export default function SimuladoPage() {
  const { content, player } = useGame()
  const navigate = useNavigate()
  const history = useAsync(() => engine.listMockTests(), [])

  // Questions come from exercises of missions already completed (deliverables excluded).
  const pools = useMemo(() => {
    const byCampaign: Record<string, number> = {}
    for (const e of content.exercises) {
      if (e.kind === 'deliverable' || !player.completedMissions.has(e.mission_id)) continue
      const mission = content.missions.find((m) => m.id === e.mission_id)
      const stage = mission && content.stages.find((s) => s.id === mission.stage_id)
      if (stage) byCampaign[stage.campaign_id] = (byCampaign[stage.campaign_id] ?? 0) + 1
    }
    return byCampaign
  }, [content, player.completedMissions])

  const campaigns = playableCampaigns(content)
  const [campaignId, setCampaignId] = useState(() => campaigns.find((c) => (pools[c.id] ?? 0) >= MIN_POOL)?.id ?? campaigns[0]?.id ?? '')
  const [size, setSize] = useState(10)
  const [minutes, setMinutes] = useState(30)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const open = history.data?.find((t) => !t.finished_at && new Date(t.deadline).getTime() > Date.now())
  const pool = pools[campaignId] ?? 0
  const campaignName = (id: string) => content.campaigns.find((c) => c.id === id)?.name ?? id

  async function start() {
    setBusy(true)
    setError(null)
    try {
      const test = await engine.startMockTest(campaignId, size, minutes)
      navigate(`/simulado/${test.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <p className="eyebrow">Simulado de Teste Técnico</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Treine como no processo seletivo</h1>
        <p className="mt-1 max-w-2xl text-sm text-mist">
          Questões sorteadas do que você já estudou, com tempo correndo e sem saber se acertou até entregar.
          No fim, você vê a nota, o que errou e o que revisar. Passa quem acerta {content.config.mock_pass_pct ?? 70}% ou mais.
        </p>
      </header>

      {open && (
        <section className="panel panel-gold flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow text-gold">Simulado em andamento</p>
            <p className="text-sm text-mist">{campaignName(open.campaign_id)} · {open.total} questões · termina às {new Date(open.deadline).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <Link to={`/simulado/${open.id}`} className="btn btn-gold"><Play size={15} /> Continuar</Link>
        </section>
      )}

      <section className="panel space-y-5 p-5">
        <div>
          <p className="label">Território</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => {
              const n = pools[c.id] ?? 0
              const ok = n >= MIN_POOL
              return (
                <button key={c.id} type="button" disabled={!ok} onClick={() => setCampaignId(c.id)}
                  className={cx('rounded-xl px-4 py-3 text-left ring-1 transition',
                    campaignId === c.id ? 'bg-arcane/15 ring-arcane/60' : 'bg-void/40 ring-white/10 hover:bg-white/5',
                    !ok && 'cursor-not-allowed opacity-50')}>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs text-mist">{ok ? `${n} exercícios estudados` : `Conclua mais missões (${n}/${MIN_POOL})`}</p>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Choice label="Questões" options={SIZES} value={size} onChange={setSize} format={(n) => `${n}`} disabled={(n) => n > Math.max(pool, MIN_POOL)} />
          <Choice label="Tempo" options={DURATIONS} value={minutes} onChange={setMinutes} format={(n) => `${n} min`} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-xs text-fog">
            Rende XP e moedas nos {content.config.mock_daily_rewarded ?? 3} primeiros simulados do dia. Depois disso, continua valendo como treino e para o Mapa de Fraquezas.
          </p>
          <button className="btn btn-primary" disabled={busy || pool < MIN_POOL || Boolean(open)} onClick={() => void start()}>
            {busy ? <Spinner /> : <Timer size={16} />} Começar simulado
          </button>
        </div>
        {error && <ErrorNote message={error} />}
      </section>

      <section className="panel p-5">
        <p className="eyebrow mb-3 flex items-center gap-1.5"><Hourglass size={12} /> Últimos simulados</p>
        {history.error && <ErrorNote message={history.error} onRetry={history.reload} />}
        {history.data && history.data.length === 0 && <p className="text-sm text-mist">Nenhum simulado ainda. O primeiro é sempre o mais revelador.</p>}
        <ul className="divide-y divide-white/5">
          {history.data?.map((t) => {
            const pct = t.score !== null ? Math.round((100 * t.score) / t.total) : null
            const passed = pct !== null && pct >= (content.config.mock_pass_pct ?? 70)
            return (
              <li key={t.id}>
                <Link to={`/simulado/${t.id}`} className="flex items-center gap-3 py-2.5 text-sm hover:text-ink">
                  <span className="w-28 shrink-0 text-xs text-fog">{fmtDateTime(t.started_at)}</span>
                  <span className="flex-1 truncate">{campaignName(t.campaign_id)}</span>
                  {pct === null ? <span className="chip">em aberto</span> : (
                    <span className={cx('chip tabular-nums', passed ? 'border-life/40 bg-life/10 text-life' : 'border-ember/40 bg-ember/10 text-ember')}>
                      {t.score}/{t.total} · {pct}%
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function Choice({ label, options, value, onChange, format, disabled }: {
  label: string; options: number[]; value: number; onChange: (n: number) => void; format: (n: number) => string; disabled?: (n: number) => boolean
}) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((n) => (
          <button key={n} type="button" disabled={disabled?.(n)} onClick={() => onChange(n)}
            className={cx('btn btn-sm', value === n ? 'btn-primary' : 'btn-ghost', disabled?.(n) && 'opacity-40')}>
            {format(n)}
          </button>
        ))}
      </div>
    </div>
  )
}
