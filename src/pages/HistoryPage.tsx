import { useState } from 'react'
import { ScrollText } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { history, type HistoryFilters } from '@/services/history'
import { EmptyState, ErrorNote, Spinner } from '@/components/ui/Misc'
import { cx, fmtDate, fmtMinutes } from '@/utils/format'

const KINDS: Record<string, string> = {
  study: 'Estudo',
  exercise: 'Exercício',
  mission: 'Missão',
  review: 'Revisão',
  mock: 'Simulado',
  drill: 'Treino',
  daily: 'Desafio Diário',
  exam: 'Prova',
  boss: 'Batalha',
  boss_defeated: 'Boss derrotado',
  stage: 'Fase',
  achievement: 'Conquista',
  recovery: 'Recovery',
  reward: 'Recompensa',
  item: 'Item',
  project: 'Projeto',
}

export default function HistoryPage() {
  const { content, player } = useGame()
  const [filters, setFilters] = useState<HistoryFilters>({})
  const { data, error, loading, reload } = useAsync(() => history.listActivities(filters), [filters, player.profile.xp_total, player.profile.coins])
  const subjectName = (id: string | null) => content.subjects.find((s) => s.id === id)?.name ?? '—'
  const set = (patch: Partial<HistoryFilters>) => setFilters((f) => ({ ...f, ...patch }))

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Histórico</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Crônicas da jornada</h1>
      </header>

      <div className="panel grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
        <div>
          <label className="label" htmlFor="f-subject">Área</label>
          <select id="f-subject" className="input" value={filters.subjectId ?? ''} onChange={(e) => set({ subjectId: e.target.value || undefined })}>
            <option value="">Todas</option>
            {content.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-kind">Atividade</label>
          <select id="f-kind" className="input" value={filters.kind ?? ''} onChange={(e) => set({ kind: e.target.value || undefined })}>
            <option value="">Todas</option>
            {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-from">De</label>
          <input id="f-from" type="date" className="input" value={filters.from ?? ''} onChange={(e) => set({ from: e.target.value || undefined })} />
        </div>
        <div>
          <label className="label" htmlFor="f-to">Até</label>
          <input id="f-to" type="date" className="input" value={filters.to ?? ''} onChange={(e) => set({ to: e.target.value || undefined })} />
        </div>
      </div>

      {error && <ErrorNote message={error} onRetry={reload} />}
      {loading && !data && <div className="grid place-items-center py-12"><Spinner className="size-7" /></div>}
      {data && data.length === 0 && (
        <EmptyState icon={<ScrollText />} title="Nenhum registro" text="Suas sessões, missões, provas e batalhas aparecerão aqui." />
      )}

      {data && data.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="panel hidden overflow-hidden md:block">
            <table className="w-full text-sm">
              <thead className="bg-void/50 text-left text-[11px] uppercase tracking-wider text-fog">
                <tr>
                  {['Data', 'Área', 'Assunto', 'Atividade', 'Tempo', 'XP', 'Coins', 'Observação'].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((a) => (
                  <tr key={a.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap px-4 py-2.5 text-mist">{fmtDate(a.activity_date)}</td>
                    <td className="px-4 py-2.5">{subjectName(a.subject_id)}</td>
                    <td className="px-4 py-2.5 text-mist">{a.topic ?? '—'}</td>
                    <td className="px-4 py-2.5"><KindChip kind={a.kind} /> <span className="ml-1">{a.title}</span></td>
                    <td className="px-4 py-2.5 tabular-nums text-mist">{a.minutes ? fmtMinutes(a.minutes) : '—'}</td>
                    <td className="px-4 py-2.5 tabular-nums text-arcane-light">{a.xp ? `+${a.xp}` : '—'}</td>
                    <td className={cx('px-4 py-2.5 tabular-nums', a.coins < 0 ? 'text-mist' : 'text-gold')}>{a.coins ? (a.coins > 0 ? `+${a.coins}` : a.coins) : '—'}</td>
                    <td className="max-w-48 truncate px-4 py-2.5 text-mist" title={a.note ?? ''}>{a.note ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile list */}
          <ul className="space-y-2 md:hidden">
            {data.map((a) => (
              <li key={a.id} className="panel p-3">
                <div className="flex items-center justify-between gap-2">
                  <KindChip kind={a.kind} />
                  <span className="text-xs text-fog">{fmtDate(a.activity_date)}</span>
                </div>
                <p className="mt-1.5 font-medium">{a.title}</p>
                <p className="text-xs text-mist">{[subjectName(a.subject_id), a.topic, a.minutes ? fmtMinutes(a.minutes) : null].filter(Boolean).join(' · ')}</p>
                {(a.xp !== 0 || a.coins !== 0) && (
                  <p className="mt-1 text-xs">
                    {a.xp ? <span className="text-arcane-light">+{a.xp} XP </span> : null}
                    {a.coins ? <span className={a.coins > 0 ? 'text-gold' : 'text-mist'}>{a.coins > 0 ? '+' : ''}{a.coins} coins</span> : null}
                  </p>
                )}
                {a.note && <p className="mt-1 text-xs italic text-fog">{a.note}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function KindChip({ kind }: { kind: string }) {
  const tone = kind === 'boss' || kind === 'boss_defeated' ? 'text-blood border-blood/40 bg-blood/10'
    : kind === 'achievement' || kind === 'reward' ? 'text-gold border-gold/40 bg-gold/10'
    : kind === 'mission' || kind === 'stage' ? 'text-life border-life/40 bg-life/10' : ''
  return <span className={cx('chip', tone)}>{KINDS[kind] ?? kind}</span>
}
