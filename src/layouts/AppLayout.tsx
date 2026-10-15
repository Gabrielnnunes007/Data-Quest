import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { DungeonBackdrop } from '@/components/art/DungeonBackdrop'
import { useEffect, useState } from 'react'
import {
  Backpack, BookOpen, ChartLine, Crosshair, Dumbbell, Flame, GraduationCap, Home, LayoutGrid, Map, Plus, ScrollText, Sparkles,
  Skull, Store, Swords, Timer, Trophy, User, X,
} from 'lucide-react'
import { Logo, Avatar } from '@/components/art/Emblems'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'
import { CoinCounter, StreakCounter } from '@/components/ui/Misc'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useGame } from '@/features/game/GameProvider'
import { LootWatcher } from '@/features/equipment/LootWatcher'
import { StudyPulse } from '@/features/study/StudyPulse'
import { useStudyLog } from '@/features/study/StudyLogProvider'
import { hasLegendTitle, LEGEND_TITLE, levelProgress, titleForLevel } from '@/lib/game'
import { cx, fmt } from '@/utils/format'

interface NavItem { to: string; label: string; icon: typeof Home; end?: boolean; hint?: string }

/** Every destination, grouped the same way on desktop (sidebar) and mobile (bottom bar + sheets). */
const NAV_GROUPS: { id: 'jornada' | 'estudar' | 'evolucao' | 'personagem'; label: string; items: NavItem[] }[] = [
  {
    id: 'jornada', label: 'Jornada', items: [
      { to: '/', label: 'Início', icon: Home, end: true },
      { to: '/campanha', label: 'Campanha', icon: Map },
      { to: '/missoes', label: 'Missões', icon: Swords, hint: 'As próximas missões de cada território' },
      { to: '/masmorras', label: 'Masmorras', icon: Skull, hint: 'Seis salas, tochas e espólios' },
    ],
  },
  {
    id: 'estudar', label: 'Estudar', items: [
      { to: '/pratica', label: 'Prática', icon: Dumbbell, hint: 'Code Review e Caso do Stakeholder' },
      { to: '/desafio-diario', label: 'Desafio Diário', icon: Sparkles, hint: 'Um exercício por dia, igual para todos' },
      { to: '/grimorio', label: 'Grimório', icon: BookOpen, hint: 'Revisão espaçada do que você já resolveu' },
      { to: '/simulado', label: 'Simulado', icon: Timer, hint: 'Prova cronometrada com o que você estudou' },
      { to: '/fraquezas', label: 'Fraquezas', icon: Crosshair, hint: 'Onde vale a pena reforçar' },
    ],
  },
  {
    id: 'evolucao', label: 'Evolução', items: [
      { to: '/progresso', label: 'Progresso', icon: ChartLine, hint: 'XP, tempo estudado e territórios' },
      { to: '/ofensiva', label: 'Ofensiva', icon: Flame, hint: 'Calendário de estudo e sequência' },
      { to: '/historico', label: 'Histórico', icon: ScrollText, hint: 'Tudo o que você fez, com filtros' },
      { to: '/conquistas', label: 'Conquistas', icon: Trophy },
    ],
  },
  {
    id: 'personagem', label: 'Personagem', items: [
      { to: '/perfil', label: 'Personagem', icon: User },
      { to: '/inventario', label: 'Inventário', icon: Backpack },
      { to: '/loja', label: 'Loja', icon: Store },
    ],
  },
]

const groupOf = (id: (typeof NAV_GROUPS)[number]['id']) => NAV_GROUPS.find((g) => g.id === id)!

export function AppLayout() {
  const { pathname } = useLocation()
  // Braces matter: newer Chrome returns a Promise from scrollTo, and React
  // would call that Promise as the effect cleanup on the next navigation.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  const immersive = pathname.startsWith('/boss/')

  return (
    <div className="min-h-dvh lg:pl-64">
      <DungeonBackdrop />
      <StudyPulse />
      <LootWatcher />
      <Sidebar />
      <TopBar />
      <main className={cx('mx-auto w-full max-w-6xl px-4 pb-36 pt-4 sm:px-6 lg:pb-12', immersive && 'max-w-7xl')}>
        {/* Keyed by path so /missao/a -> /missao/b remounts the page instead of
            carrying over the previous mission's local state. */}
        <RouteErrorBoundary key={pathname}>
          <Outlet />
        </RouteErrorBoundary>
      </main>
      <BottomNav />
    </div>
  )
}

function Sidebar() {
  const { player } = useGame()
  const study = useStudyLog()
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/5 bg-deep/80 px-4 py-6 backdrop-blur-xl lg:flex">
      <Logo className="px-2" />
      <nav className="mt-6 flex flex-1 flex-col gap-0.5 overflow-y-auto" aria-label="Navegação principal">
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="mb-2">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-fog">{group.label}</p>
            {group.items.map(({ to, label, icon: IconCmp, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => cx(
                  'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-gradient-to-r from-arcane/30 to-violet/10 text-ink ring-1 ring-arcane/40' : 'text-mist hover:bg-white/[0.04] hover:text-ink',
                )}>
                {({ isActive }) => (
                  <>
                    <IconCmp size={17} className={isActive ? 'text-arcane-light' : 'text-fog group-hover:text-mist'} />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <button className="btn btn-primary w-full" onClick={() => study.open()}>
        <Plus size={16} /> Registrar estudo
      </button>
      <p className="mt-4 px-2 text-center text-[11px] text-fog">
        <NavLink to="/ofensiva" className="hover:text-ink">Ofensiva: <span className="text-ember">{player.streak.current_streak} {player.streak.current_streak === 1 ? 'dia' : 'dias'}</span></NavLink>
      </p>
    </aside>
  )
}

function TopBar() {
  const { player, content } = useGame()
  const study = useStudyLog()
  const { profile } = player
  const progress = levelProgress(profile.xp_total, profile.level)
  const title = titleForLevel(content.titles, profile.level)

  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-abyss/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
        <Logo compact className="lg:hidden" />
        <NavLink to="/perfil" className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar avatar={profile.avatar} size={38} className="hidden sm:block" />
          <div className="min-w-0 flex-1 sm:max-w-56">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-sm font-semibold">{profile.display_name}</p>
              <p className="shrink-0 text-[11px] font-bold text-arcane-light">Nv. {profile.level}</p>
            </div>
            <ProgressBar value={progress.pct} height={5} className="mt-1" />
            <p className="mt-0.5 hidden truncate text-[10px] text-fog sm:block">
              {hasLegendTitle(player) ? LEGEND_TITLE.name : title?.name} · {fmt(progress.current)} / {fmt(progress.needed)} XP
            </p>
          </div>
        </NavLink>
        <div className="flex items-center gap-3 sm:gap-4">
          <NavLink to="/ofensiva" aria-label="Ofensiva e calendário" title={player.streak.at_risk ? 'Ofensiva em risco: estude hoje' : 'Ofensiva e calendário'}
            className={cx(player.streak.at_risk && 'animate-pulse')}>
            <StreakCounter value={player.streak.current_streak} />
          </NavLink>
          <CoinCounter value={profile.coins} />
          <button className="btn btn-primary btn-sm hidden sm:inline-flex lg:hidden" onClick={() => study.open()}>
            <Plus size={14} /> Estudo
          </button>
        </div>
      </div>
    </header>
  )
}

type Sheet = 'estudar' | 'mais' | null

/**
 * Mobile: five tabs, all with icon and label. "Estudar" and "Mais" open a
 * sheet listing their destinations, so every screen is two taps away.
 */
function BottomNav() {
  const study = useStudyLog()
  const { pathname } = useLocation()
  const [sheet, setSheet] = useState<Sheet>(null)
  // Navigating closes the sheet.
  useEffect(() => { setSheet(null) }, [pathname])
  // On exercise screens the floating button would cover the sticky Executar/Enviar bar.
  const solving = /^\/(missao|prova|boss|pratica\/|simulado\/|desafio-diario|memoria|masmorras\/)/.test(pathname)

  const inGroup = (ids: (typeof NAV_GROUPS)[number]['id'][]) =>
    ids.some((id) => groupOf(id).items.some((i) => i.to !== '/' && pathname.startsWith(i.to)))
  const tab = (active: boolean) => cx('flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition', active ? 'text-ink' : 'text-fog')
  const pill = (active: boolean) => cx('grid h-7 w-12 place-items-center rounded-full transition', active && 'bg-arcane/25 text-arcane-light shadow-[0_0_14px_#5b6cff55]')

  return (
    <>
      {sheet && (
        <NavSheet title={sheet === 'estudar' ? 'Estudar' : 'Mais'} onClose={() => setSheet(null)}
          groups={sheet === 'estudar' ? [groupOf('estudar'), { ...groupOf('jornada'), items: groupOf('jornada').items.slice(2) }] : [groupOf('evolucao'), groupOf('personagem')]}
          action={sheet === 'estudar' ? { label: 'Registrar estudo externo', onClick: () => { setSheet(null); study.open() } } : undefined} />
      )}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-white/5 bg-deep/95 backdrop-blur-xl lg:hidden" aria-label="Navegação principal">
        {!sheet && !solving && <button
          className="absolute -top-16 right-4 grid size-12 place-items-center rounded-full bg-gradient-to-br from-arcane to-violet text-white shadow-[0_8px_24px_-6px_#5b6cff] ring-4 ring-abyss sm:hidden"
          onClick={() => study.open()}
          aria-label="Registrar estudo externo"
        >
          <Plus size={22} />
        </button>}
        <div className="mx-auto grid max-w-lg grid-cols-5">
          <NavLink to="/" end className={({ isActive }) => tab(isActive && !sheet)}>
            {({ isActive }) => <><span className={pill(isActive && !sheet)}><Home size={19} /></span>Início</>}
          </NavLink>
          <NavLink to="/campanha" className={({ isActive }) => tab(isActive && !sheet)}>
            {({ isActive }) => <><span className={pill(isActive && !sheet)}><Map size={19} /></span>Campanha</>}
          </NavLink>
          <button className={tab(sheet === 'estudar' || (!sheet && inGroup(['estudar'])))} onClick={() => setSheet(sheet === 'estudar' ? null : 'estudar')}
            aria-expanded={sheet === 'estudar'} aria-haspopup="dialog">
            <span className={pill(sheet === 'estudar' || (!sheet && inGroup(['estudar'])))}><GraduationCap size={19} /></span>Estudar
          </button>
          <NavLink to="/perfil" className={({ isActive }) => tab(isActive && !sheet)}>
            {({ isActive }) => <><span className={pill(isActive && !sheet)}><User size={19} /></span>Personagem</>}
          </NavLink>
          <button className={tab(sheet === 'mais' || (!sheet && inGroup(['evolucao']) ) || (!sheet && ['/inventario', '/loja'].some((p) => pathname.startsWith(p))))}
            onClick={() => setSheet(sheet === 'mais' ? null : 'mais')} aria-expanded={sheet === 'mais'} aria-haspopup="dialog">
            <span className={pill(sheet === 'mais')}><LayoutGrid size={19} /></span>Mais
          </button>
        </div>
      </nav>
    </>
  )
}

function NavSheet({ title, groups, action, onClose }: {
  title: string; groups: { id: string; label: string; items: NavItem[] }[]; action?: { label: string; onClick: () => void }; onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-label="Fechar" />
      <div className="safe-bottom absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-deep px-4 pb-24 pt-3 animate-rise">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
        <div className="mb-2 flex items-center justify-between">
          <p className="title-display text-lg font-bold">{title}</p>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fechar"><X size={16} /></button>
        </div>
        {action && (
          <button className="btn btn-primary mb-3 w-full" onClick={action.onClick}><Plus size={16} /> {action.label}</button>
        )}
        {groups.map((g) => (
          <div key={g.id} className="mb-3">
            <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-fog">{g.label}</p>
            <div className="grid gap-1.5">
              {g.items.map(({ to, label, icon: IconCmp, hint, end }) => (
                <NavLink key={to} to={to} end={end}
                  className={({ isActive }) => cx('flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 ring-1 transition',
                    isActive ? 'bg-arcane/20 ring-arcane/50' : 'bg-void/40 ring-white/5 active:bg-white/[0.06]')}>
                  <IconCmp size={20} className="shrink-0 text-arcane-light" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{label}</span>
                    {hint && <span className="block truncate text-xs text-mist">{hint}</span>}
                  </span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
