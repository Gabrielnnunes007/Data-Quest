import { useMemo, useState } from 'react'
import { Pencil } from 'lucide-react'
import { StackedBarChart } from '@/components/charts/StackedBarChart'
import { SectionTitle, Spinner } from '@/components/ui/Misc'
import { useGame } from '@/features/game/GameProvider'
import { useStudyLog } from '@/features/study/StudyLogProvider'
import { useAsync } from '@/hooks/useAsync'
import { addDays, addMonths, fmtDay, monthStart, weekStart } from '@/lib/dates'
import { engine } from '@/services/engine'
import { history } from '@/services/history'
import { localDate } from '@/services/player'
import type { StudySession, StudyTimeRow } from '@/types/database'
import { cx, fmtMinutes } from '@/utils/format'

type Period = 'dia' | 'semana' | 'mes'

const PERIODS: { id: Period; label: string; buckets: number }[] = [
  { id: 'dia', label: 'Dia', buckets: 14 },
  { id: 'semana', label: 'Semana', buckets: 12 },
  { id: 'mes', label: 'Mês', buckets: 6 },
]

const SERIES = [
  { name: 'Medido no Data Quest', color: '#8b98ff' },
  { name: 'Estudo externo registrado', color: '#38bdf8' },
]

interface Bucket { label: string; axis: string; from: string; to: string }

function buckets(period: Period, today: string): Bucket[] {
  const n = PERIODS.find((p) => p.id === period)!.buckets
  return Array.from({ length: n }, (_, i) => {
    const k = n - 1 - i
    if (period === 'dia') {
      const d = addDays(today, -k)
      return { label: fmtDay(d), axis: String(Number(d.slice(8))), from: d, to: d }
    }
    if (period === 'semana') {
      const from = addDays(weekStart(today), -7 * k)
      return { label: `semana de ${fmtDay(from)}`, axis: fmtDay(from), from, to: addDays(from, 6) }
    }
    const from = addMonths(monthStart(today), -k)
    const month = fmtDay(from, { month: 'short' }).replace('.', '')
    return { label: month, axis: month, from, to: addDays(addMonths(from, 1), -1) }
  })
}

/**
 * Study time: minutes measured in the app plus minutes logged by hand, by day,
 * week or month and by area. Tapping a bar lists the records that form it, so
 * every total can be checked (and recent logs corrected).
 */
export function StudyTimePanel() {
  const { content, player } = useGame()
  const study = useStudyLog()
  const today = localDate(player.profile.timezone)
  const [period, setPeriod] = useState<Period>('dia')
  const [subject, setSubject] = useState<string>('')
  const [selected, setSelected] = useState<number | null>(null)

  const range = useMemo(() => buckets(period, today), [period, today])
  const from = range[0].from
  const to = range[range.length - 1].to
  const { data, loading } = useAsync(async () => {
    const [time, sessions] = await Promise.all([
      engine.getStudyTime(from, to).catch(() => null),
      history.listSessions(from),
    ])
    return { time, sessions: sessions.filter((s) => !s.deleted_at && s.session_date <= to) }
  }, [from, to, player.profile.xp_total, player.today?.minutes_done])

  // Before migration 0009 there is no measured time: the logged sessions are the whole story.
  const rows: StudyTimeRow[] = data?.time ?? (data?.sessions ?? []).map((s) => ({
    day: s.session_date, subject_id: s.subject_id, internal: 0, external: s.minutes,
  }))
  const filtered = rows.filter((r) => !subject || r.subject_id === subject)
  const chart = range.map((b) => {
    const inside = filtered.filter((r) => r.day >= b.from && r.day <= b.to)
    const internal = inside.reduce((s, r) => s + r.internal, 0)
    const external = inside.reduce((s, r) => s + r.external, 0)
    return { label: b.label, axisLabel: b.axis, values: [internal, external], tooltip: `${b.label}: ${fmtMinutes(internal + external)} (app ${fmtMinutes(internal)} · externo ${fmtMinutes(external)})` }
  })
  const totalInternal = chart.reduce((s, d) => s + d.values[0], 0)
  const totalExternal = chart.reduce((s, d) => s + d.values[1], 0)
  const bucket = selected !== null ? range[selected] : null
  const detail = bucket ? filtered.filter((r) => r.day >= bucket.from && r.day <= bucket.to) : []
  const sessions: StudySession[] = bucket
    ? (data?.sessions ?? []).filter((s) => s.session_date >= bucket.from && s.session_date <= bucket.to && (!subject || s.subject_id === subject))
    : []
  const editableUntil = Date.now() - (content.config.study_edit_hours ?? 24) * 3600_000

  return (
    <section className="panel p-5">
      <SectionTitle eyebrow="Tempo estudado" title="No app e fora dele" />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl bg-void/60 p-1 ring-1 ring-white/5">
          {PERIODS.map((p) => (
            <button key={p.id} onClick={() => { setPeriod(p.id); setSelected(null) }}
              className={cx('rounded-lg px-3 py-1 text-xs font-semibold', period === p.id ? 'bg-arcane/25 text-ink ring-1 ring-arcane/50' : 'text-mist')}>{p.label}</button>
          ))}
        </div>
        <select className="input w-auto py-1 text-xs" value={subject} onChange={(e) => { setSubject(e.target.value); setSelected(null) }} aria-label="Área">
          <option value="">Todas as áreas</option>
          {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="mb-3 grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-xl bg-void/40 p-2 ring-1 ring-white/5"><p className="font-semibold tabular-nums">{fmtMinutes(totalInternal)}</p><p className="text-[11px] text-fog">no Data Quest</p></div>
        <div className="rounded-xl bg-void/40 p-2 ring-1 ring-white/5"><p className="font-semibold tabular-nums">{fmtMinutes(totalExternal)}</p><p className="text-[11px] text-fog">externo</p></div>
        <div className="rounded-xl bg-void/40 p-2 ring-1 ring-white/5"><p className="font-semibold tabular-nums">{fmtMinutes(totalInternal + totalExternal)}</p><p className="text-[11px] text-fog">total</p></div>
      </div>
      {loading && !data ? <div className="grid place-items-center py-10"><Spinner /></div> : (
        <StackedBarChart data={chart} series={SERIES} formatValue={(n) => (n >= 60 ? `${Math.round(n / 6) / 10}h` : `${n}m`)}
          selected={selected} onSelect={(i) => setSelected(selected === i ? null : i)} />
      )}
      {bucket && (
        <div className="mt-4 space-y-2 border-t border-white/5 pt-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-fog">{bucket.from === bucket.to ? fmtDay(bucket.from) : `${fmtDay(bucket.from)} a ${fmtDay(bucket.to)}`}</p>
          {content.subjects.map((s) => {
            const rowsOf = detail.filter((r) => r.subject_id === s.id)
            const i = rowsOf.reduce((a, r) => a + r.internal, 0)
            const e = rowsOf.reduce((a, r) => a + r.external, 0)
            return i + e > 0 ? <p key={s.id} className="flex justify-between"><span>{s.name}</span><span className="text-mist">app {fmtMinutes(i)} · externo {fmtMinutes(e)}</span></p> : null
          })}
          {detail.some((r) => !r.subject_id && r.internal > 0) && (
            <p className="flex justify-between"><span>Revisão e simulados</span><span className="text-mist">app {fmtMinutes(detail.filter((r) => !r.subject_id).reduce((a, r) => a + r.internal, 0))}</span></p>
          )}
          {sessions.length > 0 && <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-fog">Registros externos</p>}
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center gap-2 rounded-lg bg-void/40 p-2 ring-1 ring-white/5">
              <span className="flex-1">{fmtDay(s.session_date)} · {content.subjects.find((x) => x.id === s.subject_id)?.name}{s.topic ? ` · ${s.topic}` : ''}</span>
              <span className="text-mist">{fmtMinutes(s.minutes)}</span>
              {new Date(s.created_at).getTime() > editableUntil && (
                <button className="btn btn-ghost btn-sm" onClick={() => study.open({ editing: s })} aria-label="Corrigir registro"><Pencil size={13} /></button>
              )}
            </div>
          ))}
        </div>
      )}
      <p className="mt-3 text-[11px] text-fog">O tempo no app é medido por minuto enquanto uma tela de estudo está aberta e em uso (sem interação por 2 minutos, para de contar). O externo é o que você registra. Toque numa barra para ver os registros.</p>
    </section>
  )
}
