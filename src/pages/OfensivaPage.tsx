import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Flame, Shield, Sparkles, X } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { supabase, unwrap } from '@/lib/supabase'
import { addDays, addMonths, daysInMonth, fmtDay, monthStart, weekdayMon0 } from '@/lib/dates'
import { engine } from '@/services/engine'
import { history } from '@/services/history'
import { localDate } from '@/services/player'
import { ErrorNote, SectionTitle, Spinner } from '@/components/ui/Misc'
import type { DailyGoal, StreakProtection, StudyTimeRow } from '@/types/database'
import { cx, fmtMinutes } from '@/utils/format'

const WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']

type DayState = 'valid' | 'grace' | 'shield' | 'partial' | 'empty' | 'future'

interface MonthData {
  goals: DailyGoal[]
  protections: StreakProtection[]
  time: StudyTimeRow[]
}

async function loadMonth(first: string): Promise<MonthData> {
  const last = addDays(first, daysInMonth(first) - 1)
  const [goals, protections, time] = await Promise.all([
    supabase.from('daily_goals').select('*').gte('goal_date', first).lte('goal_date', last),
    // Before migration 0009 these do not exist: the calendar still shows the studied days.
    supabase.from('streak_protections').select('protected_date, kind').gte('protected_date', first).lte('protected_date', last)
      .then((r) => (r.error ? { data: [], error: null } : r)),
    engine.getStudyTime(first, last).catch(() => [] as StudyTimeRow[]),
  ])
  return { goals: unwrap(goals), protections: unwrap(protections) ?? [], time }
}

/**
 * Ofensiva: a monthly calendar of valid, protected and empty days, the current
 * and best streak, and what happened on each day. Icons and labels carry the
 * meaning, not only the color.
 */
export default function OfensivaPage() {
  const { player } = useGame()
  const today = localDate(player.profile.timezone)
  const [month, setMonth] = useState(monthStart(today))
  const [selected, setSelected] = useState<string>(today)
  const { data, error, loading, reload } = useAsync(() => loadMonth(month), [month, player.streak.current_streak])
  const { streak } = player

  const states = useMemo(() => {
    const map = new Map<string, DayState>()
    for (const g of data?.goals ?? []) map.set(g.goal_date, g.minimum_met ? 'valid' : 'partial')
    for (const p of data?.protections ?? []) if (map.get(p.protected_date) !== 'valid') map.set(p.protected_date, p.kind)
    return map
  }, [data])

  const first = month
  const total = daysInMonth(first)
  const offset = weekdayMon0(first)
  const cells = [...Array.from({ length: offset }, () => null), ...Array.from({ length: total }, (_, i) => addDays(first, i))]
  const validCount = [...states.values()].filter((s) => s === 'valid').length
  const protectedCount = [...states.values()].filter((s) => s === 'grace' || s === 'shield').length

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="text-center">
        <p className="eyebrow">Ofensiva</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Seu calendário de estudo</h1>
      </header>

      <section className="grid grid-cols-3 gap-3">
        <div className="panel p-4 text-center">
          <Flame className={cx('mx-auto', streak.current_streak > 0 ? 'text-ember' : 'text-fog')} size={22} />
          <p className="title-display mt-1 text-2xl font-extrabold tabular-nums">{streak.current_streak}</p>
          <p className="text-xs text-mist">{streak.current_streak === 1 ? 'dia seguido' : 'dias seguidos'}</p>
        </div>
        <div className="panel p-4 text-center">
          <Sparkles className="mx-auto text-gold" size={22} />
          <p className="title-display mt-1 text-2xl font-extrabold tabular-nums">{streak.best_streak}</p>
          <p className="text-xs text-mist">recorde</p>
        </div>
        <div className="panel p-4 text-center">
          <Shield className="mx-auto text-electric" size={22} />
          <p className="title-display mt-1 text-2xl font-extrabold tabular-nums">{streak.shields ?? '-'}</p>
          <p className="text-xs text-mist">{streak.grace_available === false ? 'escudos · graça usada' : 'escudos + 1 graça'}</p>
        </div>
      </section>

      {streak.at_risk && (
        <p className="panel p-4 text-sm ring-1 ring-ember/50">
          <span className="font-semibold text-ember">Sua ofensiva está em risco.</span> Você ficou dias sem estudar, mas o dia de graça e os escudos ainda cobrem a falta: cumpra o mínimo hoje para mantê-la.
        </p>
      )}
      {!streak.at_risk && streak.today_valid === false && streak.current_streak > 0 && (
        <p className="panel p-4 text-sm text-mist">Hoje ainda não conta. Cumpra o mínimo para chegar a {streak.current_streak + 1} dias.</p>
      )}

      <section className="panel p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <button className="btn btn-ghost btn-sm" onClick={() => setMonth(addMonths(month, -1))} aria-label="Mês anterior"><ChevronLeft size={16} /></button>
          <p className="font-semibold capitalize">{fmtDay(first, { month: 'long', year: 'numeric' })}</p>
          <button className="btn btn-ghost btn-sm" onClick={() => setMonth(addMonths(month, 1))} disabled={month >= monthStart(today)} aria-label="Próximo mês"><ChevronRight size={16} /></button>
        </div>
        {error && <ErrorNote message={error} onRetry={reload} />}
        {loading && !data ? <div className="grid place-items-center py-10"><Spinner /></div> : (
          <>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-fog">
              {WEEKDAYS.map((w, i) => <span key={i}>{w}</span>)}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((day, i) => {
                if (!day) return <span key={`pad-${i}`} />
                const state: DayState = day > today ? 'future' : states.get(day) ?? 'empty'
                return (
                  <button key={day} onClick={() => setSelected(day)} disabled={state === 'future'}
                    aria-label={`${fmtDay(day)}: ${STATE_LABEL[state]}`} aria-pressed={selected === day}
                    className={cx('relative flex aspect-square flex-col items-center justify-center rounded-lg text-xs ring-1 transition',
                      STATE_STYLE[state], selected === day && 'outline outline-2 outline-arcane', day === today && 'font-bold')}>
                    <span className="tabular-nums">{Number(day.slice(8))}</span>
                    <DayIcon state={state} />
                  </button>
                )
              })}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-mist">
              <li className="flex items-center gap-1"><DayIcon state="valid" /> estudou</li>
              <li className="flex items-center gap-1"><DayIcon state="grace" /> dia de graça</li>
              <li className="flex items-center gap-1"><DayIcon state="shield" /> escudo</li>
              <li className="flex items-center gap-1"><DayIcon state="partial" /> começou, sem o mínimo</li>
              <li className="flex items-center gap-1"><DayIcon state="empty" /> sem atividade</li>
            </ul>
            <p className="mt-2 text-xs text-fog">Neste mês: {validCount} {validCount === 1 ? 'dia estudado' : 'dias estudados'}{protectedCount ? `, ${protectedCount} protegido${protectedCount > 1 ? 's' : ''}` : ''}.</p>
          </>
        )}
      </section>

      {data && <DayDetail day={selected} data={data} state={selected > today ? 'future' : states.get(selected) ?? 'empty'} />}

      <section className="panel p-4 text-xs text-mist">
        <p className="font-semibold text-ink">Como um dia conta</p>
        <p className="mt-1">No seu fuso horário, um dia vale quando você faz pelo menos um destes: 15 minutos de estudo (medido no app + registrado), 1 exercício resolvido, 1 Modo Prova entregue, ou tentativas erradas com 5 minutos medidos. Um dia sem estudo pode ser coberto pelo dia de graça (1 a cada 7 dias) ou por um escudo do inventário, e isso aparece aqui. Se depois você registrar estudo nesse dia, o escudo volta para o inventário.</p>
      </section>
    </div>
  )
}

const STATE_LABEL: Record<DayState, string> = {
  valid: 'estudou', grace: 'protegido pelo dia de graça', shield: 'protegido por escudo',
  partial: 'começou, sem o mínimo', empty: 'sem atividade', future: 'ainda não chegou',
}

const STATE_STYLE: Record<DayState, string> = {
  valid: 'bg-ember/20 text-ink ring-ember/50',
  grace: 'bg-gold/10 text-ink ring-gold/40',
  shield: 'bg-electric/10 text-ink ring-electric/40',
  partial: 'bg-white/[0.03] text-mist ring-white/15 border border-dashed border-white/20',
  empty: 'bg-void/40 text-fog ring-white/5',
  future: 'bg-transparent text-fog/40 ring-transparent',
}

function DayIcon({ state }: { state: DayState }) {
  if (state === 'valid') return <Flame size={11} className="text-ember" aria-hidden />
  if (state === 'grace') return <Sparkles size={11} className="text-gold" aria-hidden />
  if (state === 'shield') return <Shield size={11} className="text-electric" aria-hidden />
  if (state === 'partial') return <span className="text-[9px] leading-none text-mist" aria-hidden>…</span>
  if (state === 'empty') return <X size={10} className="text-fog/60" aria-hidden />
  return null
}

function DayDetail({ day, data, state }: { day: string; data: MonthData; state: DayState }) {
  const { content } = useGame()
  const goal = data.goals.find((g) => g.goal_date === day)
  const time = data.time.filter((t) => t.day === day)
  const internal = time.reduce((s, t) => s + t.internal, 0)
  const external = time.reduce((s, t) => s + t.external, 0)
  const { data: activities, loading } = useAsync(() => history.listActivities({ from: day, to: day }, 50), [day])

  return (
    <section className="panel p-5">
      <SectionTitle eyebrow={fmtDay(day, { weekday: 'long', day: '2-digit', month: 'long' })} title={STATE_LABEL[state]} />
      <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        <Metric label="Medido no app" value={fmtMinutes(internal)} />
        <Metric label="Registrado" value={fmtMinutes(external)} />
        <Metric label="Exercícios" value={String(goal?.exercises_done ?? 0)} />
        <Metric label="Provas" value={String(goal?.exams_done ?? 0)} />
      </div>
      <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-fog">O que aconteceu</h3>
      {loading ? <Spinner /> : activities?.length ? (
        <ul className="mt-2 space-y-1.5">
          {activities.map((a) => (
            <li key={a.id} className="flex items-start gap-2 text-sm">
              {a.kind === 'exercise' || a.kind === 'mission' ? <Check size={14} className="mt-0.5 shrink-0 text-life" /> : <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-arcane-light" />}
              <span className="flex-1">{a.title}{a.subject_id && <span className="text-fog"> · {content.subjects.find((s) => s.id === a.subject_id)?.name}</span>}</span>
              <span className="shrink-0 text-xs text-fog">{new Date(a.occurred_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-fog">Nada registrado neste dia.</p>}
    </section>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-void/40 p-3 ring-1 ring-white/5">
      <p className="font-semibold tabular-nums">{value}</p>
      <p className="text-[11px] text-fog">{label}</p>
    </div>
  )
}
