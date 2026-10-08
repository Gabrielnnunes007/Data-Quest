import { Link } from 'react-router-dom'
import { Crown, Lock } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { TerritoryArt, type TerritoryKey } from '@/components/art/TerritoryArt'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { campaignProgressPct, campaignStages } from '@/lib/game'
import { FINAL_DESTINATION, REALM, REALM_PATH, territoryMeta } from '@/data/realm'
import type { Campaign } from '@/types/database'
import { cx } from '@/utils/format'

export default function RealmMapPage() {
  const { content } = useGame()
  const campaigns = content.campaigns

  return (
    <div className="space-y-5">
      <header className="animate-rise">
        <p className="eyebrow">Campanha</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Data Realm</h1>
        <p className="mt-1 max-w-2xl text-sm text-mist">
          Cada território guarda um conhecimento e um guardião. No fim da estrada, a cidadela do <span className="text-gold">First Data Job</span>.
        </p>
      </header>

      {/* Desktop map */}
      <div className="panel relative hidden aspect-[16/11] overflow-hidden md:block">
        <MapBackdrop />
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="road" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8b98ff" />
              <stop offset="1" stopColor="#f5c542" />
            </linearGradient>
          </defs>
          <path d={roadPath()} fill="none" stroke="url(#road)" strokeOpacity="0.55" strokeWidth="0.35" strokeDasharray="1.2 1.2" vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 2.5 }} />
        </svg>
        {REALM.map((t) => {
          const campaign = campaigns.find((c) => c.id === t.id)
          return campaign ? (
            <div key={t.id} className="absolute w-[24%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${t.x}%`, top: `${t.y}%` }}>
              <TerritoryNode campaign={campaign} />
            </div>
          ) : null
        })}
        <div className="absolute w-[26%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${FINAL_DESTINATION.x}%`, top: `${FINAL_DESTINATION.y - 6}%` }}>
          <FinalNode />
        </div>
      </div>

      {/* Mobile journey */}
      <div className="relative space-y-4 md:hidden">
        <div className="absolute bottom-6 left-7 top-6 w-px bg-gradient-to-b from-arcane/60 via-violet/40 to-gold/60" />
        {REALM.map((t) => {
          const campaign = campaigns.find((c) => c.id === t.id)
          return campaign ? <TerritoryRow key={t.id} campaign={campaign} /> : null
        })}
        <FinalNode />
      </div>
    </div>
  )
}

function roadPath(): string {
  const points = REALM_PATH.map((id) => territoryMeta(id)!).map((t) => [t.x, t.id === 'first-data-job' ? t.y - 6 : t.y])
  return points.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`
    const [px, py] = points[i - 1]
    const mx = (px + x) / 2
    return `${d} C${mx} ${py} ${mx} ${y} ${x} ${y}`
  }, '')
}

function MapBackdrop() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,#1b2463_0%,transparent_45%),radial-gradient(ellipse_at_80%_25%,#3a2d0a_0%,transparent_40%),radial-gradient(ellipse_at_50%_95%,#4a3510_0%,transparent_40%),radial-gradient(ellipse_at_20%_75%,#2a1440_0%,transparent_40%),radial-gradient(ellipse_at_80%_75%,#3a1a10_0%,transparent_40%)]" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#8b98ff_1px,transparent_1px),linear-gradient(90deg,#8b98ff_1px,transparent_1px)] [background-size:40px_40px]" />
      <svg className="absolute bottom-4 left-4 size-16 opacity-30" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="28" fill="none" stroke="#a3aacb" />
        <path d="M32 6 L36 32 L32 58 L28 32Z" fill="#a3aacb" />
        <path d="M6 32 L32 28 L58 32 L32 36Z" fill="#a3aacb" opacity="0.6" />
      </svg>
    </div>
  )
}

function useTerritoryInfo(campaign: Campaign) {
  const { content, player } = useGame()
  const stages = campaignStages(content, campaign.id)
  return {
    stages: stages.length,
    pct: campaign.is_published ? campaignProgressPct(content, player, campaign.id) : 0,
    locked: !campaign.is_published,
  }
}

function TerritoryNode({ campaign }: { campaign: Campaign }) {
  const { stages, pct, locked } = useTerritoryInfo(campaign)
  const meta = territoryMeta(campaign.id)!
  const body = (
    <div className={cx('group transition', locked ? 'opacity-80' : 'hover:-translate-y-1')}>
      <div className="relative mx-auto aspect-[16/10] w-full overflow-hidden rounded-2xl ring-1 ring-white/10 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]"
        style={{ boxShadow: locked ? undefined : `0 0 40px -12px ${meta.color}` }}>
        <TerritoryArt territory={campaign.id as TerritoryKey} locked={locked} />
        {locked && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid size-10 place-items-center rounded-full bg-void/80 ring-1 ring-white/20"><Lock size={18} className="text-mist" /></span>
          </div>
        )}
      </div>
      <div className="panel -mt-5 mx-3 px-3 py-2 text-center">
        <p className="title-display text-sm font-bold">{campaign.name}</p>
        <p className="text-[11px] text-fog">{locked ? 'Em breve' : `${stages} fases`}</p>
        {!locked && <ProgressBar value={pct} tone="custom" color={meta.color} height={4} className="mt-1.5" />}
      </div>
    </div>
  )
  return locked ? <div title={campaign.tagline}>{body}</div> : <Link to={`/campanha/${campaign.id}`}>{body}</Link>
}

function TerritoryRow({ campaign }: { campaign: Campaign }) {
  const { stages, pct, locked } = useTerritoryInfo(campaign)
  const meta = territoryMeta(campaign.id)!
  const inner = (
    <div className={cx('panel relative ml-0 flex items-center gap-3 overflow-hidden p-2.5', !locked && 'panel-interactive')}>
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10">
        <TerritoryArt territory={campaign.id as TerritoryKey} locked={locked} animated={false} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="title-display font-bold">{campaign.name}</p>
        <p className="truncate text-xs text-mist">{campaign.tagline}</p>
        {locked ? (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-fog"><Lock size={11} /> Em breve</p>
        ) : (
          <div className="mt-1.5 flex items-center gap-2">
            <ProgressBar value={pct} tone="custom" color={meta.color} height={5} className="flex-1" />
            <span className="text-[11px] tabular-nums text-mist">{pct}% · {stages} fases</span>
          </div>
        )}
      </div>
    </div>
  )
  return locked ? inner : <Link to={`/campanha/${campaign.id}`} className="block">{inner}</Link>
}

function FinalNode() {
  return (
    <Link to="/first-data-job" className="group block">
      <div className="panel panel-gold relative overflow-hidden">
        <div className="relative h-28 md:h-auto md:aspect-[16/8]">
          <TerritoryArt territory="first-data-job" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-2 text-center">
            <p className="eyebrow text-gold">Destino final</p>
            <p className="title-display flex items-center justify-center gap-2 text-lg font-extrabold text-gradient-gold">
              <Crown size={18} className="text-gold" /> FIRST DATA JOB
            </p>
          </div>
        </div>
      </div>
    </Link>
  )
}
