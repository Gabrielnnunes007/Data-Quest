import { useMemo, useState, type FormEvent } from 'react'
import { BookOpen, Trash2, Zap } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Misc'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { addDays, fmtDay } from '@/lib/dates'
import { engine } from '@/services/engine'
import { localDate } from '@/services/player'
import type { StudySession } from '@/types/database'
import { cx, fmtMinutes } from '@/utils/format'

const QUICK_MINUTES = [15, 30, 45, 60, 90]

/**
 * Registers a study session done outside the app (full or Daily Minimum), for
 * today or up to `study_backdate_days` back, or corrects one logged in the last
 * 24 hours (`editing`). XP is computed server-side and paid once, when logged.
 */
export function StudyLogModal({
  onClose, initialMinimum, initialSubject, editing,
}: { onClose: () => void; initialMinimum: boolean; initialSubject?: string; editing?: StudySession }) {
  const { content, player, act } = useGame()
  const today = localDate(player.profile.timezone)
  const [minimum, setMinimum] = useState(editing ? editing.mode === 'minimum' : initialMinimum)
  const [subjectId, setSubjectId] = useState(editing?.subject_id ?? initialSubject ?? content.subjects[0]?.id ?? 'sql')
  const [topic, setTopic] = useState(editing?.topic ?? '')
  const [minutes, setMinutes] = useState(editing?.minutes ?? (initialMinimum ? 15 : 30))
  const [exercises, setExercises] = useState(editing?.exercises ?? 0)
  const [notes, setNotes] = useState(editing?.notes ?? '')
  const [date, setDate] = useState(editing?.session_date ?? today)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cfg = content.config
  const backdateDays = cfg.study_backdate_days ?? 0
  const dates = Array.from({ length: backdateDays + 1 }, (_, i) => addDays(today, -i))
  // Shown so the same time is not counted twice: minutes the app already measured that day.
  const { data: measured } = useAsync(
    () => engine.getStudyTime(date, date).then((rows) => rows.reduce((s, r) => s + r.internal, 0)).catch(() => 0), [date])
  const topics = content.topics.filter((t) => t.subject_id === subjectId)
  const preview = useMemo(() => {
    if (minimum) return { xp: cfg.xp_daily_minimum ?? 5, coins: 0 }
    return {
      xp: Math.floor((minutes * (cfg.xp_per_30_min ?? 20)) / 30) + exercises * (cfg.xp_logged_exercise ?? 5),
      coins: Math.floor(minutes / 10) * (cfg.coins_per_10_min ?? 1),
    }
  }, [minimum, minutes, exercises, cfg])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (editing) {
        await act(() => engine.updateStudySession(editing.id, { subjectId, topic, minutes, exercises, notes }))
      } else {
        await act(() => engine.logStudySession({ subjectId, topic, minutes, exercises, notes, minimum, date: date === today ? undefined : date }))
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!editing || !window.confirm('Apagar este registro? Os minutos saem do dia; o XP já recebido continua.')) return
    setBusy(true)
    setError(null)
    try {
      await act(() => engine.updateStudySession(editing.id, { subjectId, topic, minutes, exercises, notes, remove: true }))
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={editing ? 'Corrigir registro' : 'Registrar estudo externo'}>
      <form onSubmit={submit} className="space-y-4">
        {editing && <p className="rounded-xl bg-void/50 p-3 text-xs text-mist ring-1 ring-white/10">Correções valem por 24 horas depois do registro. O XP e as moedas continuam como foram pagos; o dia e a ofensiva seguem os novos valores.</p>}
        <div className={cx('grid grid-cols-2 gap-2 rounded-xl bg-void/60 p-1 ring-1 ring-white/5', editing && 'hidden')}>
          <button type="button" onClick={() => setMinimum(false)}
            className={cx('flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition', !minimum ? 'bg-arcane/25 text-ink ring-1 ring-arcane/50' : 'text-mist hover:text-ink')}>
            <BookOpen size={16} /> Sessão completa
          </button>
          <button type="button" onClick={() => { setMinimum(true); setMinutes((m) => Math.min(m, 20) || 15) }}
            className={cx('flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition', minimum ? 'bg-life/20 text-ink ring-1 ring-life/50' : 'text-mist hover:text-ink')}>
            <Zap size={16} /> Daily Minimum
          </button>
        </div>
        {minimum && (
          <p className="rounded-xl bg-life/10 p-3 text-sm text-mist ring-1 ring-life/30">
            Para os dias difíceis: {cfg.daily_minimum_minutes ?? 15} minutos ou {cfg.daily_minimum_exercises ?? 1} exercício já mantêm sua sequência viva. Rende menos XP, mas preserva a consistência.
          </p>
        )}

        {!editing && backdateDays > 0 && (
          <div>
            <label className="label" htmlFor="date">Quando você estudou?</label>
            <select id="date" className="input" value={date} onChange={(e) => setDate(e.target.value)}>
              {dates.map((d, i) => (
                <option key={d} value={d}>{i === 0 ? 'Hoje' : i === 1 ? 'Ontem' : fmtDay(d, { weekday: 'long', day: '2-digit', month: '2-digit' })}</option>
              ))}
            </select>
            {date !== today && <p className="mt-1 text-xs text-fog">O estudo conta para o dia escolhido (e para a ofensiva). O XP é pago hoje.</p>}
          </div>
        )}
        {!!measured && (
          <p className="rounded-xl bg-electric/10 p-3 text-xs text-mist ring-1 ring-electric/30">
            O app já mediu <span className="font-semibold text-ink">{fmtMinutes(measured)}</span> de estudo {date === today ? 'hoje' : 'nesse dia'}. Registre aqui só o tempo estudado fora do Data Quest, para não contar duas vezes.
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="subject">Área</label>
            <select id="subject" className="input" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTopic('') }}>
              {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="topic">Assunto</label>
            <input id="topic" className="input" list="topics" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ex.: Window Functions" maxLength={80} />
            <datalist id="topics">{topics.map((t) => <option key={t.id} value={t.name} />)}</datalist>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="minutes">Tempo (minutos)</label>
          <div className="flex flex-wrap gap-2">
            {QUICK_MINUTES.map((m) => (
              <button key={m} type="button" onClick={() => setMinutes(m)}
                className={cx('btn btn-sm', minutes === m ? 'btn-primary' : 'btn-ghost')}>{m}</button>
            ))}
            <input id="minutes" type="number" min={0} max={cfg.max_session_minutes ?? 600} className="input w-24" value={minutes}
              onChange={(e) => setMinutes(Math.max(0, Number(e.target.value)))} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="exercises">Exercícios resolvidos fora da plataforma</label>
          <input id="exercises" type="number" min={0} max={200} className="input w-28" value={exercises}
            onChange={(e) => setExercises(Math.max(0, Number(e.target.value)))} />
        </div>

        <div>
          <label className="label" htmlFor="notes">Observação</label>
          <textarea id="notes" className="input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500}
            placeholder="O que você aprendeu? O que ainda não ficou claro?" />
        </div>

        {error && <p className="text-sm text-blood">{error}</p>}

        <div className="flex items-center justify-between gap-3 pt-1">
          {editing ? (
            <button type="button" className="btn btn-ghost btn-sm text-blood" onClick={() => void remove()} disabled={busy}><Trash2 size={14} /> Apagar</button>
          ) : (
            <p className="text-sm text-mist">
              Recompensa: <span className="font-semibold text-arcane-light">+{preview.xp} XP</span>
              {preview.coins > 0 && <span className="font-semibold text-gold"> · +{preview.coins} coins</span>}
            </p>
          )}
          <button className="btn btn-primary" disabled={busy || (minutes === 0 && exercises === 0)}>
            {busy && <Spinner />} {editing ? 'Salvar correção' : 'Registrar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
