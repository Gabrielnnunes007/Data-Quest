import { useMemo, useState, type FormEvent } from 'react'
import { BookOpen, Zap } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Misc'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import { cx } from '@/utils/format'

const QUICK_MINUTES = [15, 30, 45, 60, 90]

/** Registers a study session (full or Daily Minimum). XP is computed server-side. */
export function StudyLogModal({
  onClose, initialMinimum, initialSubject,
}: { onClose: () => void; initialMinimum: boolean; initialSubject?: string }) {
  const { content, act } = useGame()
  const [minimum, setMinimum] = useState(initialMinimum)
  const [subjectId, setSubjectId] = useState(initialSubject ?? content.subjects[0]?.id ?? 'sql')
  const [topic, setTopic] = useState('')
  const [minutes, setMinutes] = useState(initialMinimum ? 15 : 30)
  const [exercises, setExercises] = useState(0)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cfg = content.config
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
      await act(() => engine.logStudySession({ subjectId, topic, minutes, exercises, notes, minimum }))
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Registrar estudo">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-void/60 p-1 ring-1 ring-white/5">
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

        <div className="grid gap-3 sm:grid-cols-2">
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
          <p className="text-sm text-mist">
            Recompensa: <span className="font-semibold text-arcane-light">+{preview.xp} XP</span>
            {preview.coins > 0 && <span className="font-semibold text-gold"> · +{preview.coins} coins</span>}
          </p>
          <button className="btn btn-primary" disabled={busy || (minutes === 0 && exercises === 0)}>
            {busy && <Spinner />} Registrar
          </button>
        </div>
      </form>
    </Modal>
  )
}
