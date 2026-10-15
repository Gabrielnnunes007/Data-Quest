/**
 * The 3D hero of the Personagem screen: the Knight of the KayKit Adventurers
 * pack (CC0, see assets/LICENSE-KayKit.txt), with its Idle animation.
 * This module is plain Three.js with no React, so it can be tested on its own.
 *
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

/** Weapons that are not inside the Knight file come as their own small GLB. */
export type ExtraWeapon = 'axe' | 'greataxe' | 'dagger' | 'staff'

export interface StageAssets {
  knight: string
  weapons: Record<ExtraWeapon, string>
}

export interface CharacterStage {
  setGear(pieces: GearPiece[]): void
  resetView(): void
  rotateBy(radians: number): void
  zoomBy(factor: number): void
  dispose(): void
}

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

const HERO_HEIGHT = 1.7
const TARGET = new THREE.Vector3(0, 0.8, 0)

/** Thrown when WebGL cannot start; the caller shows the 2D portrait instead. */
export class WebGLUnavailableError extends Error {
  name = 'WebGLUnavailableError'
}

export function createCharacterStage(
  host: HTMLElement,
  assets: StageAssets,
  options: { reducedMotion?: boolean; onReady?: () => void; onError?: (err: unknown) => void; onContextLost?: () => void } = {},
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

  const owned = new Set<THREE.Material | THREE.BufferGeometry | THREE.Texture>()
  const track = <T extends THREE.Material | THREE.BufferGeometry | THREE.Texture>(x: T): T => { owned.add(x); return x }
  scene.add(buildPlatform(track))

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

  // Fit the whole hero in view for the current aspect ratio.
  function fit(resetPosition: boolean) {
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
    const halfH = (HERO_HEIGHT + 0.3) / 2
    const halfW = 0.9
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
  let hero: Hero | null = null
  let pendingGear: GearPiece[] = []
  let disposed = false
  // Plain timestamps: THREE.Clock is deprecated in recent releases.
  let last = performance.now()
  const delta = () => {
    const now = performance.now()
    const dt = (now - last) / 1000
    last = now
    return Math.min(dt, 0.1)
  }

  loadHero(assets, track)
    .then((h) => {
      if (disposed) { disposeObject(h.root); return }
      hero = h
      scene.add(h.root)
      h.place()
      applyGear(h, pendingGear)
      requestRender()
      options.onReady?.()
    })
    .catch((err) => { if (!disposed) options.onError?.(err) })

  // Idle plays only while the canvas is on screen and the tab is visible: it saves the phone battery.
  let onScreen = true
  const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync() })
  io.observe(host)
  const loop = () => {
    const dt = delta()
    if (hero && !options.reducedMotion) {
      hero.mixer?.update(dt)
      hero.relicSpin(dt)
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
      pendingGear = pieces
      if (hero) applyGear(hero, pieces)
      requestRender()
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
      hero?.mixer?.stopAllAction()
      disposeObject(scene)
      if (hero) {
        hero.gearOwned.forEach((x) => x.dispose())
        hero.base.forEach((m) => (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose()))
        Object.values(hero.weapons).forEach(disposeObject)
      }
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

interface Hero {
  root: THREE.Group
  mixer: THREE.AnimationMixer | null
  /** Named parts of the Knight file. */
  parts: Record<'sword' | 'greatsword' | 'helmet' | 'cape' | 'legL' | 'legR', THREE.Mesh>
  /** The Knight's own materials, so a tint can always be undone. */
  base: Map<THREE.Mesh, THREE.Material | THREE.Material[]>
  weapons: Record<ExtraWeapon, THREE.Object3D>
  bones: Record<'handR' | 'wristR' | 'chest', THREE.Object3D>
  /** Attachment groups, emptied on each gear change. */
  slots: Record<'ring' | 'amulet' | 'relic', THREE.Group>
  /** Materials and geometry made for the current gear, freed on the next change. */
  gearOwned: Set<THREE.Material | THREE.BufferGeometry>
  extraWeapon: THREE.Object3D | null
  place(): void
  relicSpin(dt: number): void
}

async function loadHero(assets: StageAssets, track: <T extends THREE.Texture>(x: T) => T): Promise<Hero> {
  const loader = new GLTFLoader()
  const load = (url: string) => loader.loadAsync(url) as Promise<GLTF>
  const extra = Object.entries(assets.weapons) as [ExtraWeapon, string][]
  const [knight, ...weaponFiles] = await Promise.all([load(assets.knight), ...extra.map(([, url]) => load(url))])

  const root = new THREE.Group()
  const model = knight.scene
  root.add(model)

  // GLTFLoader strips "." from node names (handslot.r becomes handslotr).
  const find = (name: string) => {
    const o = model.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name))
    if (!o) throw new Error(`O modelo não tem a parte ${name}`)
    return o
  }
  const mesh = (name: string) => find(name) as THREE.Mesh
  const parts = {
    sword: mesh('1H_Sword'), greatsword: mesh('2H_Sword'), helmet: mesh('Knight_Helmet'), cape: mesh('Knight_Cape'),
    legL: mesh('Knight_LegLeft'), legR: mesh('Knight_LegRight'),
  }
  const base = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()
  model.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      base.set(o, o.material)
      // Texture filtering stays crisp on the small atlas.
      const m = o.material as THREE.MeshStandardMaterial
      if (m.map) track(m.map)
    }
  })

  // Scale to a known height, feet on the platform.
  const box = new THREE.Box3().setFromObject(model)
  const size = box.getSize(new THREE.Vector3())
  model.scale.setScalar(HERO_HEIGHT / size.y)
  const box2 = new THREE.Box3().setFromObject(model)
  model.position.y -= box2.min.y
  const center = box2.getCenter(new THREE.Vector3())
  model.position.x -= center.x
  model.position.z -= center.z

  const weapons = {} as Record<ExtraWeapon, THREE.Object3D>
  extra.forEach(([name], i) => { weapons[name] = weaponFiles[i].scene })

  let mixer: THREE.AnimationMixer | null = null
  const idle = knight.animations.find((a) => a.name === 'Idle')
  if (idle) {
    mixer = new THREE.AnimationMixer(model)
    mixer.clipAction(idle).play()
    mixer.update(0.6)
  }

  const handR = find('handslot.r')
  const slots = { ring: new THREE.Group(), amulet: new THREE.Group(), relic: new THREE.Group() }
  root.add(slots.relic)
  slots.relic.position.set(0.68, 1.5, -0.1)

  const hero: Hero = {
    root, mixer, parts, base, weapons,
    bones: { handR, wristR: find('wrist.r'), chest: find('chest') },
    slots,
    gearOwned: new Set(),
    extraWeapon: null,
    // The ring and the amulet hang from bones so they follow the breathing.
    place() {
      root.updateMatrixWorld(true)
      attachAtWorld(hero.bones.wristR, slots.ring, worldOf(hero.bones.wristR))
      const chest = worldOf(hero.bones.chest)
      attachAtWorld(hero.bones.chest, slots.amulet, new THREE.Vector3(chest.x, chest.y + 0.08, chest.z + 0.27))
    },
    relicSpin(dt) { slots.relic.rotation.y += dt * 0.8 },
  }
  return hero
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

/** A copy of the Knight's material, tinted and glowing in the rarity colour. */
function tinted(source: THREE.Material, rarity: GearRarity, track: <T extends THREE.Material>(x: T) => T): THREE.Material {
  const r = RARITY[rarity]
  const m = track((source as THREE.MeshStandardMaterial).clone())
  if (r.tint > 0) m.color.lerp(new THREE.Color(r.color), r.tint)
  m.emissive = new THREE.Color(r.color)
  m.emissiveIntensity = r.glow
  return m
}

function clear(group: THREE.Group) {
  for (const child of [...group.children]) group.remove(child)
}

function applyGear(hero: Hero, pieces: GearPiece[]) {
  // Back to the bare Knight: no helmet, cape, weapon or jewels.
  hero.base.forEach((mat, mesh) => { mesh.material = mat })
  hero.gearOwned.forEach((x) => x.dispose())
  hero.gearOwned.clear()
  const track = <T extends THREE.Material | THREE.BufferGeometry>(x: T): T => { hero.gearOwned.add(x); return x }
  const { parts } = hero
  parts.sword.visible = false
  parts.greatsword.visible = false
  parts.helmet.visible = false
  parts.cape.visible = false
  Object.values(hero.slots).forEach(clear)
  hero.extraWeapon?.removeFromParent()
  hero.extraWeapon = null

  const baseOf = (m: THREE.Mesh) => hero.base.get(m) as THREE.Material

  for (const p of pieces) {
    switch (p.slot) {
      case 'arma': {
        if (p.shape === 'sword' || p.shape === 'greatsword') {
          const m = p.shape === 'sword' ? parts.sword : parts.greatsword
          m.visible = true
          m.material = tinted(baseOf(m), p.rarity, track)
        } else {
          const w = hero.weapons[p.shape].clone(true)
          // Same grip as the Knight's own one- or two-handed sword.
          const ref = p.shape === 'greataxe' || p.shape === 'staff' ? parts.greatsword : parts.sword
          w.position.copy(ref.position)
          w.quaternion.copy(ref.quaternion)
          w.scale.copy(ref.scale)
          ref.parent?.add(w)
          w.traverse((o) => { if (o instanceof THREE.Mesh) o.material = tinted(o.material as THREE.Material, p.rarity, track) })
          hero.extraWeapon = w
        }
        break
      }
      case 'armadura': {
        // Tunic: cape. Plate: helmet. Mantle: cape. Regal: helmet and cape.
        const helmet = p.shape === 'plate' || p.shape === 'regal'
        const cape = p.shape !== 'plate'
        if (helmet) { parts.helmet.visible = true; parts.helmet.material = tinted(baseOf(parts.helmet), p.rarity, track) }
        if (cape) { parts.cape.visible = true; parts.cape.material = tinted(baseOf(parts.cape), p.rarity, track) }
        break
      }
      case 'botas':
        parts.legL.material = tinted(baseOf(parts.legL), p.rarity, track)
        parts.legR.material = tinted(baseOf(parts.legR), p.rarity, track)
        break
      case 'anel': hero.slots.ring.add(buildRing(p.rarity, track)); break
      case 'amuleto': hero.slots.amulet.add(buildAmulet(p.rarity, track)); break
      case 'reliquia': hero.slots.relic.add(buildRelic(p.shape, p.rarity, track)); break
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
  const setting = new THREE.Mesh(track(new THREE.TorusGeometry(0.07, 0.012, 4, 16)), glowMat(C.steel, 0.1, track))
  g.add(setting)
  return g
}

/** The relic floats above the right shoulder, like a familiar, and turns slowly. */
function buildRelic(shape: RelicShape, rarity: GearRarity, track: <T extends THREE.Material | THREE.BufferGeometry>(x: T) => T): THREE.Group {
  const g = new THREE.Group()
  const glow = glowMat(RARITY[rarity].color, Math.max(0.8, RARITY[rarity].glow * 3), track)
  if (shape === 'tome') {
    const book = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.2, 0.05)), glowMat('#3b1f4f', 0, track))
    g.add(book)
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
// Platform and cleanup
// ---------------------------------------------------------------------------

function buildPlatform(track: <T extends THREE.Material | THREE.BufferGeometry>(x: T) => T): THREE.Group {
  const g = new THREE.Group()
  const base = new THREE.Mesh(track(new THREE.CylinderGeometry(1.0, 1.08, 0.08, 40)), track(new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.95 })))
  base.position.y = -0.04
  g.add(base)
  const ring = new THREE.Mesh(track(new THREE.TorusGeometry(1.02, 0.012, 6, 64)), glowMat(C.electric, 1.2, track))
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.005
  g.add(ring)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5
    const rune = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.035)), glowMat(C.violet, 1, track))
    rune.position.set(Math.sin(a) * 0.9, 0.04, Math.cos(a) * 0.9)
    g.add(rune)
  }
  return g
}

/** Frees the geometry, materials and textures that came from a loaded file. */
function disposeObject(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.geometry.dispose()
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) {
      const sm = m as THREE.MeshStandardMaterial
      sm.map?.dispose()
      m.dispose()
    }
  })
}
