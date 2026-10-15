/**
 * The 3D hero of the Personagem screen, built from the KayKit Adventurers pack
 * (Kay Lousberg, CC0, see assets/LICENSE-KayKit.txt). All four characters of
 * the pack share one skeleton, and every hat, helmet, cape, shield and weapon
 * is a rigid part hanging from a named bone, so any part fits any body.
 *
 * This module is plain Three.js with no React, so it can be tested on its own.
 * Equipment is cosmetic (decision D8): the stage only draws what it is given;
 * ownership and slots are validated by the server (equip_item).
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'

export type GearSlot = 'arma' | 'armadura' | 'botas' | 'anel' | 'amuleto' | 'reliquia'
export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary'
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

export interface StageAssets {
  bodies: Record<BodyKey, string>
  parts: Record<PartLibrary, string>
}

export interface CharacterStage {
  setGear(pieces: GearPiece[]): void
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

/** DataQuest palette (preto, azul-marinho, azul elétrico e roxo). */
const C = {
  void: '#05060B',
  navy: '#0C1630',
  electric: '#00D9FF',
  violet: '#A855F7',
  steel: '#b4bccb',
}

/** Rarity reads by glow and tint as well as colour (the UI also names it). */
const RARITY: Record<GearRarity, { color: string; tint: number; glow: number }> = {
  common: { color: '#b4bccb', tint: 0, glow: 0 },
  rare: { color: '#00D9FF', tint: 0.55, glow: 0.18 },
  epic: { color: '#A855F7', tint: 0.6, glow: 0.28 },
  legendary: { color: '#f5c542', tint: 0.6, glow: 0.3 },
}
const RARITY_RANK: Record<GearRarity, number> = { common: 0, rare: 1, epic: 2, legendary: 3 }

const HERO_HEIGHT = 1.7
const TARGET = new THREE.Vector3(0, 0.82, 0)

/** Thrown when WebGL cannot start; the caller shows the 2D portrait instead. */
export class WebGLUnavailableError extends Error {
  name = 'WebGLUnavailableError'
}

type Disposable = THREE.Material | THREE.BufferGeometry | THREE.Texture
type Track = <T extends Disposable>(x: T) => T

export function createCharacterStage(
  host: HTMLElement,
  assets: StageAssets,
  options: {
    body?: BodyKey
    reducedMotion?: boolean
    /** Play the cheer animation when the equipment changes (never on the first look). */
    celebrate?: boolean
    onReady?: () => void
    onError?: (err: unknown) => void
    onContextLost?: () => void
  } = {},
): CharacterStage {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' })
  } catch (err) {
    throw new WebGLUnavailableError(err instanceof Error ? err.message : String(err))
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.setClearColor(C.void)
  const canvas = renderer.domElement
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.setAttribute('aria-label', 'Personagem em 3D. Arraste para girar e use a roda ou dois dedos para aproximar.')
  canvas.setAttribute('role', 'img')
  host.appendChild(canvas)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(C.void, 7, 16)
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)

  // Light: a cool key, electric blue and violet rims from behind.
  scene.add(new THREE.HemisphereLight('#c9d4f0', C.void, 1.1))
  const key = new THREE.DirectionalLight('#EAF2FF', 2.3)
  key.position.set(2, 4, 3.5)
  scene.add(key)
  const fill = new THREE.DirectionalLight('#8491AF', 0.7)
  fill.position.set(-3, 2, 2)
  scene.add(fill)
  const rimBlue = new THREE.DirectionalLight(C.electric, 1.8)
  rimBlue.position.set(-3, 2.5, -3)
  scene.add(rimBlue)
  const rimViolet = new THREE.DirectionalLight(C.violet, 1.6)
  rimViolet.position.set(3, 1.6, -3.2)
  scene.add(rimViolet)

  const owned = new Set<Disposable>()
  const track: Track = (x) => { owned.add(x); return x }
  const platform = buildPlatform(track)
  scene.add(platform.group)

  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.enableDamping = !options.reducedMotion
  controls.dampingFactor = 0.08
  controls.rotateSpeed = 0.8
  controls.minPolarAngle = 1.0
  controls.maxPolarAngle = 1.72
  controls.target.copy(TARGET)

  let needsRender = true
  const requestRender = () => { needsRender = true }
  controls.addEventListener('change', requestRender)

  // Fit the whole hero (tall hats included) in view for the current aspect ratio.
  function fit(resetPosition: boolean) {
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
    const halfH = (HERO_HEIGHT + 0.45) / 2
    const halfW = 1.1
    const dist = Math.max(halfH / Math.tan(halfFov), halfW / (Math.tan(halfFov) * camera.aspect)) + 0.2
    controls.minDistance = dist * 0.8
    controls.maxDistance = dist * 1.35
    if (resetPosition) {
      camera.position.set(Math.sin(0.35) * dist, TARGET.y + 0.35, Math.cos(0.35) * dist)
      controls.target.copy(TARGET)
    } else {
      // Keep the user's angle, but stay inside the new zoom limits.
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(THREE.MathUtils.clamp(offset.length(), controls.minDistance, controls.maxDistance))
      camera.position.copy(controls.target).add(offset)
    }
    camera.updateProjectionMatrix()
    controls.update()
    requestRender()
  }
  fit(true)
  controls.saveState()

  const resize = new ResizeObserver(() => fit(false))
  resize.observe(host)

  // ---- The hero (async) ----
  const body: BodyKey = options.body ?? 'warrior'
  const library = new PartLibraryLoader(assets, track)
  let hero: Hero | null = null
  let disposed = false
  let wanted: GearPiece[] = []
  let shownKey: string | null = null
  let ticket = 0

  async function show(pieces: GearPiece[]) {
    if (!hero) return
    const mine = ++ticket
    const needed = new Set(partsFor(pieces, body).map((n) => PART_LIBRARY[n]))
    await Promise.all([...needed].map((l) => library.get(l)))
    // A newer change (or unmount) arrived while the parts were loading.
    if (disposed || mine !== ticket || !hero) return
    const key = JSON.stringify(pieces)
    const changed = shownKey !== null && shownKey !== key
    applyGear(hero, pieces, body, library)
    platform.setAura(bestRarity(pieces))
    shownKey = key
    if (changed && options.celebrate !== false && !options.reducedMotion) hero.cheer()
    requestRender()
  }

  loadBody(assets.bodies[body], body, library, track)
    .then(async (h) => {
      if (disposed) { disposeObject(h.root); return }
      hero = h
      scene.add(h.root)
      h.place()
      await show(wanted)
      if (!disposed) options.onReady?.()
    })
    .catch((err) => { if (!disposed) options.onError?.(err) })

  // Animation plays only while the canvas is on screen and the tab is visible: it saves the phone battery.
  let onScreen = true
  const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync() })
  io.observe(host)
  // Plain timestamps: THREE.Clock is deprecated in recent releases.
  let last = performance.now()
  const delta = () => {
    const now = performance.now()
    const dt = (now - last) / 1000
    last = now
    return Math.min(dt, 0.1)
  }
  const loop = () => {
    const dt = delta()
    if (hero && !options.reducedMotion) {
      hero.mixer.update(dt)
      hero.spinRelic(dt)
      platform.spin(dt)
      needsRender = true
    }
    if (controls.update()) needsRender = true
    if (!needsRender) return
    needsRender = false
    renderer.render(scene, camera)
  }
  function sync() {
    const run = onScreen && !document.hidden && !disposed
    renderer.setAnimationLoop(run ? loop : null)
    if (run) { delta(); requestRender() }
  }
  sync()
  document.addEventListener('visibilitychange', sync)

  const onLost = (e: Event) => {
    e.preventDefault()
    options.onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  return {
    setGear(pieces) {
      wanted = pieces
      show(pieces).catch((err) => { if (!disposed) options.onError?.(err) })
    },
    resetView() {
      controls.reset()
      fit(true)
    },
    rotateBy(radians) {
      const offset = camera.position.clone().sub(controls.target)
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), radians)
      camera.position.copy(controls.target).add(offset)
      controls.update()
      requestRender()
    },
    zoomBy(factor) {
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance))
      camera.position.copy(controls.target).add(offset)
      controls.update()
      requestRender()
    },
    dispose() {
      if (disposed) return
      disposed = true
      renderer.setAnimationLoop(null)
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      canvas.removeEventListener('webglcontextlost', onLost)
      resize.disconnect()
      controls.removeEventListener('change', requestRender)
      controls.dispose()
      if (hero) {
        hero.mixer.stopAllAction()
        hero.gearOwned.forEach((x) => x.dispose())
        hero.base.forEach((m) => (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose()))
      }
      disposeObject(scene)
      library.dispose()
      owned.forEach((x) => x.dispose())
      owned.clear()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

// GLTFLoader strips "." from node names (handslot.r becomes handslotr).
const sanitize = (name: string) => THREE.PropertyBinding.sanitizeNodeName(name)

/** Loads each part file once, on demand, and hands out copies of its parts. */
class PartLibraryLoader {
  private files = new Map<PartLibrary, Promise<GLTF>>()
  private loaded = new Map<PartLibrary, GLTF>()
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
  hooded: boolean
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

  // Scale to a known height, feet on the platform.
  const box = new THREE.Box3().setFromObject(model)
  model.scale.setScalar(HERO_HEIGHT / box.getSize(new THREE.Vector3()).y)
  const box2 = new THREE.Box3().setFromObject(model)
  model.position.y -= box2.min.y
  const center = box2.getCenter(new THREE.Vector3())
  model.position.x -= center.x
  model.position.z -= center.z

  // Idle loops; Cheer plays once on a gear change and fades back to Idle.
  const mixer = new THREE.AnimationMixer(model)
  const clip = (n: string) => gltf.animations.find((a) => a.name === n)
  const idleClip = clip('Idle')
  const cheerClip = clip('Cheer')
  const idle = idleClip ? mixer.clipAction(idleClip) : null
  const cheerAction = cheerClip ? mixer.clipAction(cheerClip) : null
  idle?.play()
  if (cheerAction) {
    cheerAction.setLoop(THREE.LoopOnce, 1)
    cheerAction.clampWhenFinished = true
  }
  mixer.addEventListener('finished', (e) => {
    if (e.action === cheerAction && idle && cheerAction) {
      idle.reset().play()
      idle.crossFadeFrom(cheerAction, 0.35, false)
    }
  })
  mixer.update(0.6)

  const slots = { ring: new THREE.Group(), amulet: new THREE.Group(), relic: new THREE.Group() }
  root.add(slots.relic)
  slots.relic.position.set(0.68, 1.5, -0.1)

  return {
    root, mixer, base, legs, bone,
    hooded: HOODED.has(body),
    attached: [],
    slots,
    gearOwned: new Set(),
    cheer() {
      if (!cheerAction || !idle) return
      cheerAction.reset().play()
      cheerAction.crossFadeFrom(idle, 0.2, false)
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

function applyGear(hero: Hero, pieces: GearPiece[], body: BodyKey, library: PartLibraryLoader) {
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
  for (const name of partsFor(pieces, body)) {
    const part = library.part(name)
    if (!part) continue
    part.mesh.material = tinted(part.mesh.material as THREE.Material, rarityOf.get(name) ?? 'common', track)
    hero.bone(part.bone).add(part.mesh)
    hero.attached.push(part.mesh)
  }

  for (const p of pieces) {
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
function glowMat(color: string, glow: number, track: <T extends THREE.Material>(x: T) => T) {
  return track(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, flatShading: true, roughness: 0.4, metalness: 0.2 }))
}

function buildRing(rarity: GearRarity, track: <T extends THREE.Material | THREE.BufferGeometry>(x: T) => T): THREE.Group {
  const g = new THREE.Group()
  const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.075, 0.016, 6, 20)), glowMat(C.steel, 0.1, track))
  band.rotation.x = Math.PI / 2
  g.add(band)
  const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.03)), glowMat(RARITY[rarity].color, Math.max(0.6, RARITY[rarity].glow * 3), track))
  gem.position.set(0, 0, 0.085)
  g.add(gem)
  return g
}

function buildAmulet(rarity: GearRarity, track: <T extends THREE.Material | THREE.BufferGeometry>(x: T) => T): THREE.Group {
  const g = new THREE.Group()
  const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.06)), glowMat(RARITY[rarity].color, Math.max(0.7, RARITY[rarity].glow * 3), track))
  gem.scale.y = 1.35
  g.add(gem)
  g.add(new THREE.Mesh(track(new THREE.TorusGeometry(0.07, 0.012, 4, 16)), glowMat(C.steel, 0.1, track)))
  return g
}

/** The relic floats beside the hero, like a familiar, and turns slowly. */
function buildRelic(shape: RelicShape, rarity: GearRarity, track: <T extends THREE.Material | THREE.BufferGeometry>(x: T) => T): THREE.Group {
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

// ---------------------------------------------------------------------------
// Platform, aura and cleanup
// ---------------------------------------------------------------------------

/**
 * The platform ring takes the colour of the best piece worn; epic and
 * legendary gear also raise a slow spiral of motes around the hero.
 */
function buildPlatform(track: Track) {
  const group = new THREE.Group()
  const base = new THREE.Mesh(track(new THREE.CylinderGeometry(1.0, 1.08, 0.08, 40)), track(new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.95 })))
  base.position.y = -0.04
  group.add(base)
  const ringMat = glowMat(C.electric, 1.2, track)
  const ring = new THREE.Mesh(track(new THREE.TorusGeometry(1.02, 0.012, 6, 64)), ringMat)
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.005
  group.add(ring)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5
    const rune = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.035)), glowMat(C.violet, 1, track))
    rune.position.set(Math.sin(a) * 0.9, 0.04, Math.cos(a) * 0.9)
    group.add(rune)
  }

  const count = 36
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 * 3
    const r = 0.75 + (i % 3) * 0.08
    pos.set([Math.cos(a) * r, 0.1 + (i / count) * 1.6, Math.sin(a) * r], i * 3)
  }
  const motesGeo = track(new THREE.BufferGeometry())
  motesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const motesMat = track(new THREE.PointsMaterial({ color: C.violet, size: 0.045, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }))
  const motes = new THREE.Points(motesGeo, motesMat)
  motes.visible = false
  group.add(motes)

  return {
    group,
    setAura(rarity: GearRarity | null) {
      const color = rarity && rarity !== 'common' ? RARITY[rarity].color : C.electric
      ringMat.color.set(color)
      ringMat.emissive.set(color)
      motes.visible = rarity === 'epic' || rarity === 'legendary'
      motesMat.color.set(rarity === 'legendary' ? RARITY.legendary.color : C.violet)
    },
    spin(dt: number) { motes.rotation.y += dt * 0.35 },
  }
}

/** Frees the geometry, materials and textures that came from a loaded file. */
function disposeObject(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) && !(o instanceof THREE.Points)) return
    o.geometry.dispose()
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) {
      ;(m as THREE.MeshStandardMaterial).map?.dispose()
      m.dispose()
    }
  })
}
