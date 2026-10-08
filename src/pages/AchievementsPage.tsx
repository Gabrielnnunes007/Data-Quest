import { useState } from 'react'
import { Lock } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { Icon } from '@/components/ui/Icon'
import { RarityBadge } from '@/components/ui/Misc'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { cx, fmtDate } from '@/utils/format'

const RING: Record<string, string> = {
  common: 'ring-white/20 text-mist',
  rare: 'ring-electric/50 text-electric shadow-[0_0_24px_-8px_#38bdf8]',
  epic: 'ring-violet/60 text-[#c58bff] shadow-[0_0_24px_-8px_#8b5cf6]',
  legendary: 'ring-gold/60 text-gold shadow-[0_0_28px_-6px_#f5c542]',
}

const FILTERS = [['all', 'Todas'], ['unlocked', 'Desbloqueadas'], ['locked', 'Bloqueadas']] as const

export default function AchievementsPage() {
  const { content, player } = useGame()
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('all')
  const unlocked = new Map(player.achievements.map((a) => [a.achievement_id, a.unlocked_at]))
  const list = content.achievements.filter((a) =>
    filter === 'all' ? true : filter === 'unlocked' ? unlocked.has(a.id) : !unlocked.has(a.id))

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Conquistas</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Salão dos Feitos</h1>
        <div className="mt-3 flex max-w-sm items-center gap-3">
          <ProgressBar value={(unlocked.size / content.achievements.length) * 100} tone="gold" className="flex-1" />
          <span className="text-sm tabular-nums text-mist">{unlocked.size}/{content.achievements.length}</span>
        </div>
      </header>
      <div className="inline-flex gap-1 rounded-xl bg-void/60 p-1 ring-1 ring-white/5">
        {FILTERS.map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={cx('rounded-lg px-3 py-1.5 text-sm font-semibold', filter === k ? 'bg-arcane/25 text-ink ring-1 ring-arcane/50' : 'text-mist hover:text-ink')}>{label}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((a) => {
          const at = unlocked.get(a.id)
          return (
            <div key={a.id} className={cx('panel flex flex-col items-center p-4 text-center', !at && 'opacity-60')}>
              <span className={cx('relative grid size-16 place-items-center rounded-2xl bg-void/60 ring-2', at ? RING[a.rarity] : 'text-fog ring-white/10')}
                style={{ clipPath: 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)' }}>
                {at ? <Icon name={a.icon} size={26} /> : <Lock size={20} />}
              </span>
              <p className="mt-3 text-sm font-bold">{a.name}</p>
              <p className="mt-1 text-xs text-mist">{a.description}</p>
              <div className="mt-auto flex flex-col items-center gap-1 pt-3">
                <RarityBadge rarity={a.rarity} />
                {at && <p className="text-[10px] text-fog">Desbloqueada em {fmtDate(at, { day: '2-digit', month: 'short', year: 'numeric' })}</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
