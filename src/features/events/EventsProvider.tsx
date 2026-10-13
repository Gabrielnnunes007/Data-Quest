import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import type { GameEvent } from '@/types/events'
import { ToastStack, type Toast } from './ToastStack'
import { LevelUpOverlay } from './LevelUpOverlay'
import { BossDefeatedOverlay } from './BossDefeatedOverlay'

type Overlay =
  | { kind: 'level_up'; event: Extract<GameEvent, { type: 'level_up' }> }
  | { kind: 'boss_defeated'; event: Extract<GameEvent, { type: 'boss_defeated' }>; related: GameEvent[] }

interface EventsContextValue {
  emit: (events: GameEvent[]) => void
  notify: (toast: Omit<Toast, 'id'>) => void
}

const EventsContext = createContext<EventsContextValue | null>(null)

/** Turns engine events into toasts and full-screen celebrations. */
export function EventsProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [overlays, setOverlays] = useState<Overlay[]>([])
  const seq = useRef(0)

  const notify = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = ++seq.current
    setToasts((list) => [...list.slice(-4), { ...toast, id }])
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), toast.duration ?? 4200)
  }, [])

  const emit = useCallback((events: GameEvent[]) => {
    if (!events.length) return
    const queued: Overlay[] = []
    const xp = events.filter((e) => e.type === 'xp').reduce((s, e) => s + (e.type === 'xp' ? e.amount : 0), 0)
    const coins = events.filter((e) => e.type === 'coins').reduce((s, e) => s + (e.type === 'coins' ? e.amount : 0), 0)
    const boosted = events.some((e) => e.type === 'xp' && e.boosted)

    const bossDefeated = events.find((e) => e.type === 'boss_defeated')
    if (bossDefeated?.type === 'boss_defeated') queued.push({ kind: 'boss_defeated', event: bossDefeated, related: events })

    for (const e of events) {
      switch (e.type) {
        case 'achievement':
          if (!bossDefeated) notify({ tone: 'gold', icon: e.icon, title: 'Conquista desbloqueada', text: e.name, duration: 6000 })
          break
        case 'stage_unlocked':
          if (!bossDefeated) notify({ tone: 'arcane', icon: 'unlock', title: 'Nova área revelada', text: `${e.name} · ${e.subtitle}`, duration: 6000 })
          break
        case 'exam_unlocked':
          notify({ tone: 'arcane', icon: 'scroll', title: 'Modo Prova liberado', text: 'Você completou todas as missões da fase.' })
          break
        case 'boss_unlocked':
          notify({ tone: 'blood', icon: 'skull', title: 'Boss desbloqueado', text: e.name ? `${e.name} aguarda você.` : 'Um guardião aguarda você.', duration: 6000 })
          break
        case 'mission_completed':
          notify({ tone: 'life', icon: 'target', title: 'Missão concluída', text: e.title })
          break
        case 'daily_minimum':
          notify({ tone: 'life', icon: 'bolt', title: 'Mínimo diário cumprido', text: 'Consistência vence intensidade.' })
          break
        case 'streak':
          if (e.status === 'extended') notify({ tone: 'ember', icon: 'flame', title: `${e.current} ${e.current === 1 ? 'dia' : 'dias'} de sequência`, text: 'Continue amanhã para manter a chama.' })
          if (e.status === 'preserved') notify({ tone: 'ember', icon: 'shield', title: 'Sequência preservada', text: e.shields_used ? 'Um Streak Shield protegeu sua chama.' : 'Um dia perdido foi perdoado. A jornada continua.', duration: 6000 })
          if (e.status === 'restarted') notify({ tone: 'arcane', icon: 'flame', title: 'Nova sequência iniciada', text: `Todo o seu XP e progresso continuam aqui. Sua melhor marca segue registrada.`, duration: 6500 })
          break
        case 'recovery_quest':
          notify({ tone: 'arcane', icon: 'shield', title: 'Recovery Quest criada', text: `Reforce: ${e.skill}. Depois, volte para a batalha.`, duration: 6500 })
          break
        case 'recovery_progress':
          notify({ tone: 'arcane', icon: 'target', title: 'Recovery Quest', text: `${e.title}: ${e.progress}/${e.required}` })
          break
        case 'recovery_completed':
          notify({ tone: 'gold', icon: 'bulb', title: 'Recovery Quest concluída', text: '+1 Hint Token. Você está pronto para tentar de novo.', duration: 6000 })
          break
        case 'item':
          notify({ tone: 'gold', icon: 'gift', title: 'Item recebido', text: `${e.name} ×${e.quantity}` })
          break
        case 'reward_redeemed':
          notify({ tone: 'gold', icon: 'gift', title: 'Recompensa resgatada', text: `${e.name}. Aproveite, você mereceu!`, duration: 6000 })
          break
        case 'memory_defeated':
          notify(e.kind === 'gate'
            ? { tone: 'gold', icon: 'gate', title: 'Portão da Memória vencido', text: 'As missões da fase estão abertas.', duration: 6000 }
            : { tone: 'gold', icon: 'skull', title: 'Chefe da Memória derrotado', text: 'O que você aprendeu continua firme.', duration: 6000 })
          break
        case 'dungeon_cleared':
          notify({ tone: 'gold', icon: 'skull', title: 'Masmorra concluída', text: e.first ? 'Primeira travessia: a recompensa é sua.' : 'Mais uma travessia vencida.', duration: 6000 })
          break
        case 'dungeon_retreat':
          notify({ tone: 'ember', icon: 'flame', title: 'As tochas se apagaram', text: 'Você recuou sem perder nada. Tente de novo quando quiser.', duration: 6000 })
          break
        case 'level_up':
          queued.push({ kind: 'level_up', event: e })
          break
      }
    }

    if (xp > 0 || coins !== 0) {
      notify({ tone: 'xp', xp, coins, boosted, title: '', text: '' })
    }
    if (queued.length) setOverlays((list) => [...list, ...queued])
  }, [notify])

  const closeOverlay = useCallback(() => setOverlays((list) => list.slice(1)), [])
  const value = useMemo(() => ({ emit, notify }), [emit, notify])
  const current = overlays[0]

  return (
    <EventsContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} onDismiss={(id) => setToasts((l) => l.filter((t) => t.id !== id))} />
      {current?.kind === 'level_up' && <LevelUpOverlay event={current.event} onClose={closeOverlay} />}
      {current?.kind === 'boss_defeated' && <BossDefeatedOverlay event={current.event} related={current.related} onClose={closeOverlay} />}
    </EventsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGameEvents(): EventsContextValue {
  const ctx = useContext(EventsContext)
  if (!ctx) throw new Error('useGameEvents must be used inside <EventsProvider>')
  return ctx
}
