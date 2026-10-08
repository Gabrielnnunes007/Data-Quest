import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { subjectProgress } from '@/lib/game'
import { fetchMinutesBySubject } from '@/services/history'
import { cx } from '@/utils/format'

/** "Progresso geral" bars, one per area of the DATA REALM. */
export function SubjectProgressList({ layout = 'grid' }: { layout?: 'grid' | 'list' }) {
  const { content, player } = useGame()
  const { data: minutes } = useAsync(fetchMinutesBySubject, [player.profile.xp_total])
  const rows = subjectProgress(content, player, minutes ?? {})

  return (
    <div className={cx(layout === 'grid' ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6' : 'space-y-3')}>
      {rows.map((r) => {
        const subject = content.subjects.find((s) => s.id === r.subjectId)!
        return layout === 'grid' ? (
          <div key={r.subjectId} className="rounded-xl bg-void/50 p-3 ring-1 ring-white/5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg" style={{ background: `${r.color}22`, color: r.color }}>
                <Icon name={subject.icon} size={16} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-mist">{r.name}</p>
                <p className="text-base font-bold tabular-nums">{r.pct}%</p>
              </div>
            </div>
            <ProgressBar value={r.pct} tone="custom" color={r.color} height={5} className="mt-2.5" />
          </div>
        ) : (
          <div key={r.subjectId} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: `${r.color}22`, color: r.color }}>
              <Icon name={subject.icon} size={16} />
            </span>
            <span className="w-20 shrink-0 text-sm font-medium">{r.name}</span>
            <ProgressBar value={r.pct} tone="custom" color={r.color} height={7} className="flex-1" />
            <span className="w-11 text-right text-sm font-semibold tabular-nums text-mist">{r.pct}%</span>
          </div>
        )
      })}
    </div>
  )
}
