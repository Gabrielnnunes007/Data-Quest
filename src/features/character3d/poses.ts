import { useCallback, useEffect, useState } from 'react'

/**
 * Standing poses of the hero, unlocked by level. Idle ships with every body;
 * the rest come from one shared animation file (assets/anims-poses.glb).
 * No Three.js here, so screens can list poses without loading the 3D chunk.
 */
export type PoseKey = 'idle' | 'guard' | 'ready' | 'cast' | 'rest'

export const POSES: { key: PoseKey; label: string; minLevel: number; clip: string }[] = [
  { key: 'idle', label: 'Descanso', minLevel: 1, clip: 'Idle' },
  { key: 'guard', label: 'Guarda', minLevel: 5, clip: 'Blocking' },
  { key: 'ready', label: 'Prontidão', minLevel: 10, clip: '2H_Melee_Idle' },
  { key: 'cast', label: 'Conjuração', minLevel: 15, clip: 'Spellcasting' },
  { key: 'rest', label: 'Meditação', minLevel: 20, clip: 'Sit_Floor_Idle' },
]

const key = (userId: string) => `dq:pose:${userId}`
const EVENT = 'dq:pose-changed'

function read(userId: string): PoseKey {
  try {
    const v = localStorage.getItem(key(userId))
    return POSES.some((p) => p.key === v) ? (v as PoseKey) : 'idle'
  } catch {
    return 'idle'
  }
}

/**
 * The pose the player chose, remembered on this device (it is only a look,
 * so it does not need the database). A pose above the player's level falls
 * back to Idle, so a lower level never shows a locked pose.
 */
export function usePose(userId: string, level: number): [PoseKey, (p: PoseKey) => void] {
  const [pose, setPoseState] = useState<PoseKey>(() => read(userId))
  useEffect(() => {
    const sync = () => setPoseState(read(userId))
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [userId])
  const setPose = useCallback((p: PoseKey) => {
    try { localStorage.setItem(key(userId), p) } catch { /* storage blocked: only this screen changes */ }
    setPoseState(p)
    window.dispatchEvent(new Event(EVENT))
  }, [userId])
  const allowed = POSES.find((p) => p.key === pose)
  return [allowed && allowed.minLevel <= level ? pose : 'idle', setPose]
}
