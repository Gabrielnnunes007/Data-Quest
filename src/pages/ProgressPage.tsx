import { Brain, Clock, Coins, Flame, Layers, Skull, Sparkles, Target, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { supabase, unwrap } from '@/lib/supabase'
import { history } from '@/services/history'
import { localDate } from '@/services/player'
import { BarChart } from '@/components/charts/BarChart'
import { SubjectProgressList } from '@/components/game/SubjectProgressList'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { ErrorNote, SectionTitle, Spinner } from '@/components/ui/Misc'
import { fmt, fmtMinutes } from '@/utils/format'

interface Stats {
  sessions: { subject_id: string; minutes: number; exercises: number; session_date: string }[]
  xp: { amount: number; created_at: string }[]
  reviewSkills: string[]
}

async function loadStats(): Promise<Stats> {
  const since = new Date(Date.now() - 7 * 12 * 86400000).toISOString()
  const [sessions, xp, exams] = await Promise.all([
    history.listSessions(),
    history.listXp(since),
    supabase.from('exam_attempts').select('review_skills, created_at').order('created_at', { ascending: false }).limit(30),
  ])
  return {
    sessions,
    xp,
    reviewSkills: unwrap<{ review_skills: string[] }[]>(exams).flatMap((e) => e.review_skills),
  }
}

export default function ProgressPage() {
  const { player, content } = useGame()
  const { data, error, loading, reload } = useAsync(loadStats, [player.profile.xp_total])

  if (error) return <ErrorNote message={error} onRetry={reload} />
  if (loading && !data) return <div className="grid place-items-center py-20"><Spinner className="size-8" /></div>
  const stats = data!

  const minutes = stats.sessions.reduce((s, r) => s + r.minutes, 0)
  const loggedExercises = stats.sessions.reduce((s, r) => s + r.exercises, 0)
  const baseBossIds = new Set(content.bosses.filter((b) => !b.requires_boss_id).map((b) => b.id))
  const bossesDefeated = player.bosses.filter((b) => b.defeated_at && baseBossIds.has(b.boss_id)).length

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Progresso</p>
        <h1 className="title-display text-2xl font-bold sm:text-3xl">Sua evolução</h1>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile icon={<Clock size={18} />} tone="text-electric" label="Horas estudadas" value={fmtMinutes(minutes)} />
        <Tile icon={<Layers size={18} />} tone="text-arcane-light" label="Sessões" value={fmt(stats.sessions.length)} />
        <Tile icon={<Target size={18} />} tone="text-life" label="Exercícios" value={fmt(player.solvedExercises.size + loggedExercises)}
          hint={`${player.solvedExercises.size} verificados`} />
        <Tile icon={<Sparkles size={18} />} tone="text-arcane-light" label="XP total" value={fmt(player.profile.xp_total)} />
        <Tile icon={<Coins size={18} />} tone="text-gold" label="Data Coins" value={fmt(player.profile.coins)} />
        <Tile icon={<Skull size={18} />} tone="text-blood" label="Bosses derrotados" value={`${bossesDefeated}/${baseBossIds.size}`} />
        <Tile icon={<Flame size={18} />} tone="text-ember" label="Streak" value={`${player.streak.current_streak} ${player.streak.current_streak === 1 ? 'dia' : 'dias'}`} hint={`melhor: ${player.streak.best_streak}`} />
        <Tile icon={<Trophy size={18} />} tone="text-gold" label="Conquistas" value={`${player.achievements.length}/${content.achievements.length}`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-5">
          <SectionTitle eyebrow="Evolução semanal" title="XP por semana" />
          <BarChart data={weeklyXp(stats.xp)} formatValue={(n) => fmt(n)} />
        </section>
        <section className="panel p-5">
          <SectionTitle eyebrow="Evolução mensal" title="Horas de estudo por mês" />
          <BarChart data={monthlyMinutes(stats.sessions, player.profile.timezone)} color="#38bdf8"
            formatValue={fmtMinutes} />
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-5">
          <SectionTitle eyebrow="Áreas estudadas" title="Onde seu tempo foi investido" />
          <AreaBreakdown sessions={stats.sessions} />
        </section>
        <section className="panel p-5">
          <SectionTitle eyebrow="Data Realm" title="Progresso por território" />
          <SubjectProgressList layout="list" />
        </section>
      </div>

      <SmartReview skills={stats.reviewSkills} />
    </div>
  )
}

function Tile({ icon, label, value, tone, hint }: { icon: ReactNode; label: string; value: string; tone: string; hint?: string }) {
  return (
    <div className="panel p-4">
      <div className={`mb-2 ${tone}`}>{icon}</div>
      <p className="text-xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-mist">{label}</p>
      {hint && <p className="mt-0.5 text-[11px] text-fog">{hint}</p>}
    </div>
  )
}

function weeklyXp(rows: { amount: number; created_at: string }[]) {
  const weeks = 8
  const now = new Date()
  const startOfWeek = new Date(now)
  startOfWeek.setHours(0, 0, 0, 0)
  startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7))
  return Array.from({ length: weeks }, (_, i) => {
    const start = new Date(startOfWeek)
    start.setDate(start.getDate() - (weeks - 1 - i) * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    const value = rows.filter((r) => {
      const d = new Date(r.created_at)
      return d >= start && d < end
    }).reduce((s, r) => s + r.amount, 0)
    const label = start.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    return { label, value, tooltip: `Semana de ${label}: ${fmt(value)} XP` }
  })
}

function monthlyMinutes(rows: { minutes: number; session_date: string }[], timezone: string) {
  const today = localDate(timezone)
  const [y, m] = today.split('-').map(Number)
  return Array.from({ length: 6 }, (_, i) => {
    const date = new Date(y, m - 1 - (5 - i), 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const value = rows.filter((r) => r.session_date.startsWith(key)).reduce((s, r) => s + r.minutes, 0)
    const label = date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
    return { label, value, tooltip: `${label}: ${fmtMinutes(value)}` }
  })
}

function AreaBreakdown({ sessions }: { sessions: { subject_id: string; minutes: number }[] }) {
  const { content } = useGame()
  const total = sessions.reduce((s, r) => s + r.minutes, 0)
  if (!total) return <p className="text-sm text-fog">Registre sessões de estudo para ver a distribuição por área.</p>
  const rows = content.subjects
    .map((s) => ({ s, minutes: sessions.filter((r) => r.subject_id === s.id).reduce((a, r) => a + r.minutes, 0) }))
    .sort((a, b) => b.minutes - a.minutes)
  return (
    <div className="space-y-3">
      {rows.map(({ s, minutes }) => (
        <div key={s.id} className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-sm">{s.name}</span>
          <ProgressBar value={(minutes / total) * 100} tone="custom" color={s.color} height={8} className="flex-1" />
          <span className="w-16 text-right text-xs tabular-nums text-mist">{fmtMinutes(minutes)}</span>
        </div>
      ))}
    </div>
  )
}

/** First step of SMART REVIEW: the skills missed most often in exams. */
function SmartReview({ skills }: { skills: string[] }) {
  const counts = skills.reduce<Record<string, number>>((acc, s) => ({ ...acc, [s]: (acc[s] ?? 0) + 1 }), {})
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3)
  return (
    <section className="panel p-5">
      <SectionTitle eyebrow="🧠 Smart Review" title="O que merece reforço" />
      {top.length ? (
        <ul className="space-y-2">
          {top.map(([skill, n]) => (
            <li key={skill} className="flex items-center gap-3 rounded-xl bg-void/40 p-3 ring-1 ring-white/5">
              <Brain size={18} className="text-arcane-light" />
              <span className="flex-1 text-sm"><span className="font-semibold">{skill}</span> precisa de reforço</span>
              <span className="text-xs text-fog">{n} {n === 1 ? 'erro' : 'erros'} em provas</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-fog">Assim que você fizer provas, o reino aponta aqui as habilidades que ainda não estão dominadas.</p>
      )}
    </section>
  )
}
