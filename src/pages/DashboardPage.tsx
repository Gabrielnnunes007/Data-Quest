import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Check, ChevronRight, Coins, Crosshair, Dumbbell, Flame, Shield, Swords, Target, Timer, Zap } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useStudyLog } from '@/features/study/StudyLogProvider'
import { TerritoryArt, type TerritoryKey } from '@/components/art/TerritoryArt'
import { BossArt } from '@/components/art/BossArt'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { CoinBadge, SectionTitle, XpBadge } from '@/components/ui/Misc'
import { SubjectProgressList } from '@/components/game/SubjectProgressList'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import {
  activeCampaign, bossStatus, campaignProgressPct, currentStage, levelProgress, nextBoss, nextMission, playableCampaigns, stageProgressPct,
  titleForLevel,
} from '@/lib/game'
import { cx, fmt } from '@/utils/format'
import { PageTitle } from '@/components/ui/PageTitle'
import { readLastActivity } from '@/lib/lastActivity'
import { AdventureCenter } from '@/features/adventure/AdventureCenter'
import { HomeHero } from '@/features/character3d/HomeHero'
import { TodayPlan } from '@/features/study/TodayPlan'

export function DashboardPage() {
  const { player } = useGame()
  const firstName = player.profile.display_name.split(' ')[0]

  return (
    <div className="space-y-5">
      <PageTitle title={<>Olá, {firstName}!</>} description="Que tal continuar sua jornada hoje?" />
      <ResumeCard />
      <TodayPlan />
      <AdventureCenter />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
        <HeroCard />
        <TodayMission />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr]">
        <CurrentCampaign />
        <NextBoss />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.6fr]">
        <DailyMinimumCard />
        <RecoveryCard />
      </div>

      <StudyToolsCard />

      <section className="panel p-5">
        <SectionTitle eyebrow="Data Realm" title="Seu progresso geral" action={
          <Link to="/progresso" className="text-sm font-medium text-arcane-light hover:underline">Ver estatísticas</Link>
        } />
        <SubjectProgressList />
      </section>
    </div>
  )
}

/** "Continue where you stopped": the last mission, exam, boss or drill opened on this device. */
function ResumeCard() {
  const { content, player } = useGame()
  const last = readLastActivity()
  if (!last) return null
  const [, kind, id] = last.path.split('/')
  let label: string | undefined
  if (kind === 'missao') {
    const m = content.missions.find((x) => x.id === id)
    if (m && !player.completedMissions.has(m.id)) label = `Missão: ${m.title}`
  } else if (kind === 'prova') {
    const s = content.stages.find((x) => x.id === id)
    if (s && !player.stageProgress.some((p) => p.stage_id === s.id && p.exam_passed_at)) label = `Prova: ${s.name}`
  } else if (kind === 'boss') {
    const b = content.bosses.find((x) => x.id === id)
    if (b && !player.bosses.some((p) => p.boss_id === b.id && p.defeated_at)) label = `Boss: ${b.name}`
  } else if (kind === 'pratica') {
    const d = content.drills.find((x) => x.id === id)
    if (d) label = `Prática: ${d.title}`
  }
  if (!label) return null
  return (
    <Link to={last.path} className="panel flex items-center gap-3 p-4 ring-1 ring-arcane/40 transition hover:bg-arcane/10">
      <Zap size={18} className="shrink-0 text-arcane-light" />
      <div className="min-w-0 flex-1">
        <p className="eyebrow">Continuar de onde parou</p>
        <p className="truncate font-semibold">{label}</p>
      </div>
      <ChevronRight size={16} className="text-fog" />
    </Link>
  )
}

function HeroCard() {
  const { player, content } = useGame()
  const { profile, streak } = player
  const progress = levelProgress(profile.xp_total, profile.level)
  const title = titleForLevel(content.titles, profile.level)

  return (
    <section className="panel overflow-hidden p-5 animate-rise">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-violet/20 blur-3xl" />
      <div className="relative flex items-center gap-4">
        <Link to="/perfil" className="relative -my-2 w-36 shrink-0 overflow-hidden rounded-2xl sm:w-44" aria-label="Abrir o personagem">
          <HomeHero />
          <span className="absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-arcane to-violet px-2 py-0.5 text-[11px] font-bold shadow-lg">
            Nv. {profile.level}
          </span>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-gold">{title?.name}</p>
          <h2 className="title-display truncate text-xl font-bold">{profile.display_name}</h2>
          <div className="mt-2 flex items-center justify-between text-xs text-mist">
            <span>Nível {profile.level}</span>
            <span className="tabular-nums">{fmt(progress.current)} / {fmt(progress.needed)} XP</span>
          </div>
          <ProgressBar value={progress.pct} height={10} shimmer className="mt-1" />
        </div>
      </div>
      <div className="relative mt-5 grid grid-cols-3 gap-2">
        <Stat icon={<Coins size={18} />} tone="text-gold" value={fmt(profile.coins)} label="Data Coins" />
        <Stat icon={<Flame size={18} />} tone="text-ember" value={`${streak.current_streak}`} label="Ofensiva (dias)" />
        <Stat icon={<Target size={18} />} tone="text-arcane-light" value={`${player.completedMissions.size}`} label="Missões" />
      </div>
    </section>
  )
}

function Stat({ icon, value, label, tone }: { icon: ReactNode; value: string; label: string; tone: string }) {
  return (
    <div className="rounded-xl bg-void/50 p-3 ring-1 ring-white/5">
      <div className={cx('flex items-center gap-1.5 text-lg font-bold tabular-nums', tone)}>{icon}<span className="text-ink">{value}</span></div>
      <p className="mt-0.5 text-[11px] text-fog">{label}</p>
    </div>
  )
}

function TodayMission() {
  const { content, player } = useGame()
  const mission = nextMission(content, player)
  const stage = mission && content.stages.find((s) => s.id === mission.stage_id)
  const cfg = content.config

  return (
    <section className="panel flex flex-col p-5 animate-rise [animation-delay:60ms]">
      <SectionTitle eyebrow="🎯 Missão de hoje" title={mission ? mission.title : 'Todas as missões disponíveis concluídas'} />
      {mission && stage ? (
        <>
          <p className="text-sm text-mist">{mission.briefing}</p>
          <p className="mt-2 text-xs text-fog">{stage.name} · Missão {mission.position}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
            <div className="flex gap-4 text-sm">
              <XpBadge amount={(cfg.xp_mission ?? 50) + (cfg.xp_exercise ?? 10)} />
              <CoinBadge amount={(cfg.coins_mission ?? 20) + (cfg.coins_exercise ?? 3)} />
            </div>
            <Link to={`/missao/${mission.id}`} className="btn btn-primary">
              <Swords size={16} /> Começar missão
            </Link>
          </div>
        </>
      ) : (
        <p className="text-sm text-mist">Enfrente a prova ou o boss da fase atual para revelar novas missões.</p>
      )}
    </section>
  )
}

function CurrentCampaign() {
  const { content, player } = useGame()
  const campaign = activeCampaign(content, player)
  if (!campaign) return null
  const stage = currentStage(content, player, campaign.id)
  const pct = stage ? stageProgressPct(content, player, stage) : 0
  const others = playableCampaigns(content).filter((c) => c.id !== campaign.id)

  return (
    <section className="panel panel-interactive overflow-hidden animate-rise [animation-delay:120ms]">
      <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">
        <div className="relative h-32 sm:h-full">
          <TerritoryArt territory={campaign.id as TerritoryKey} />
        </div>
        <div className="p-5">
          <p className="eyebrow">Sua campanha</p>
          <h3 className="title-display text-xl font-bold">{campaign.name}</h3>
          {stage && (
            <>
              <p className="mt-1 text-sm text-mist">
                Fase {stage.position} · <span className="font-semibold text-ink">{stage.name}</span>
              </p>
              <div className="mt-3 flex items-center gap-3">
                <ProgressBar value={pct} className="flex-1" />
                <span className="text-sm font-bold tabular-nums">{pct}%</span>
              </div>
            </>
          )}
          <p className="mt-2 text-xs text-fog">Campanha: {campaignProgressPct(content, player, campaign.id)}% concluída</p>
          <div className="mt-4 flex gap-2">
            {stage && <Link to={`/fase/${stage.id}`} className="btn btn-primary btn-sm">Continuar <ChevronRight size={14} /></Link>}
            <Link to={`/campanha/${campaign.id}`} className="btn btn-ghost btn-sm">Ver mapa</Link>
          </div>
        </div>
      </div>
      {others.length > 0 && (
        <div className="grid grid-cols-2 gap-2 border-t border-white/5 p-3 sm:grid-cols-5">
          {others.map((c) => {
            const p = campaignProgressPct(content, player, c.id)
            return (
              <Link key={c.id} to={`/campanha/${c.id}`} className="rounded-lg px-2 py-1.5 transition hover:bg-white/5">
                <p className="truncate text-[11px] font-semibold text-mist">{c.name}</p>
                <div className="mt-1 flex items-center gap-2">
                  <ProgressBar value={p} height={4} glow={false} className="flex-1" />
                  <span className="text-[10px] tabular-nums text-fog">{p}%</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}

function NextBoss() {
  const { content, player } = useGame()
  const boss = nextBoss(content, player)
  if (!boss) {
    return (
      <section className="panel panel-gold flex flex-col justify-center p-5">
        <p className="eyebrow text-gold">Bosses</p>
        <h3 className="title-display text-xl font-bold">Todos os guardiões foram derrotados</h3>
        <p className="mt-1 text-sm text-mist">A cidadela do First Data Job está aberta para você.</p>
        <Link to="/first-data-job" className="btn btn-ghost btn-sm mt-3 self-start">Ver destino final</Link>
      </section>
    )
  }
  const status = bossStatus(content, player, boss)
  const state = player.bosses.find((b) => b.boss_id === boss.id)
  const stage = content.stages.find((s) => s.id === boss.stage_id)!

  return (
    <section className="panel panel-blood overflow-hidden animate-rise [animation-delay:180ms]">
      <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr]">
        <div className="relative min-h-36">
          <BossArt artKey={boss.art_key} locked={status === 'locked'} />
        </div>
        <div className="p-5">
          <p className="eyebrow text-blood">Próximo boss</p>
          <h3 className="title-display text-xl font-bold">{boss.name}</h3>
          <p className="text-xs text-mist">{boss.theme}</p>
          <p className={cx('mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1',
            status === 'available' ? 'bg-blood/15 text-blood ring-blood/40' : 'bg-white/5 text-fog ring-white/10')}>
            {status === 'available' ? <><Swords size={11} /> DISPONÍVEL</> : <><Shield size={11} /> BLOQUEADO</>}
          </p>
          {status === 'available' && state && (
            <div className="mt-2">
              <ProgressBar value={(state.hp / boss.max_hp) * 100} tone="blood" height={6} />
              <p className="mt-1 text-[11px] text-mist">HP {state.hp} / {boss.max_hp}</p>
            </div>
          )}
          {status === 'locked' ? (
            <p className="mt-3 text-xs text-fog">Complete a fase {stage.name} e passe no Modo Prova para desbloquear.</p>
          ) : (
            <Link to={`/boss/${boss.id}`} className="btn btn-blood btn-sm mt-3"><Swords size={14} /> Enfrentar</Link>
          )}
        </div>
      </div>
    </section>
  )
}

function DailyMinimumCard() {
  const { player, content } = useGame()
  const study = useStudyLog()
  const minMinutes = content.config.daily_minimum_minutes ?? 15
  const minExercises = content.config.daily_minimum_exercises ?? 1
  const today = player.today
  const met = today?.minimum_met ?? false
  // Logged minutes plus minutes measured in the app (migration 0009).
  const minutesToday = (today?.minutes_done ?? 0) + (today?.internal_minutes ?? 0)
  const pct = met ? 100 : Math.max((minutesToday / minMinutes) * 100, ((today?.exercises_done ?? 0) / minExercises) * 100)

  return (
    <section className={cx('panel p-5', met && 'ring-1 ring-life/30')}>
      <SectionTitle eyebrow="⚡ Daily Minimum" title={met ? 'Mínimo de hoje cumprido' : 'Mantenha a chama acesa'} />
      <p className="text-sm text-mist">
        {met
          ? 'Sua sequência está garantida hoje. Tudo o que vier agora é bônus.'
          : `Faça pelo menos ${minMinutes} minutos ou ${minExercises} exercício. Dias ruins também contam.`}
      </p>
      <div className="mt-4 flex items-center gap-3">
        <ProgressBar value={pct} tone="life" className="flex-1" />
        {met ? <Check className="text-life" size={20} /> : <span className="text-xs tabular-nums text-mist">{minutesToday}/{minMinutes} min</span>}
      </div>
      {!met && (
        <button className="btn btn-life btn-sm mt-4" onClick={() => study.open({ minimum: true })}>
          <Zap size={14} /> Modo dia difícil
        </button>
      )}
    </section>
  )
}

function RecoveryCard() {
  const { player, content } = useGame()
  const open = player.recoveryQuests.filter((q) => q.status === 'open')

  if (!open.length) {
    const best = player.streak.best_streak
    return (
      <section className="panel flex flex-col justify-center p-5">
        <p className="eyebrow">Jornada</p>
        <p className="title-display mt-1 text-lg font-bold">Grandes conquistas não vêm do acaso, mas de pequenas vitórias diárias.</p>
        <p className="mt-2 text-sm text-mist">Melhor sequência: <span className="font-semibold text-ember">{best} {best === 1 ? 'dia' : 'dias'}</span></p>
      </section>
    )
  }

  return (
    <section className="panel p-5">
      <SectionTitle eyebrow="🛡️ Recovery Quests" title="Reforce antes de voltar à batalha" />
      <div className="space-y-3">
        {open.map((q) => {
          const stage = content.stages.find((s) => s.id === q.stage_id)
          return (
            <div key={q.id} className="rounded-xl bg-void/50 p-3 ring-1 ring-arcane/20">
              <p className="font-semibold">{q.title}</p>
              <p className="mt-0.5 text-sm text-mist">{q.description}</p>
              <div className="mt-2 flex items-center gap-3">
                <ProgressBar value={(q.progress / q.required) * 100} height={6} className="flex-1" />
                <span className="text-xs tabular-nums text-mist">{q.progress}/{q.required}</span>
                {stage && <Link to={`/fase/${stage.id}`} className="btn btn-ghost btn-sm">Revisar</Link>}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function StudyToolsCard() {
  const { player } = useGame()
  // Refetch when XP changes, so a finished review session updates the count.
  const queue = useAsync(() => engine.getReviewQueue(1), [player.profile.xp_total])
  const due = queue.data?.due ?? 0
  // Missing until the practice migration runs: the tile then just links to the hub.
  const daily = useAsync(() => engine.getDailyChallenge(), [player.profile.xp_total])
  const d = daily.data
  return (
    <section className="panel grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
      <Link to={d ? '/desafio-diario' : '/pratica'}
        className={cx('flex items-center gap-3 rounded-xl p-3 ring-1 transition hover:bg-white/5', d && !d.solved ? 'bg-ember/10 ring-ember/40' : 'bg-void/40 ring-white/10')}>
        {d?.solved ? <Check size={20} className="text-life" /> : <Dumbbell size={20} className={d ? 'text-ember' : 'text-arcane-light'} />}
        <div>
          <p className="text-sm font-semibold">{d ? 'Desafio Diário' : 'Prática'}</p>
          <p className="text-xs text-mist">
            {d ? (d.solved ? `Feito hoje · sequência do desafio: ${d.streak}` : d.streak > 0 ? `Sequência do desafio: ${d.streak}` : 'Um exercício por dia')
              : 'Code review e casos reais'}
          </p>
        </div>
      </Link>
      <Link to="/grimorio" className={cx('flex items-center gap-3 rounded-xl p-3 ring-1 transition hover:bg-white/5', due > 0 ? 'bg-gold/10 ring-gold/40' : 'bg-void/40 ring-white/10')}>
        <BookOpen size={20} className={due > 0 ? 'text-gold' : 'text-fog'} />
        <div>
          <p className="text-sm font-semibold">Grimório de Revisão</p>
          <p className="text-xs text-mist">{queue.data ? (due > 0 ? `${due} ${due === 1 ? 'card' : 'cards'} para hoje` : 'Nada pendente hoje') : 'Carregando...'}</p>
        </div>
      </Link>
      <Link to="/simulado" className="flex items-center gap-3 rounded-xl bg-void/40 p-3 ring-1 ring-white/10 transition hover:bg-white/5">
        <Timer size={20} className="text-arcane-light" />
        <div>
          <p className="text-sm font-semibold">Simulado</p>
          <p className="text-xs text-mist">Teste técnico com tempo</p>
        </div>
      </Link>
      <Link to="/fraquezas" className="flex items-center gap-3 rounded-xl bg-void/40 p-3 ring-1 ring-white/10 transition hover:bg-white/5">
        <Crosshair size={20} className="text-blood" />
        <div>
          <p className="text-sm font-semibold">Mapa de Fraquezas</p>
          <p className="text-xs text-mist">Onde treinar agora</p>
        </div>
      </Link>
    </section>
  )
}
