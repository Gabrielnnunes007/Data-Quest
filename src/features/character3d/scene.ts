/**
 * The 3D hero of the Personagem screen, built only from primitive geometry
 * (no model files, no textures). This module is plain Three.js with no React,
 * so it can be tested on its own in a browser.
 *
 * Equipment is cosmetic (decision D8): the stage only draws what it is given;
 * ownership and slots are validated by the server (equip_item).
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export type GearSlot = 'arma' | 'armadura' | 'botas' | 'anel' | 'amuleto' | 'reliquia'
export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary'
export type WeaponShape = 'sword' | 'greatsword' | 'axe' | 'hammer' | 'staff'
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

export interface CharacterStage {
  setGear(pieces: GearPiece[]): void
  resetView(): void
  rotateBy(radians: number): void
  zoomBy(factor: number): void
  dispose(): void
}

/** DataQuest palette (Especificação: preto, azul-marinho, azul elétrico e roxo). */
const C = {
  void: '#05060B',
  navy: '#0C1630',
  navyLight: '#14264B',
  electric: '#00D9FF',
  violet: '#A855F7',
  purple: '#7047FF',
  skin: '#e8c4a6',
  hair: '#141a2e',
  leather: '#2a2230',
  cloth: '#1b2140',
  clothDark: '#10142a',
  steel: '#8a93a6',
}

/** Rarity reads by shape and glow as well as colour (the UI also names it). */
const RARITY: Record<GearRarity, { color: string; glow: number }> = {
  common: { color: '#b4bccb', glow: 0 },
  rare: { color: '#00D9FF', glow: 0.35 },
  epic: { color: '#A855F7', glow: 0.55 },
  legendary: { color: '#f5c542', glow: 0.6 },
}

const CAPE = '#24123d'
const HERO_HEIGHT = 1.85
const TARGET = new THREE.Vector3(0, 0.95, 0)

/** Thrown when WebGL cannot start; the caller shows the 2D portrait instead. */
export class WebGLUnavailableError extends Error {
  name = 'WebGLUnavailableError'
}

export function createCharacterStage(host: HTMLElement, options: { reducedMotion?: boolean; onContextLost?: () => void } = {}): CharacterStage {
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
  scene.add(new THREE.HemisphereLight('#8491AF', C.void, 0.9))
  const key = new THREE.DirectionalLight('#EAF2FF', 2.0)
  key.position.set(2, 4, 3.5)
  scene.add(key)
  const rimBlue = new THREE.DirectionalLight(C.electric, 2.6)
  rimBlue.position.set(-3, 2.5, -3)
  scene.add(rimBlue)
  const rimViolet = new THREE.DirectionalLight(C.violet, 2.4)
  rimViolet.position.set(3, 1.6, -3.2)
  scene.add(rimViolet)

  const materials = new Materials()
  scene.add(buildPlatform(materials))
  const hero = buildHero(materials)
  scene.add(hero.root)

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

  // Fit the whole hero (and a raised weapon) in view for the current aspect ratio.
  function fit(resetPosition: boolean) {
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
    const halfH = (HERO_HEIGHT + 0.25) / 2
    const halfW = 0.85
    const dist = Math.max(halfH / Math.tan(halfFov), halfW / (Math.tan(halfFov) * camera.aspect)) + 0.15
    controls.minDistance = dist * 0.7
    controls.maxDistance = dist * 1.35
    if (resetPosition) {
      camera.position.set(Math.sin(0.35) * dist, TARGET.y + 0.3, Math.cos(0.35) * dist)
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

  // Draws only when something changed: update() returns true while damping still moves the camera.
  const loop = () => {
    if (controls.update()) needsRender = true
    if (!needsRender) return
    needsRender = false
    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(loop)

  // Rendering only while visible saves battery on the phone.
  const onVisibility = () => {
    renderer.setAnimationLoop(document.hidden ? null : loop)
    if (!document.hidden) requestRender()
  }
  document.addEventListener('visibilitychange', onVisibility)

  const onLost = (e: Event) => {
    e.preventDefault()
    options.onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  let disposed = false
  return {
    setGear(pieces) {
      applyGear(hero, materials, pieces)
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
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      resize.disconnect()
      controls.removeEventListener('change', requestRender)
      controls.dispose()
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
      materials.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

// ---------------------------------------------------------------------------
// Materials (shared, so a gear change does not leak GPU memory)
// ---------------------------------------------------------------------------

class Materials {
  private cache = new Map<string, THREE.MeshStandardMaterial>()

  get(color: string, opts: { metal?: boolean; glow?: number; rough?: number; double?: boolean } = {}): THREE.MeshStandardMaterial {
    const key = `${color}|${opts.metal ? 1 : 0}|${opts.glow ?? 0}|${opts.rough ?? ''}|${opts.double ? 1 : 0}`
    let m = this.cache.get(key)
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color,
        flatShading: true,
        // No environment map: high metalness would turn every metal black.
        metalness: opts.metal ? 0.3 : 0.05,
        roughness: opts.rough ?? (opts.metal ? 0.45 : 0.8),
        emissive: opts.glow ? new THREE.Color(color) : new THREE.Color('#000000'),
        emissiveIntensity: opts.glow ?? 0,
        side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
      })
      this.cache.set(key, m)
    }
    return m
  }

  rarity(r: GearRarity, metal = true) {
    return this.get(RARITY[r].color, { metal, glow: RARITY[r].glow })
  }

  dispose() {
    this.cache.forEach((m) => m.dispose())
    this.cache.clear()
  }
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  return m
}

// ---------------------------------------------------------------------------
// Platform
// ---------------------------------------------------------------------------

function buildPlatform(mat: Materials): THREE.Group {
  const g = new THREE.Group()
  const base = mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.08, 40), mat.get(C.navy, { rough: 0.95 }), 0, -0.04, 0)
  g.add(base)
  const ring = mesh(new THREE.TorusGeometry(1.02, 0.012, 6, 64), mat.get(C.electric, { glow: 1.2 }), 0, 0.005, 0)
  ring.rotation.x = Math.PI / 2
  g.add(ring)
  // Three small rune stones around the edge, violet.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5
    const rune = mesh(new THREE.OctahedronGeometry(0.035), mat.get(C.violet, { glow: 1 }), Math.sin(a) * 0.9, 0.04, Math.cos(a) * 0.9)
    g.add(rune)
  }
  return g
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

interface Hero {
  root: THREE.Group
  torso: THREE.Mesh
  cape: THREE.Mesh
  boots: THREE.Mesh[]
  slots: Record<GearSlot, THREE.Group>
}

/**
 * A slightly chibi adventurer (big head, short legs), facing +Z, feet at y=0.
 * Hero's right hand is on screen-left when it faces the camera.
 */
function buildHero(mat: Materials): Hero {
  const root = new THREE.Group()
  const skin = mat.get(C.skin, { rough: 0.9 })
  const cloth = mat.get(C.cloth)
  const clothDark = mat.get(C.clothDark)
  const leather = mat.get(C.leather)

  // Legs and boots.
  const boots: THREE.Mesh[] = []
  for (const side of [-1, 1]) {
    const leg = mesh(new THREE.BoxGeometry(0.15, 0.46, 0.17), clothDark, side * 0.1, 0.38, 0)
    root.add(leg)
    const boot = mesh(new THREE.BoxGeometry(0.18, 0.18, 0.26), leather, side * 0.1, 0.09, 0.03)
    root.add(boot)
    boots.push(boot)
  }

  // Belt and torso (a tapered octagon reads as a tunic).
  root.add(mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.08, 8), leather, 0, 0.63, 0))
  root.add(mesh(new THREE.BoxGeometry(0.07, 0.06, 0.03), mat.get(C.steel, { metal: true }), 0, 0.63, 0.23))
  const torsoGeo = new THREE.CylinderGeometry(0.27, 0.22, 0.5, 8)
  torsoGeo.scale(1, 1, 0.72)
  const torso = mesh(torsoGeo, cloth, 0, 0.92, 0)
  root.add(torso)
  // Collar and a violet trim on the tunic.
  root.add(mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.08, 8), clothDark, 0, 1.19, 0))
  const trim = mesh(new THREE.BoxGeometry(0.05, 0.42, 0.02), mat.get(C.purple, { glow: 0.25 }), 0, 0.92, 0.198)
  root.add(trim)

  // Cape, hanging from the shoulders.
  // A curved drape (an open slice of a cone) that flares towards the hem.
  const capeGeo = new THREE.CylinderGeometry(0.26, 0.42, 0.9, 12, 1, true, Math.PI - 0.95, 1.9)
  capeGeo.translate(0, -0.45, 0)
  const cape = mesh(capeGeo, mat.get(CAPE, { double: true }), 0, 1.17, -0.02)
  root.add(cape)
  const hem = mesh(new THREE.TorusGeometry(0.42, 0.012, 4, 24, 1.9), mat.get(C.violet, { glow: 0.9 }), 0, 0.27, -0.02)
  hem.rotation.set(Math.PI / 2, 0, -Math.PI / 2 - 0.95)
  root.add(hem)

  // Arms: a pivot at each shoulder, hanging slightly out.
  const arm = (side: number) => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 0.31, 1.1, 0)
    pivot.add(mesh(new THREE.SphereGeometry(0.085, 10, 8), cloth, 0, 0, 0))
    const upper = mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.28, 8), cloth, 0, -0.16, 0)
    pivot.add(upper)
    const fore = mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.24, 8), clothDark, 0, -0.41, 0)
    pivot.add(fore)
    const cuff = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 8), leather, 0, -0.5, 0)
    pivot.add(cuff)
    const hand = new THREE.Group()
    hand.position.set(0, -0.58, 0)
    hand.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), skin))
    pivot.add(hand)
    pivot.rotation.z = side * 0.14
    root.add(pivot)
    return { pivot, hand }
  }
  const right = arm(-1)
  const left = arm(1)
  // The weapon arm comes slightly forward, as in a ready stance.
  right.pivot.rotation.x = -0.35

  // Head, hair and glowing eyes.
  const headGroup = new THREE.Group()
  headGroup.position.set(0, 1.45, 0)
  root.add(headGroup)
  root.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 8), skin, 0, 1.25, 0))
  const head = mesh(new THREE.SphereGeometry(0.25, 16, 12), skin)
  head.scale.set(1, 1.04, 0.95)
  headGroup.add(head)
  const eyeMat = mat.get(C.electric, { glow: 1.6 })
  for (const side of [-1, 1]) {
    headGroup.add(mesh(new THREE.BoxGeometry(0.06, 0.045, 0.02), eyeMat, side * 0.09, -0.01, 0.232))
    headGroup.add(mesh(new THREE.BoxGeometry(0.08, 0.016, 0.02), mat.get(C.hair), side * 0.09, 0.055, 0.236))
  }
  const hairMat = mat.get(C.hair, { rough: 0.7 })
  // Hair: a cap over the top and back of the head, leaving the face clear.
  const cap = mesh(new THREE.SphereGeometry(0.27, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.36), hairMat, 0, 0.03, 0)
  headGroup.add(cap)
  const back = mesh(new THREE.SphereGeometry(0.265, 16, 10, Math.PI * 1.1, Math.PI * 0.8, 0, Math.PI * 0.7), hairMat, 0, 0.01, -0.01)
  headGroup.add(back)
  // Spiky strands: bangs over the forehead, and spikes swept back and to the sides.
  const spikes: [number, number, number, number, number][] = [
    [0, 0.17, 0.2, 2.4, 0], [0.1, 0.15, 0.19, 2.4, 0.35], [-0.1, 0.15, 0.19, 2.4, -0.35],
    [0.19, 0.1, 0.1, 2.2, 0.9], [-0.19, 0.1, 0.1, 2.2, -0.9],
    [0, 0.25, 0.02, -0.3, 0], [0.13, 0.22, 0, -0.2, -0.6], [-0.13, 0.22, 0, -0.2, 0.6],
    [0.22, 0.06, -0.08, 0.4, -1.3], [-0.22, 0.06, -0.08, 0.4, 1.3],
    [0, 0.14, -0.2, 1.1, 0], [0.13, 0.06, -0.2, 1.3, -0.5], [-0.13, 0.06, -0.2, 1.3, 0.5],
  ]
  for (const [x, y, z, rx, rz] of spikes) {
    const s = mesh(new THREE.ConeGeometry(0.07, 0.2, 5), hairMat, x, y, z)
    s.rotation.set(rx, 0, rz)
    headGroup.add(s)
  }

  const slot = () => new THREE.Group()
  const slots: Record<GearSlot, THREE.Group> = {
    arma: slot(), armadura: slot(), botas: slot(), anel: slot(), amuleto: slot(), reliquia: slot(),
  }
  right.hand.add(slots.arma)
  left.hand.add(slots.anel)
  root.add(slots.armadura, slots.botas, slots.amuleto, slots.reliquia)
  return { root, torso, cape, boots, slots }
}

// ---------------------------------------------------------------------------
// Gear
// ---------------------------------------------------------------------------

function clear(group: THREE.Group) {
  for (const child of [...group.children]) {
    child.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
    group.remove(child)
  }
}

function applyGear(hero: Hero, mat: Materials, pieces: GearPiece[]) {
  for (const g of Object.values(hero.slots)) clear(g)
  // Base look, restored before each change.
  hero.torso.material = mat.get(C.cloth)
  hero.cape.material = mat.get(CAPE, { double: true })
  hero.cape.scale.set(1, 1, 1)
  for (const b of hero.boots) b.material = mat.get(C.leather)

  for (const p of pieces) {
    switch (p.slot) {
      case 'arma': hero.slots.arma.add(buildWeapon(mat, p.shape, p.rarity)); break
      case 'armadura': buildArmor(hero, mat, p.shape, p.rarity); break
      case 'botas': buildBoots(hero, mat, p.rarity); break
      case 'anel': hero.slots.anel.add(buildRing(mat, p.rarity)); break
      case 'amuleto': hero.slots.amuleto.add(buildAmulet(mat, p.rarity)); break
      case 'reliquia': hero.slots.reliquia.add(buildRelic(mat, p.shape, p.rarity)); break
    }
  }
}

/** Weapons are built along +Y from the grip, then tilted forward in the hand. */
function buildWeapon(mat: Materials, shape: WeaponShape, rarity: GearRarity): THREE.Group {
  const g = new THREE.Group()
  const metal = mat.rarity(rarity)
  const grip = mat.get(C.leather)
  const dark = mat.get(C.navyLight, { metal: true })
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 6), grip, 0, 0.02, 0))
  switch (shape) {
    case 'sword':
    case 'greatsword': {
      const long = shape === 'greatsword'
      const len = long ? 0.95 : 0.7
      g.add(mesh(new THREE.BoxGeometry(long ? 0.3 : 0.24, 0.045, 0.06), dark, 0, 0.13, 0))
      const blade = mesh(new THREE.BoxGeometry(long ? 0.1 : 0.075, len, 0.02), metal, 0, 0.15 + len / 2, 0)
      g.add(blade)
      const tip = mesh(new THREE.ConeGeometry(long ? 0.071 : 0.053, 0.12, 4), metal, 0, 0.15 + len + 0.06, 0)
      tip.rotation.y = Math.PI / 4
      tip.scale.z = 0.28
      g.add(tip)
      g.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), dark, 0, -0.1, 0))
      break
    }
    case 'axe': {
      g.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.75, 6), grip, 0, 0.36, 0))
      const head = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 3, 1, false, 0, Math.PI), metal, 0.03, 0.66, 0)
      head.rotation.set(Math.PI / 2, 0, Math.PI / 2)
      g.add(head)
      break
    }
    case 'hammer': {
      g.add(mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.75, 6), grip, 0, 0.36, 0))
      g.add(mesh(new THREE.BoxGeometry(0.3, 0.16, 0.16), metal, 0, 0.74, 0))
      g.add(mesh(new THREE.BoxGeometry(0.32, 0.04, 0.17), dark, 0, 0.74, 0))
      break
    }
    case 'staff': {
      g.add(mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.15, 6), mat.get('#3a2a1f'), 0, 0.4, 0))
      const orb = mesh(new THREE.OctahedronGeometry(0.09), mat.get(RARITY[rarity].color, { glow: Math.max(0.6, RARITY[rarity].glow) }), 0, 1.06, 0)
      orb.scale.y = 1.5
      g.add(orb)
      for (const a of [0, 2.1, 4.2]) {
        const prong = mesh(new THREE.ConeGeometry(0.02, 0.14, 4), dark, Math.sin(a) * 0.06, 0.98, Math.cos(a) * 0.06)
        prong.rotation.set(Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4)
        g.add(prong)
      }
      break
    }
  }
  // Held upright and a little forward, so it reads from the front and the back.
  // The arm leans 0.35 rad forward: undo that, then tilt the blade ~30° ahead.
  g.rotation.x = 0.35 + 0.5
  g.position.set(0, 0, 0.03)
  return g
}

function buildArmor(hero: Hero, mat: Materials, shape: ArmorShape, rarity: GearRarity) {
  const slot = hero.slots.armadura
  const metal = mat.rarity(rarity)
  const dark = mat.get(C.navyLight, { metal: true })
  if (shape === 'tunic') {
    // A cloth tunic in the rarity colour, darker so it stays "dark fantasy".
    hero.torso.material = mat.get(new THREE.Color(RARITY[rarity].color).multiplyScalar(0.45).getStyle(), { glow: RARITY[rarity].glow * 0.3 })
    return
  }
  if (shape === 'mantle') {
    // A hood and a longer, wider cape.
    hero.cape.material = mat.get(new THREE.Color(RARITY[rarity].color).multiplyScalar(0.35).getStyle(), { double: true })
    hero.cape.scale.set(1.15, 1.12, 1)
    const hood = mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hero.cape.material as THREE.Material, 0, 1.47, -0.05)
    hood.rotation.x = -0.35
    slot.add(hood)
    return
  }
  // Plate: a breastplate and two pauldrons.
  const chestGeo = new THREE.CylinderGeometry(0.29, 0.24, 0.4, 8, 1, true, -Math.PI * 0.42, Math.PI * 0.84)
  chestGeo.scale(1, 1, 0.78)
  slot.add(mesh(chestGeo, metal, 0, 0.98, 0))
  slot.add(mesh(new THREE.BoxGeometry(0.045, 0.36, 0.03), dark, 0, 0.98, 0.232))
  for (const side of [-1, 1]) {
    const p = mesh(new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), metal, side * 0.31, 1.13, 0)
    p.scale.set(1.05, 0.8, 1)
    slot.add(p)
    if (shape === 'regal') {
      // Spiked pauldrons for the legendary set.
      const spike = mesh(new THREE.ConeGeometry(0.035, 0.14, 4), dark, side * 0.36, 1.25, 0)
      spike.rotation.z = -side * 0.5
      slot.add(spike)
    }
  }
  if (shape === 'regal') {
    const gem = mesh(new THREE.OctahedronGeometry(0.04), mat.get(C.violet, { glow: 1.2 }), 0, 1.04, 0.245)
    slot.add(gem)
  }
}

function buildBoots(hero: Hero, mat: Materials, rarity: GearRarity) {
  for (const b of hero.boots) b.material = mat.rarity(rarity, rarity !== 'common')
  for (const side of [-1, 1]) {
    hero.slots.botas.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.2), mat.get(C.navyLight, { metal: true }), side * 0.1, 0.2, 0.0))
    if (RARITY[rarity].glow > 0.4) {
      hero.slots.botas.add(mesh(new THREE.BoxGeometry(0.19, 0.02, 0.27), mat.get(RARITY[rarity].color, { glow: 1.2 }), side * 0.1, 0.01, 0.03))
    }
  }
}

function buildRing(mat: Materials, rarity: GearRarity): THREE.Group {
  const g = new THREE.Group()
  const band = mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 16), mat.get(C.steel, { metal: true }), 0, 0.01, 0)
  band.rotation.x = Math.PI / 2
  g.add(band)
  g.add(mesh(new THREE.OctahedronGeometry(0.028), mat.get(RARITY[rarity].color, { glow: Math.max(0.5, RARITY[rarity].glow) }), 0, 0.01, 0.06))
  return g
}

function buildAmulet(mat: Materials, rarity: GearRarity): THREE.Group {
  const g = new THREE.Group()
  const chain = mesh(new THREE.TorusGeometry(0.15, 0.008, 4, 24, Math.PI), mat.get(C.steel, { metal: true }), 0, 1.15, 0.12)
  chain.rotation.set(0.35, 0, Math.PI)
  g.add(chain)
  const gem = mesh(new THREE.OctahedronGeometry(0.05), mat.get(RARITY[rarity].color, { glow: Math.max(0.6, RARITY[rarity].glow) }), 0, 1.02, 0.24)
  gem.scale.y = 1.3
  g.add(gem)
  return g
}

/** The relic floats above the left shoulder, like a familiar. */
function buildRelic(mat: Materials, shape: RelicShape, rarity: GearRarity): THREE.Group {
  const g = new THREE.Group()
  g.position.set(0.55, 1.62, -0.05)
  const glow = mat.get(RARITY[rarity].color, { glow: Math.max(0.8, RARITY[rarity].glow) })
  if (shape === 'tome') {
    const book = mesh(new THREE.BoxGeometry(0.16, 0.2, 0.05), mat.get('#3b1f4f'), 0, 0, 0)
    book.rotation.set(0.2, -0.5, 0.15)
    g.add(book)
    const pages = mesh(new THREE.BoxGeometry(0.14, 0.18, 0.052), mat.get('#e9e2cf'), 0.012, 0, 0)
    pages.rotation.copy(book.rotation)
    g.add(pages)
    const sigil = mesh(new THREE.OctahedronGeometry(0.03), glow, 0, 0, 0.04)
    sigil.rotation.copy(book.rotation)
    g.add(sigil)
  } else {
    const crystal = mesh(new THREE.OctahedronGeometry(0.08), glow)
    crystal.scale.y = 1.6
    g.add(crystal)
  }
  const halo = mesh(new THREE.TorusGeometry(0.13, 0.006, 4, 32), mat.get(C.electric, { glow: 1 }))
  halo.rotation.x = Math.PI / 2
  halo.position.y = -0.17
  g.add(halo)
  return g
}
