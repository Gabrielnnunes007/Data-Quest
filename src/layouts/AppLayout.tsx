import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import {
  Backpack, BookOpen, ChartLine, Crosshair, Dumbbell, Home, Map, Plus, ScrollText, Store, Swords, Timer, Trophy, User,
} from 'lucide-react'
import { Logo, Avatar } from '@/components/art/Emblems'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'
import { CoinCounter, StreakCounter } from '@/components/ui/Misc'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useGame } from '@/features/game/GameProvider'
import { StudyPulse } from '@/features/study/StudyPulse'
import { useStudyLog } from '@/features/study/StudyLogProvider'
import { hasLegendTitle, LEGEND_TITLE, levelProgress, titleForLevel } from '@/lib/game'
import { cx, fmt } from '@/utils/format'

const SIDEBAR = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/campanha', label: 'Campanha', icon: Map },
  { to: '/missoes', label: 'Missões', icon: Swords },
  { to: '/pratica', label: 'Prática', icon: Dumbbell },
  { to: '/grimorio', label: 'Grimório', icon: BookOpen },
  { to: '/simulado', label: 'Simulado', icon: Timer },
  { to: '/fraquezas', label: 'Fraquezas', icon: Crosshair },
  { to: '/progresso', label: 'Progresso', icon: ChartLine },
  { to: '/historico', label: 'Histórico', icon: ScrollText },
  { to: '/loja', label: 'Loja', icon: Store },
  { to: '/conquistas', label: 'Conquistas', icon: Trophy },
  { to: '/inventario', label: 'Inventário', icon: Backpack },
  { to: '/perfil', label: 'Perfil', icon: User },
]

const BOTTOM = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/campanha', label: 'Campanha', icon: Map },
  { to: '/missoes', label: 'Missões', icon: Swords },
  { to: '/progresso', label: 'Progresso', icon: ChartLine },
  { to: '/perfil', label: 'Perfil', icon: User },
]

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
      <StudyPulse />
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
      <nav className="mt-8 flex flex-1 flex-col gap-1">
        {SIDEBAR.map(({ to, label, icon: IconCmp, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => cx(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              isActive ? 'bg-gradient-to-r from-arcane/30 to-violet/10 text-ink ring-1 ring-arcane/40' : 'text-mist hover:bg-white/[0.04] hover:text-ink',
            )}>
            {({ isActive }) => (
              <>
                <IconCmp size={18} className={isActive ? 'text-arcane-light' : 'text-fog group-hover:text-mist'} />
                {label}
              </>
            )}
          </NavLink>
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

function BottomNav() {
  const study = useStudyLog()
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-white/5 bg-deep/90 backdrop-blur-xl lg:hidden" aria-label="Navegação principal">
      <button
        className="absolute -top-16 right-4 grid size-12 place-items-center rounded-full bg-gradient-to-br from-arcane to-violet text-white shadow-[0_8px_24px_-6px_#5b6cff] ring-4 ring-abyss sm:hidden"
        onClick={() => study.open()}
        aria-label="Registrar estudo"
      >
        <Plus size={22} />
      </button>
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {BOTTOM.map(({ to, label, icon: IconCmp, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => cx('flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition', isActive ? 'text-ink' : 'text-fog')}>
            {({ isActive }) => (
              <>
                <span className={cx('grid h-7 w-12 place-items-center rounded-full transition', isActive && 'bg-arcane/25 text-arcane-light shadow-[0_0_14px_#5b6cff55]')}>
                  <IconCmp size={19} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
