/**
 * What every 3D view of DataQuest shares: renderer, lights, the platform with
 * its rarity aura, an orbit camera fitted to a character, a render loop that
 * draws only when needed (and only while on screen), and full cleanup.
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary'

/** DataQuest palette (preto, azul-marinho, azul elétrico e roxo). */
export const C = {
  void: '#05060B',
  navy: '#0C1630',
  electric: '#00D9FF',
  violet: '#A855F7',
  ember: '#ff8a4c',
  steel: '#b4bccb',
}

/** Rarity reads by glow and tint as well as colour (the UI also names it). */
export const RARITY: Record<GearRarity, { color: string; tint: number; glow: number }> = {
  common: { color: '#b4bccb', tint: 0, glow: 0 },
  rare: { color: '#00D9FF', tint: 0.55, glow: 0.18 },
  epic: { color: '#A855F7', tint: 0.6, glow: 0.28 },
  legendary: { color: '#f5c542', tint: 0.6, glow: 0.3 },
}

export const HERO_HEIGHT = 1.7

/** Thrown when WebGL cannot start; the caller shows a 2D fallback instead. */
export class WebGLUnavailableError extends Error {
  name = 'WebGLUnavailableError'
}

export type Disposable = THREE.Material | THREE.BufferGeometry | THREE.Texture
export type Track = <T extends Disposable>(x: T) => T

export interface Viewport {
  scene: THREE.Scene
  track: Track
  /** Called every frame while animating; return nothing. */
  onFrame(cb: (dt: number) => void): void
  requestRender(): void
  setAura(rarity: GearRarity | null): void
  resetView(): void
  rotateBy(radians: number): void
  zoomBy(factor: number): void
  dispose(): void
}

export function createViewport(host: HTMLElement, options: {
  reducedMotion?: boolean
  /** Let the player orbit and zoom (off for the small monster views). */
  interactive?: boolean
  /** Extra width to keep in frame (weapons, a relic). */
  halfWidth?: number
  /** Accent of the platform ring when no rarity is shown. */
  accent?: string
  label: string
  onContextLost?: () => void
}): Viewport {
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
  canvas.setAttribute('aria-label', options.label)
  canvas.setAttribute('role', 'img')
  host.appendChild(canvas)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(C.void, 7, 16)
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
  const target = new THREE.Vector3(0, 0.82, 0)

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
  const platform = buildPlatform(track, options.accent ?? C.electric)
  scene.add(platform.group)

  const interactive = options.interactive !== false
  const controls = new OrbitControls(camera, canvas)
  controls.enabled = interactive
  controls.enablePan = false
  controls.enableDamping = interactive && !options.reducedMotion
  controls.dampingFactor = 0.08
  controls.rotateSpeed = 0.8
  controls.minPolarAngle = 1.0
  controls.maxPolarAngle = 1.72
  controls.target.copy(target)
  if (!interactive) canvas.style.touchAction = 'auto'

  let needsRender = true
  const requestRender = () => { needsRender = true }
  controls.addEventListener('change', requestRender)

  // Fit the whole character (tall hats included) in view for the current aspect ratio.
  function fit(resetPosition: boolean) {
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
    const halfH = (HERO_HEIGHT + 0.45) / 2
    const halfW = options.halfWidth ?? 1.1
    const dist = Math.max(halfH / Math.tan(halfFov), halfW / (Math.tan(halfFov) * camera.aspect)) + 0.2
    controls.minDistance = dist * 0.8
    controls.maxDistance = dist * 1.35
    if (resetPosition) {
      camera.position.set(Math.sin(0.35) * dist, target.y + 0.35, Math.cos(0.35) * dist)
      controls.target.copy(target)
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

  // Animation runs only while the canvas is on screen and the tab is visible: it saves the phone battery.
  const frames: ((dt: number) => void)[] = []
  let onScreen = true
  let disposed = false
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
    if (!options.reducedMotion && frames.length) {
      for (const f of frames) f(dt)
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
    scene,
    track,
    onFrame(cb) { frames.push(cb) },
    requestRender,
    setAura(rarity) { platform.setAura(rarity); requestRender() },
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
      disposeObject(scene)
      owned.forEach((x) => x.dispose())
      owned.clear()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

export function glowMat(color: string, glow: number, track: <T extends THREE.Material>(x: T) => T) {
  return track(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, flatShading: true, roughness: 0.4, metalness: 0.2 }))
}

/**
 * The platform ring takes the colour of the best piece worn; epic and
 * legendary gear also raise a slow spiral of motes around the character.
 */
function buildPlatform(track: Track, accent: string) {
  const group = new THREE.Group()
  const base = new THREE.Mesh(track(new THREE.CylinderGeometry(1.0, 1.08, 0.08, 40)), track(new THREE.MeshStandardMaterial({ color: C.navy, roughness: 0.95 })))
  base.position.y = -0.04
  group.add(base)
  const ringMat = glowMat(accent, 1.2, track)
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
      const color = rarity && rarity !== 'common' ? RARITY[rarity].color : accent
      ringMat.color.set(color)
      ringMat.emissive.set(color)
      motes.visible = rarity === 'epic' || rarity === 'legendary'
      motesMat.color.set(rarity === 'legendary' ? RARITY.legendary.color : C.violet)
    },
    spin(dt: number) { motes.rotation.y += dt * 0.35 },
  }
}

/** Frees the geometry, materials and textures under `root`. Disposing twice is harmless. */
export function disposeObject(root: THREE.Object3D) {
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

// GLTFLoader strips "." from node names (handslot.r becomes handslotr).
export const sanitize = (name: string) => THREE.PropertyBinding.sanitizeNodeName(name)

/** Scales a loaded character to HERO_HEIGHT with its feet on the platform, centred. */
export function standOnPlatform(model: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(model)
  model.scale.setScalar(HERO_HEIGHT / box.getSize(new THREE.Vector3()).y)
  const box2 = new THREE.Box3().setFromObject(model)
  model.position.y -= box2.min.y
  const center = box2.getCenter(new THREE.Vector3())
  model.position.x -= center.x
  model.position.z -= center.z
}
