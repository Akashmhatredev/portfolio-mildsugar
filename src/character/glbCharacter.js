import {
  ACESFilmicToneMapping,
  AmbientLight,
  AnimationClip,
  AnimationMixer,
  Clock,
  DirectionalLight,
  HemisphereLight,
  LoopOnce,
  LoopRepeat,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const IDLE_EVERY = 17000
const HALF = 0.5

/**
 * Renders a glTF/GLB character with three.js on a transparent square canvas,
 * framed like the reference (character centred, head in the upper half).
 * Animation clips are looked up by the names in `config.clips`:
 * `typing` loops, an `idle` clip plays every 17 s, `click` (or `nightClick`)
 * plays once on click and holds; the panel opens when it passes 50 %.
 * CharacterRenderer imports this module lazily, so three.js and the loader
 * cost nothing when no model is configured.
 */
export async function createGlbDriver({ canvas, config, night, onClickHalf }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap

  const scene = new Scene()
  const cam = config.camera || {}
  const camera = new PerspectiveCamera(cam.fov ?? 30, 1, 0.1, 100)
  camera.position.set(...(cam.position || [0, 1.35, 4.6]))
  const target = new Vector3(...(cam.target || [0, 1.05, 0]))
  camera.lookAt(target)

  scene.add(new HemisphereLight(0xffffff, 0x9fb7c4, 1.1))
  scene.add(new AmbientLight(0xffffff, 0.25))
  const key = new DirectionalLight(night ? 0xffc27a : 0xfff3e0, night ? 1.4 : 2.2)
  key.position.set(3, 6, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  scene.add(key)
  const fill = new DirectionalLight(0xbfe3ea, 0.6)
  fill.position.set(-4, 3, 2)
  scene.add(fill)

  const loader = new GLTFLoader()
  if (config.draco) {
    const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js')
    const draco = new DRACOLoader()
    draco.setDecoderPath(config.draco)
    loader.setDRACOLoader(draco)
  }
  const gltf = await loader.loadAsync(config.url)
  const model = gltf.scene
  model.scale.setScalar(config.scale ?? 1)
  model.position.set(...(config.position || [0, 0, 0]))
  model.rotation.set(...(config.rotation || [0, 0, 0]))
  model.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  scene.add(model)

  const mixer = new AnimationMixer(model)
  const clipByName = (name) => (name ? AnimationClip.findByName(gltf.animations, name) : null)
  const names = config.clips || {}
  const typingClip = clipByName(night ? names.sleep || names.typing : names.typing)
  const idleClips = (names.idle || []).map(clipByName).filter(Boolean)
  const clickClip = clipByName(night ? names.nightClick || names.click : names.click)
  const play = (clip, { loop = false } = {}) => {
    if (!clip) return null
    mixer.stopAllAction()
    const a = mixer.clipAction(clip)
    a.reset()
    a.setLoop(loop ? LoopRepeat : LoopOnce, Infinity)
    a.clampWhenFinished = !loop
    a.play()
    return a
  }
  let action = play(typingClip, { loop: true })
  let clickAction = null
  let idleAction = null
  let idleAt = performance.now()
  let halfSent = false
  let clicked = false

  mixer.addEventListener('finished', (e) => {
    if (e.action === idleAction) {
      idleAction = null
      idleAt = performance.now()
      action = play(typingClip, { loop: true })
    }
  })

  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const clock = new Clock()
  let raf = 0
  let resolveReady
  const ready = new Promise((r) => (resolveReady = r))

  const resize = () => {
    const size = canvas.clientWidth || 900
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(size, size, false)
    camera.aspect = 1
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  function frame() {
    const dt = clock.getDelta()
    mixer.update(dt)
    if (!clicked && !idleAction && idleClips.length && performance.now() - idleAt > IDLE_EVERY) {
      idleAction = play(idleClips[Math.floor(Math.random() * idleClips.length)])
    }
    if (clickAction && !halfSent) {
      const d = clickAction.getClip().duration
      if (d > 0 && clickAction.time / d >= HALF) {
        halfSent = true
        onClickHalf?.()
      }
    }
    renderer.render(scene, camera)
    resolveReady()
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    ready,
    hitTest(clientX, clientY) {
      const r = canvas.getBoundingClientRect()
      pointer.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1))
      raycaster.setFromCamera(pointer, camera)
      return raycaster.intersectObject(model, true).length > 0
    },
    click() {
      if (clicked) return
      clicked = true
      idleAction = null
      clickAction = play(clickClip)
      // Without a click clip, open straight away so the panel still appears.
      if (!clickAction && !halfSent) {
        halfSent = true
        onClickHalf?.()
      }
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mixer.stopAllAction()
      model.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose()
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach((m) => {
            if (!m) return
            Object.values(m).forEach((v) => v?.isTexture && v.dispose())
            m.dispose()
          })
        }
      })
      renderer.dispose()
    },
  }
}
