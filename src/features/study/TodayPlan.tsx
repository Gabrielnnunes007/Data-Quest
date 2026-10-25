import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Check, ChevronRight, Pencil, RotateCcw } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { localDate } from '@/services/player'
import { studyPlan } from '@/services/studyPlan'
import { nextMission, nextMissionIn } from '@/lib/game'
import {
  BLOCKS, DEFAULT_PLAN, MAX_BLOCK_MINUTES, PLACE_LABEL, isWeekend, minutesByBlock, planTotal,
  type BlockKey, type Place, type Plan,
} from '@/lib/studyPlan'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Modal } from '@/components/ui/Modal'
import { ErrorNote, Spinner } from '@/components/ui/Misc'
import { cx, fmtMinutes } from '@/utils/format'

/**
 * Plano de hoje: the minutes the player wants for each kind of study today,
 * filled by what the app measures on each screen. Weekdays and weekends have
 * their own plan; both can be edited.
 */
export function TodayPlan() {
  const { content, player } = useGame()
  const today = localDate(player.profile.timezone)
  const weekend = isWeekend(today)
  const [editing, setEditing] = useState(false)
  // Measured minutes move as the player studies; refetch when today's total changes.
  const data = useAsync(async () => {
    const [plan, rows] = await Promise.all([studyPlan.get(), studyPlan.minutesOn(today).catch(() => [])])
    return { plan, measured: minutesByBlock(rows) }
  }, [today, player.today?.internal_minutes, player.profile.xp_total])

  const targets = useMemo<Record<BlockKey, string>>(() => {
    const sql = nextMissionIn(content, player, 'sql-kingdom') ?? nextMission(content, player)
    const english = nextMissionIn(content, player, 'english-world')
    return {
      review: '/grimorio',
      daily: '/desafio-diario',
      mock: '/simulado',
      english: english ? `/missao/${english.id}` : '/campanha/english-world',
      campaign: sql ? `/missao/${sql.id}` : '/campanha',
    }
  }, [content, player])

  if (data.loading && !data.data) {
    return <section className="panel grid place-items-center p-8"><Spinner /></section>
  }
  if (!data.data) return null
  const { plan, measured } = data.data
  const todayPlan = weekend ? plan.weekend : plan.weekday
  const blocks = BLOCKS.filter((b) => (todayPlan[b.key] ?? 0) > 0)
  const goal = planTotal(todayPlan)
  // Each block counts up to its own goal, so extra time on one block does not hide a missing one.
  const done = blocks.reduce((s, b) => s + Math.min(measured.byBlock[b.key], todayPlan[b.key] ?? 0), 0)
  const pct = goal ? Math.round((100 * done) / goal) : 0
  const places = (['pausas', 'casa'] as Place[]).map((place) => ({ place, items: blocks.filter((b) => b.place === place) })).filter((g) => g.items.length)

  return (
    <section className="panel space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-1.5"><CalendarClock size={12} /> Plano de hoje · {weekend ? 'fim de semana' : 'dia útil'}</p>
          <p className="title-display text-lg font-bold">
            {fmtMinutes(done)} <span className="text-sm font-semibold text-mist">de {fmtMinutes(goal)}</span>
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}><Pencil size={13} /> Editar plano</button>
      </div>
      <ProgressBar value={pct} tone={pct >= 100 ? 'life' : 'arcane'} height={10} />

      {blocks.length === 0 && <p className="text-sm text-mist">Nenhum bloco planejado para hoje. Use "Editar plano" para montar o seu dia.</p>}
      {places.map(({ place, items }) => (
        <div key={place} className="space-y-2">
          <p className="label">{PLACE_LABEL[place]}</p>
          <ul className="space-y-2">
            {items.map((b) => {
              const target = todayPlan[b.key] ?? 0
              const got = measured.byBlock[b.key]
              const complete = got >= target
              return (
                <li key={b.key}>
                  <Link to={targets[b.key]}
                    className={cx('flex items-center gap-3 rounded-xl p-3 ring-1 transition hover:bg-white/[0.04]',
                      complete ? 'bg-life/10 ring-life/30' : 'bg-void/40 ring-white/5')}>
                    <span className={cx('grid size-7 shrink-0 place-items-center rounded-lg', complete ? 'bg-life text-void' : 'bg-white/5 text-fog')}>
                      {complete ? <Check size={15} strokeWidth={3} /> : <ChevronRight size={15} />}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className={cx('truncate text-sm font-semibold', complete && 'text-life')}>{b.label}</p>
                        <p className="shrink-0 text-xs tabular-nums text-mist">{Math.min(got, 999)} / {target} min</p>
                      </div>
                      <ProgressBar value={target ? (100 * got) / target : 0} tone={complete ? 'life' : 'arcane'} height={6} glow={false} />
                      <p className="truncate text-[11px] text-fog">{b.hint}</p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      <p className="text-[11px] text-fog">
        Os blocos enchem sozinhos com o tempo medido em cada tela (aberta e em uso). Estudo de fora, como cursos, não entra aqui: registre em "Registrar estudo externo".
      </p>

      {editing && <PlanEditor initial={plan} custom={plan.custom} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); void data.reload() }} />}
    </section>
  )
}

function PlanEditor({ initial, custom, onClose, onSaved }: {
  initial: { weekday: Plan; weekend: Plan }; custom: boolean; onClose: () => void; onSaved: () => void
}) {
  const [form, setForm] = useState({ weekday: { ...initial.weekday }, weekend: { ...initial.weekend } })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(kind: 'weekday' | 'weekend', key: BlockKey, raw: string) {
    const n = raw === '' ? 0 : Math.min(MAX_BLOCK_MINUTES, Math.max(0, Math.round(Number(raw) || 0)))
    setForm((f) => ({ ...f, [kind]: { ...f[kind], [key]: n } }))
  }

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      onSaved()
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(/study_plans/.test(msg) ? 'Falta a migration 20261025001700_study_plan.sql no Supabase para salvar o plano.' : msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Editar plano do dia">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void run(() => studyPlan.save(form)) }}>
        <p className="text-sm text-mist">Minutos por bloco. Deixe 0 para não aparecer no dia.</p>
        <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
          <div className="grid grid-cols-[1fr_5.5rem_5.5rem] gap-2 bg-void/60 px-3 py-2 text-xs font-semibold text-fog">
            <span>Bloco</span><span className="text-center">Dia útil</span><span className="text-center">Fim de semana</span>
          </div>
          {BLOCKS.map((b) => (
            <div key={b.key} className="grid grid-cols-[1fr_5.5rem_5.5rem] items-center gap-2 border-t border-white/5 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{b.label}</p>
                <p className="truncate text-[11px] text-fog">{PLACE_LABEL[b.place]}</p>
              </div>
              {(['weekday', 'weekend'] as const).map((kind) => (
                <input key={kind} type="number" inputMode="numeric" min={0} max={MAX_BLOCK_MINUTES} step={5}
                  aria-label={`${b.label}, ${kind === 'weekday' ? 'dia útil' : 'fim de semana'}, minutos`}
                  className="input py-1 text-center tabular-nums" value={form[kind][b.key] ?? 0}
                  onChange={(e) => set(kind, b.key, e.target.value)} />
              ))}
            </div>
          ))}
          <div className="grid grid-cols-[1fr_5.5rem_5.5rem] gap-2 border-t border-white/10 bg-void/40 px-3 py-2 text-sm font-semibold">
            <span>Total</span>
            <span className="text-center tabular-nums">{fmtMinutes(planTotal(form.weekday))}</span>
            <span className="text-center tabular-nums">{fmtMinutes(planTotal(form.weekend))}</span>
          </div>
        </div>
        {error && <ErrorNote message={error} />}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy || !custom} onClick={() => void run(() => studyPlan.reset())}
            title={custom ? 'Volta ao plano sugerido' : 'Você já está no plano sugerido'}>
            <RotateCcw size={13} /> Plano sugerido
          </button>
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Salvar</button>
          </div>
        </div>
        <p className="text-[11px] text-fog">Plano sugerido: dia útil {fmtMinutes(planTotal(DEFAULT_PLAN.weekday))}, fim de semana {fmtMinutes(planTotal(DEFAULT_PLAN.weekend))}.</p>
      </form>
    </Modal>
  )
}
