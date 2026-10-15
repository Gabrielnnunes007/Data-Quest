/**
 * The 3D hero, built from the KayKit Adventurers pack (Kay Lousberg, CC0, see
 * assets/LICENSE-KayKit.txt). All characters of the pack share one skeleton,
 * and every hat, helmet, cape, shield and weapon is a rigid part hanging from
 * a named bone, so any part fits any body and any animation fits any body.
 *
 * Plain Three.js with no React, so it can be tested on its own. Equipment is
 * cosmetic (decision D8): the stage only draws what it is given; ownership and
 * slots are validated by the server (equip_item).
 */
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { C, RARITY, createViewport, disposeObject, glowMat, sanitize, standOnPlatform, type GearRarity, type Track } from './viewport'

export { WebGLUnavailableError, type GearRarity } from './viewport'

export type GearSlot = 'arma' | 'armadura' | 'botas' | 'anel' | 'amuleto' | 'reliquia'
export type WeaponShape = 'sword' | 'greatsword' | 'axe' | 'greataxe' | 'dagger' | 'staff'
export type ArmorShape = 'tunic' | 'plate' | 'mantle' | 'regal'
export type RelicShape = 'crystal' | 'tome'

/** One equipped piece, already translated from the inventory item. */
export type GearPiece =
  | { slot: 'arma'; shape: WeaponShape; rarity: GearRarity }
  | { slot: 'armadura'; shape: ArmorShape; rarity: GearRarity }
  | { slot: 'botas'; rarity: GearRarity }
  | { slot: 'anel'; rarity: GearRarity }
  | { slot: 'amuleto'; rarity: GearRarity }
  | { slot: 'reliquia'; shape: RelicShape; rarity: GearRarity }

/** The player's class (profiles.avatar) picks the body. */
export type BodyKey = 'warrior' | 'mage' | 'rogue' | 'ranger' | 'scholar'
export type PartLibrary = 'knight' | 'barbarian' | 'mage' | 'rogue'

/** Standing poses, unlocked by level. Idle ships with every body; the rest come from one shared file. */
export type PoseKey = 'idle' | 'guard' | 'ready' | 'cast' | 'rest'
export const POSES: { key: PoseKey; label: string; minLevel: number; clip: string }[] = [
  { key: 'idle', label: 'Descanso', minLevel: 1, clip: 'Idle' },
  { key: 'guard', label: 'Guarda', minLevel: 5, clip: 'Blocking' },
  { key: 'ready', label: 'Prontidão', minLevel: 10, clip: '2H_Melee_Idle' },
  { key: 'cast', label: 'Conjuração', minLevel: 15, clip: 'Spellcasting' },
  { key: 'rest', label: 'Meditação', minLevel: 20, clip: 'Sit_Floor_Idle' },
]

export interface StageAssets {
  bodies: Record<BodyKey, string>
  parts: Record<PartLibrary, string>
  poses: string
}

export interface CharacterStage {
  setGear(pieces: GearPiece[]): void
  setPose(pose: PoseKey): void
  cheer(): void
  resetView(): void
  rotateBy(radians: number): void
  zoomBy(factor: number): void
  dispose(): void
}

/** Which part lives in which library file. */
const PART_LIBRARY: Record<string, PartLibrary> = {
  '1H_Sword': 'knight', '2H_Sword': 'knight', Knight_Helmet: 'knight', Knight_Cape: 'knight',
  '1H_Axe': 'barbarian', '2H_Axe': 'barbarian', Barbarian_Hat: 'barbarian', Barbarian_Cape: 'barbarian',
  '2H_Staff': 'mage', '1H_Wand': 'mage', Mage_Hat: 'mage', Mage_Cape: 'mage', Spellbook: 'mage',
  Knife: 'rogue', Rogue_Cape: 'rogue',
}

const WEAPON_PART: Record<WeaponShape, string> = {
  sword: '1H_Sword', greatsword: '2H_Sword', axe: '1H_Axe', greataxe: '2H_Axe', dagger: 'Knife', staff: '2H_Staff',
}

/** Each armour has its own look: a light cape, knight plate, mage robes or a fur mantle. */
const ARMOR_PARTS: Record<ArmorShape, string[]> = {
  tunic: ['Rogue_Cape'],
  plate: ['Knight_Helmet', 'Knight_Cape'],
  mantle: ['Mage_Hat', 'Mage_Cape'],
  regal: ['Barbarian_Hat', 'Barbarian_Cape'],
}
const HEAD_PARTS = new Set(['Knight_Helmet', 'Mage_Hat', 'Barbarian_Hat'])

/** The scholar is the bearded body holding the mage's book; the others keep the off-hand of their file. */
const BODY_EXTRA: Partial<Record<BodyKey, string[]>> = { scholar: ['Spellbook'] }
/** The hooded body already wears its hood: a hat or helmet would go through it. */
const HOODED = new Set<BodyKey>(['ranger'])

const RARITY_RANK: Record<GearRarity, number> = { common: 0, rare: 1, epic: 2, legendary: 3 }

export function createCharacterStage(
  host: HTMLElement,
  assets: StageAssets,
  options: {
    body?: BodyKey
    pose?: PoseKey
    reducedMotion?: boolean
    /** Orbit and zoom with the pointer (off for the small home view, which is a link). */
    interactive?: boolean
    /** Width to keep in frame; smaller frames the hero tighter. */
    halfWidth?: number
    /** Play the cheer animation when the equipment changes (never on the first look). */
    celebrate?: boolean
    onReady?: () => void
    onError?: (err: unknown) => void
    onContextLost?: () => void
  } = {},
): CharacterStage {
  const view = createViewport(host, {
    reducedMotion: options.reducedMotion,
    interactive: options.interactive,
    halfWidth: options.halfWidth,
    label: options.interactive === false ? 'Seu personagem em 3D.' : 'Personagem em 3D. Arraste para girar e use a roda ou dois dedos para aproximar.',
    onContextLost: options.onContextLost,
  })

  const body: BodyKey = options.body ?? 'warrior'
  const library = new PartLibraryLoader(assets, view.track)
  let hero: Hero | null = null
  let disposed = false
  let wanted: GearPiece[] = []
  let wantedPose: PoseKey = options.pose ?? 'idle'
  let shownKey: string | null = null
  let ticket = 0
  let poseTicket = 0
  const fail = (err: unknown) => { if (!disposed) options.onError?.(err) }

  async function show(pieces: GearPiece[]) {
    if (!hero) return
    const mine = ++ticket
    const needed = new Set(partsFor(pieces, body).map((n) => PART_LIBRARY[n]))
    await Promise.all([...needed].map((l) => library.get(l)))
    // A newer change (or unmount) arrived while the parts were loading.
    if (disposed || mine !== ticket || !hero) return
    const key = JSON.stringify(pieces)
    const changed = shownKey !== null && shownKey !== key
    applyGear(hero, pieces, library)
    view.setAura(bestRarity(pieces))
    shownKey = key
    if (changed && options.celebrate !== false && !options.reducedMotion) hero.cheer()
    view.requestRender()
  }

  async function pose(p: PoseKey) {
    if (!hero) return
    const mine = ++poseTicket
    const def = POSES.find((x) => x.key === p) ?? POSES[0]
    const clip = p === 'idle' ? hero.idleClip : (await library.poses()).find((a) => a.name === def.clip) ?? null
    if (disposed || mine !== poseTicket || !hero || !clip) return
    hero.setBase(clip)
    // With reduced motion nothing animates: settle the new pose at once.
    if (options.reducedMotion) hero.mixer.update(1)
    view.requestRender()
  }

  loadBody(assets.bodies[body], body, library, view.track)
    .then(async (h) => {
      if (disposed) { disposeObject(h.root); return }
      hero = h
      view.scene.add(h.root)
      h.place()
      view.onFrame((dt) => { h.mixer.update(dt); h.spinRelic(dt) })
      await Promise.all([show(wanted), pose(wantedPose)])
      if (!disposed) options.onReady?.()
    })
    .catch(fail)

  return {
    setGear(pieces) {
      wanted = pieces
      show(pieces).catch(fail)
    },
    setPose(p) {
      wantedPose = p
      pose(p).catch(fail)
    },
    cheer() {
      if (hero && !options.reducedMotion) hero.cheer()
    },
    resetView: view.resetView,
    rotateBy: view.rotateBy,
    zoomBy: view.zoomBy,
    dispose() {
      if (disposed) return
      disposed = true
      if (hero) {
        hero.mixer.stopAllAction()
        hero.gearOwned.forEach((x) => x.dispose())
        hero.base.forEach((m) => (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose()))
      }
      library.dispose()
      view.dispose()
    },
  }
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

/** Loads each part file (and the poses file) once, on demand, and hands out copies of its parts. */
class PartLibraryLoader {
  private files = new Map<PartLibrary, Promise<GLTF>>()
  private loaded = new Map<PartLibrary, GLTF>()
  private poseFile: Promise<GLTF> | null = null
  private loader = new GLTFLoader()
  private assets: StageAssets
  private track: Track

  constructor(assets: StageAssets, track: Track) {
    this.assets = assets
    this.track = track
  }

  get(lib: PartLibrary): Promise<GLTF> {
    let p = this.files.get(lib)
    if (!p) {
      p = this.loader.loadAsync(this.assets.parts[lib]).then((g) => {
        g.scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
          if (m?.map) this.track(m.map)
        })
        this.loaded.set(lib, g)
        return g
      })
      // A failed file can be retried on the next change.
      p.catch(() => this.files.delete(lib))
      this.files.set(lib, p)
    }
    return p
  }

  async poses(): Promise<THREE.AnimationClip[]> {
    if (!this.poseFile) {
      this.poseFile = this.loader.loadAsync(this.assets.poses)
      this.poseFile.catch(() => { this.poseFile = null })
    }
    return (await this.poseFile).animations
  }

  /** A copy of a loaded part, with the name of the bone it hangs from (its offset is kept). */
  part(name: string): { mesh: THREE.Mesh; bone: string } | null {
    const g = this.loaded.get(PART_LIBRARY[name])
    const src = g?.scene.getObjectByName(sanitize(name))
    if (!(src instanceof THREE.Mesh) || !src.parent) return null
    return { mesh: src.clone(false), bone: src.parent.name }
  }

  dispose() {
    this.loaded.forEach((g) => disposeObject(g.scene))
    this.loaded.clear()
    this.files.clear()
  }
}

interface Hero {
  root: THREE.Group
  mixer: THREE.AnimationMixer
  idleClip: THREE.AnimationClip | null
  hooded: boolean
  /** Loops `clip` as the standing pose (Idle by default). */
  setBase(clip: THREE.AnimationClip): void
  cheer(): void
  /** The body's own materials, so a tint can always be undone. */
  base: Map<THREE.Mesh, THREE.Material | THREE.Material[]>
  legs: THREE.Mesh[]
  bone(name: string): THREE.Object3D
  /** Parts added for the current gear. */
  attached: THREE.Object3D[]
  slots: Record<'ring' | 'amulet' | 'relic', THREE.Group>
  /** Materials and geometry made for the current gear, freed on the next change. */
  gearOwned: Set<THREE.Material | THREE.BufferGeometry>
  place(): void
  spinRelic(dt: number): void
}

async function loadBody(url: string, body: BodyKey, library: PartLibraryLoader, track: Track): Promise<Hero> {
  const extras = BODY_EXTRA[body] ?? []
  const [gltf] = await Promise.all([
    new GLTFLoader().loadAsync(url),
    ...[...new Set(extras.map((n) => PART_LIBRARY[n]))].map((l) => library.get(l)),
  ])
  const root = new THREE.Group()
  const model = gltf.scene
  root.add(model)

  const base = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
  const legs: THREE.Mesh[] = []
  model.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      base.set(o, o.material)
      const m = o.material as THREE.MeshStandardMaterial
      if (m.map) track(m.map)
      if (/_Leg(Left|Right)$/.test(o.name)) legs.push(o)
    }
  })
  const bone = (name: string) => {
    const o = model.getObjectByName(sanitize(name))
    if (!o) throw new Error(`O modelo não tem o osso ${name}`)
    return o
  }

  // The scholar holds the mage's book in the off hand (before measuring: it is part of the look).
  for (const name of extras) {
    const part = library.part(name)
    if (part) bone(part.bone).add(part.mesh)
  }
  standOnPlatform(model)

  // A looping base pose; Cheer plays once on a gear change and fades back to it.
  const mixer = new THREE.AnimationMixer(model)
  const clip = (n: string) => gltf.animations.find((a) => a.name === n) ?? null
  const idleClip = clip('Idle')
  const cheerClip = clip('Cheer')
  let baseAction: THREE.AnimationAction | null = idleClip ? mixer.clipAction(idleClip) : null
  baseAction?.play()
  const cheerAction = cheerClip ? mixer.clipAction(cheerClip) : null
  if (cheerAction) {
    cheerAction.setLoop(THREE.LoopOnce, 1)
    cheerAction.clampWhenFinished = true
  }
  mixer.addEventListener('finished', (e) => {
    if (e.action === cheerAction && baseAction && cheerAction) {
      baseAction.reset().play()
      baseAction.crossFadeFrom(cheerAction, 0.35, false)
    }
  })
  mixer.update(0.6)

  const slots = { ring: new THREE.Group(), amulet: new THREE.Group(), relic: new THREE.Group() }
  root.add(slots.relic)
  slots.relic.position.set(0.68, 1.5, -0.1)

  return {
    root, mixer, base, legs, bone, idleClip,
    hooded: HOODED.has(body),
    attached: [],
    slots,
    gearOwned: new Set(),
    setBase(next) {
      const action = mixer.clipAction(next)
      if (action === baseAction) return
      action.reset().play()
      if (baseAction) action.crossFadeFrom(baseAction, 0.4, false)
      baseAction = action
    },
    cheer() {
      if (!cheerAction || !baseAction) return
      cheerAction.reset().play()
      cheerAction.crossFadeFrom(baseAction, 0.2, false)
    },
    // The ring and the amulet hang from bones so they follow the animation.
    place() {
      root.updateMatrixWorld(true)
      const wrist = bone('wrist.r')
      attachAtWorld(wrist, slots.ring, worldOf(wrist))
      const chest = bone('chest')
      const c = worldOf(chest)
      attachAtWorld(chest, slots.amulet, new THREE.Vector3(c.x, c.y + 0.08, c.z + 0.27))
    },
    spinRelic(dt) { slots.relic.rotation.y += dt * 0.8 },
  }
}

function worldOf(o: THREE.Object3D): THREE.Vector3 {
  return o.getWorldPosition(new THREE.Vector3())
}

/** Parents `obj` to `bone` but keeps it upright, unscaled and at `world`. */
function attachAtWorld(bone: THREE.Object3D, obj: THREE.Object3D, world: THREE.Vector3) {
  bone.add(obj)
  obj.position.copy(bone.worldToLocal(world.clone()))
  obj.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert())
  const s = bone.getWorldScale(new THREE.Vector3())
  obj.scale.set(1 / s.x, 1 / s.y, 1 / s.z)
}

// ---------------------------------------------------------------------------
// Gear
// ---------------------------------------------------------------------------

/** The part names a set of pieces needs on this body. */
function partsFor(pieces: GearPiece[], body: BodyKey): string[] {
  const names: string[] = []
  for (const p of pieces) {
    if (p.slot === 'arma') names.push(WEAPON_PART[p.shape])
    if (p.slot === 'armadura') names.push(...ARMOR_PARTS[p.shape].filter((n) => !(HOODED.has(body) && HEAD_PARTS.has(n))))
  }
  return names
}

function bestRarity(pieces: GearPiece[]): GearRarity | null {
  let best: GearRarity | null = null
  for (const p of pieces) if (!best || RARITY_RANK[p.rarity] > RARITY_RANK[best]) best = p.rarity
  return best
}

/** A copy of a part's material, tinted and glowing in the rarity colour. */
function tinted(source: THREE.Material, rarity: GearRarity, track: <T extends THREE.Material>(x: T) => T): THREE.Material {
  const r = RARITY[rarity]
  const m = track((source as THREE.MeshStandardMaterial).clone())
  if (r.tint > 0) m.color.lerp(new THREE.Color(r.color), r.tint)
  m.emissive = new THREE.Color(r.color)
  m.emissiveIntensity = r.glow
  return m
}

function applyGear(hero: Hero, pieces: GearPiece[], library: PartLibraryLoader) {
  // Back to the bare body.
  hero.base.forEach((mat, mesh) => { mesh.material = mat })
  hero.gearOwned.forEach((x) => x.dispose())
  hero.gearOwned.clear()
  for (const o of hero.attached) o.removeFromParent()
  hero.attached = []
  Object.values(hero.slots).forEach((g) => { for (const c of [...g.children]) g.remove(c) })
  const track = <T extends THREE.Material | THREE.BufferGeometry>(x: T): T => { hero.gearOwned.add(x); return x }

  const rarityOf = new Map<string, GearRarity>()
  for (const p of pieces) {
    if (p.slot === 'arma') rarityOf.set(WEAPON_PART[p.shape], p.rarity)
    if (p.slot === 'armadura') for (const n of ARMOR_PARTS[p.shape]) rarityOf.set(n, p.rarity)
  }
  for (const p of pieces) {
    const names = p.slot === 'arma' ? [WEAPON_PART[p.shape]] : p.slot === 'armadura' ? ARMOR_PARTS[p.shape] : []
    for (const name of names) {
      if (hero.hooded && HEAD_PARTS.has(name)) continue
      const part = library.part(name)
      if (!part) continue
      part.mesh.material = tinted(part.mesh.material as THREE.Material, rarityOf.get(name) ?? 'common', track)
      hero.bone(part.bone).add(part.mesh)
      hero.attached.push(part.mesh)
    }
    switch (p.slot) {
      case 'botas':
        for (const leg of hero.legs) leg.material = tinted(hero.base.get(leg) as THREE.Material, p.rarity, track)
        break
      case 'anel': hero.slots.ring.add(buildRing(p.rarity, track)); break
      case 'amuleto': hero.slots.amulet.add(buildAmulet(p.rarity, track)); break
      case 'reliquia': hero.slots.relic.add(buildRelic(p.shape, p.rarity, track)); break
      default: break
    }
  }
}

// Jewels and relics are small primitives: the pack has none, and they read well at this size.
type GearTrack = <T extends THREE.Material | THREE.BufferGeometry>(x: T) => T

function buildRing(rarity: GearRarity, track: GearTrack): THREE.Group {
  const g = new THREE.Group()
  const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.075, 0.016, 6, 20)), glowMat(C.steel, 0.1, track))
  band.rotation.x = Math.PI / 2
  g.add(band)
  const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.03)), glowMat(RARITY[rarity].color, Math.max(0.6, RARITY[rarity].glow * 3), track))
  gem.position.set(0, 0, 0.085)
  g.add(gem)
  return g
}

function buildAmulet(rarity: GearRarity, track: GearTrack): THREE.Group {
  const g = new THREE.Group()
  const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.06)), glowMat(RARITY[rarity].color, Math.max(0.7, RARITY[rarity].glow * 3), track))
  gem.scale.y = 1.35
  g.add(gem)
  g.add(new THREE.Mesh(track(new THREE.TorusGeometry(0.07, 0.012, 4, 16)), glowMat(C.steel, 0.1, track)))
  return g
}

/** The relic floats beside the hero, like a familiar, and turns slowly. */
function buildRelic(shape: RelicShape, rarity: GearRarity, track: GearTrack): THREE.Group {
  const g = new THREE.Group()
  const glow = glowMat(RARITY[rarity].color, Math.max(0.8, RARITY[rarity].glow * 3), track)
  if (shape === 'tome') {
    g.add(new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.2, 0.05)), glowMat('#3b1f4f', 0, track)))
    const pages = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.18, 0.052)), glowMat('#e9e2cf', 0, track))
    pages.position.x = 0.012
    g.add(pages)
    const sigil = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.03)), glow)
    sigil.position.z = 0.04
    g.add(sigil)
  } else {
    const crystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.08)), glow)
    crystal.scale.y = 1.6
    g.add(crystal)
  }
  const halo = new THREE.Mesh(track(new THREE.TorusGeometry(0.13, 0.006, 4, 32)), glowMat(C.electric, 1, track))
  halo.rotation.x = Math.PI / 2
  halo.position.y = -0.17
  g.add(halo)
  return g
}
