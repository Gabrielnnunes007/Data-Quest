import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Backpack, Crown, LogOut, ScrollText, Store, Trophy } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthProvider'
import { useGame } from '@/features/game/GameProvider'
import { updateProfile } from '@/services/player'
import { Avatar, AVATAR_KEYS, avatarLabel } from '@/components/art/Emblems'
import { EquipmentPanel } from '@/features/equipment/EquipmentPanel'
import { CharacterShowcase } from '@/features/character3d/CharacterShowcase'
import { bestRarity, RARITY_CLASS } from '@/lib/equipment'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Spinner } from '@/components/ui/Misc'
import { hasLegendTitle, LEGEND_TITLE, levelProgress, nextTitle, titleForLevel } from '@/lib/game'
import { cx, fmt, fmtDate } from '@/utils/format'

const TIMEZONES = ['America/Sao_Paulo', 'America/Manaus', 'America/Fortaleza', 'America/Noronha', 'America/Rio_Branco', 'Europe/Lisbon', 'UTC']

export default function ProfilePage() {
  const { player, content, refresh } = useGame()
  const { signOut, session } = useAuth()
  const { profile } = player
  const [name, setName] = useState(profile.display_name)
  const [avatar, setAvatar] = useState(profile.avatar)
  const [timezone, setTimezone] = useState(profile.timezone)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const progress = levelProgress(profile.xp_total, profile.level)
  const title = titleForLevel(content.titles, profile.level)
  const upcoming = nextTitle(content.titles, profile.level)
  const legend = hasLegendTitle(player)
  const frame = bestRarity(Object.values(player.equipment).map((id) => content.items.find((i) => i.id === id)))

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setSaved(false)
    setSaveError(null)
    try {
      await updateProfile(profile.id, { display_name: name.trim() || profile.display_name, avatar, timezone })
      await refresh()
      setSaved(true)
    } catch (err) {
      // e.g. the time zone can only change once every few days.
      setSaveError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <section className="panel overflow-hidden p-6">
        <div className="pointer-events-none absolute -left-16 -top-20 size-64 rounded-full bg-violet/20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <span className={cx('rounded-full p-1 ring-4', frame ? RARITY_CLASS[frame].ring : 'ring-transparent')}><Avatar avatar={profile.avatar} size={112} /></span>
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-gold">{legend ? LEGEND_TITLE.name : title?.name}</p>
            <h1 className="title-display text-3xl font-extrabold">{profile.display_name}</h1>
            <p className="text-sm text-mist">{avatarLabel(profile.avatar)} · Nível {profile.level} · na jornada desde {fmtDate(profile.created_at, { month: 'long', year: 'numeric' })}</p>
            <div className="mt-3 max-w-md">
              <div className="mb-1 flex justify-between text-xs text-mist"><span>{fmt(progress.current)} / {fmt(progress.needed)} XP</span><span>Nível {profile.level + 1}</span></div>
              <ProgressBar value={progress.pct} height={10} shimmer />
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <CharacterShowcase />
        <EquipmentPanel />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.2fr]">
        <section className="panel p-5">
          <p className="eyebrow mb-3">Títulos</p>
          <ol className="space-y-2">
            {content.titles.map((t) => {
              const unlocked = profile.level >= t.min_level
              return (
                <li key={t.id} className={cx('flex items-center gap-3 rounded-xl p-3 ring-1', !legend && t.id === title?.id ? 'bg-gold/10 ring-gold/50' : unlocked ? 'bg-void/40 ring-white/10' : 'bg-void/20 ring-white/5 opacity-50')}>
                  <Crown size={16} className={unlocked ? 'text-gold' : 'text-fog'} />
                  <span className="flex-1 font-semibold">{t.name}</span>
                  <span className="text-xs text-fog">Nível {t.min_level}</span>
                </li>
              )
            })}
            <li className={cx('flex items-center gap-3 rounded-xl p-3 ring-1', legend ? 'bg-blood/15 ring-blood/60' : 'bg-void/20 ring-white/5 opacity-50')}>
              <Crown size={16} className={legend ? 'text-blood' : 'text-fog'} />
              <span className="flex-1 font-semibold">{LEGEND_TITLE.name}</span>
              <span className="text-xs text-fog">Vença os 7 Pesadelos</span>
            </li>
          </ol>
          {upcoming && <p className="mt-3 text-xs text-mist">Próximo título: <span className="text-gold">{upcoming.name}</span> no nível {upcoming.min_level}.</p>}
        </section>

        <section className="panel p-5">
          <p className="eyebrow mb-3">Personagem</p>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="label" htmlFor="p-name">Nome</label>
              <input id="p-name" className="input" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <p className="label">Classe</p>
              <div className="flex flex-wrap gap-3">
                {AVATAR_KEYS.map((k) => (
                  <button key={k} type="button" onClick={() => setAvatar(k)} className={cx('flex flex-col items-center gap-1 rounded-xl p-2 ring-1 transition', avatar === k ? 'bg-arcane/15 ring-arcane/60' : 'ring-transparent hover:bg-white/5')}>
                    <Avatar avatar={k} size={52} />
                    <span className="text-[11px] text-mist">{avatarLabel(k)}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="p-tz">Fuso horário (define o seu "dia" para a sequência)</label>
              <select id="p-tz" className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {TIMEZONES.map((tz) => <option key={tz}>{tz}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <button className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Salvar</button>
              {saved && <span className="text-sm text-life">Salvo!</span>}
              {saveError && <span className="text-sm text-ember">{saveError}</span>}
            </div>
          </form>
        </section>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:hidden">
        {[
          { to: '/conquistas', label: 'Conquistas', icon: Trophy },
          { to: '/inventario', label: 'Inventário', icon: Backpack },
          { to: '/loja', label: 'Loja', icon: Store },
          { to: '/historico', label: 'Histórico', icon: ScrollText },
        ].map(({ to, label, icon: I }) => (
          <Link key={to} to={to} className="panel panel-interactive flex flex-col items-center gap-2 p-4 text-sm font-semibold">
            <I size={20} className="text-arcane-light" /> {label}
          </Link>
        ))}
      </section>

      <section className="panel flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="text-sm text-mist">Conectado como <span className="text-ink">{session?.user.email}</span></p>
        <button className="btn btn-ghost" onClick={() => void signOut()}><LogOut size={15} /> Sair</button>
      </section>
    </div>
  )
}
