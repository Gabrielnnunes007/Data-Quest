/**
 * The monster of a dungeon room: a skeleton from the KayKit Skeletons pack
 * (Kay Lousberg, CC0, see assets/LICENSE-KayKit-Skeletons.txt). Same skeleton
 * as the heroes, so its weapons hang from the same handslot bones.
 *
 * The monster only reacts: it rises when the room opens, strikes when an
 * answer is wrong, flinches on a right one and falls when the room is won.
 * The server decides all of that; this is decoration.
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { C, createViewport, disposeObject, sanitize, standOnPlatform } from './viewport'

export type MonsterKind = 'minion' | 'rogue' | 'warrior' | 'mage'
export type MonsterGear = 'axe' | 'blade' | 'staff' | 'shield'
export type MonsterMove = 'strike' | 'flinch' | 'fall'

export interface MonsterAssets {
  bodies: Record<MonsterKind, string>
  gear: Record<MonsterGear, string>
  anims: string
}

export interface MonsterStage {
  play(move: MonsterMove): void
  dispose(): void
}

/** What each skeleton holds: [right hand, left hand]. */
const LOADOUT: Record<MonsterKind, [MonsterGear | null, MonsterGear | null]> = {
  minion: [null, null],
  rogue: ['blade', null],
  warrior: ['axe', 'shield'],
  mage: ['staff', null],
}

const CLIP: Record<MonsterMove | 'idle' | 'spawn', string> = {
  idle: 'Idle', spawn: 'Spawn_Ground', strike: '1H_Melee_Attack_Chop', flinch: 'Hit_A', fall: 'Death_A',
}

export function createMonsterStage(
  host: HTMLElement,
  assets: MonsterAssets,
  kind: MonsterKind,
  options: { reducedMotion?: boolean; onReady?: () => void; onError?: (err: unknown) => void; onContextLost?: () => void } = {},
): MonsterStage {
  const view = createViewport(host, {
    reducedMotion: options.reducedMotion,
    interactive: false,
    halfWidth: 0.9,
    accent: C.ember,
    label: 'Monstro da sala, em 3D.',
    onContextLost: options.onContextLost,
  })
  let disposed = false
  let mixer: THREE.AnimationMixer | null = null
  const actions: Partial<Record<keyof typeof CLIP, THREE.AnimationAction>> = {}
  let fallen = false
  const pending: MonsterMove[] = []
  const loader = new GLTFLoader()
  const loaded: THREE.Object3D[] = []

  const [right, left] = LOADOUT[kind]
  const gearFiles = [right, left].filter((g): g is MonsterGear => !!g)
  Promise.all([
    loader.loadAsync(assets.bodies[kind]),
    loader.loadAsync(assets.anims),
    ...gearFiles.map((g) => loader.loadAsync(assets.gear[g])),
  ])
    .then(([body, anims, ...gear]) => {
      if (disposed) { [body, anims, ...gear].forEach((g) => disposeObject(g.scene)); return }
      const model = body.scene
      loaded.push(model, anims.scene, ...gear.map((g) => g.scene))
      // Weapons sit in the hands like the heroes' (the same offset as the Knight's sword).
      const hold = (g: THREE.Object3D, slot: string) => {
        const hand = model.getObjectByName(sanitize(slot))
        if (!hand) return
        g.position.set(0, 0.033, 0)
        g.quaternion.set(0, -1, 0, 0)
        hand.add(g)
      }
      let i = 0
      if (right) hold(gear[i++].scene, 'handslot.r')
      if (left) hold(gear[i++].scene, 'handslot.l')
      standOnPlatform(model)
      view.scene.add(model)

      mixer = new THREE.AnimationMixer(model)
      const m = mixer
      for (const [k, name] of Object.entries(CLIP) as [keyof typeof CLIP, string][]) {
        const clip = anims.animations.find((a) => a.name === name)
        if (clip) actions[k] = m.clipAction(clip)
      }
      for (const k of ['spawn', 'strike', 'flinch', 'fall'] as const) {
        const a = actions[k]
        if (a) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true }
      }
      // Back to Idle after a one-shot move, except after the fall.
      m.addEventListener('finished', (e) => {
        if (fallen || e.action === actions.fall) return
        const idle = actions.idle
        if (idle) { idle.reset().play(); idle.crossFadeFrom(e.action, 0.25, false) }
      })
      if (options.reducedMotion || !actions.spawn) {
        actions.idle?.play()
        m.update(0.5)
      } else {
        actions.spawn.play()
      }
      view.onFrame((dt) => m.update(dt))
      view.requestRender()
      for (const move of pending.splice(0)) play(move)
      options.onReady?.()
    })
    .catch((err) => { if (!disposed) options.onError?.(err) })

  function play(move: MonsterMove) {
    if (!mixer) { pending.push(move); return }
    if (fallen) return
    const next = actions[move]
    if (!next) return
    const current = Object.values(actions).find((a) => a && a !== next && a.isRunning())
    next.reset().play()
    if (current) next.crossFadeFrom(current, 0.15, false)
    if (move === 'fall') fallen = true
    // With reduced motion the loop does not run: jump to the end of the move.
    if (options.reducedMotion) mixer.update(next.getClip().duration)
    view.requestRender()
  }

  return {
    play,
    dispose() {
      if (disposed) return
      disposed = true
      mixer?.stopAllAction()
      loaded.forEach(disposeObject)
      view.dispose()
    },
  }
}
