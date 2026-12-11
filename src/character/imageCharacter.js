import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { gsap } from '@/lib/gsap'
import { hasFinePointer, prefersReducedMotion } from '@/lib/env'
import { buildRelief } from './imageRelief'

const IDLE_EVERY = 17 // seconds between idle clips, as on the reference
const HALF = 0.5 // the panel opens when the click pose is half done
const FOV = 30
const VIEW = 4 // world height the square canvas shows at the figure
const MAX_PIXEL_RATIO = 2
const LOOK_SPEED = 6 // how quickly the head catches up with the pointer
// The picture has no sides, so the turn is kept small: the body this far, the head this much further.
const MAX_BODY_TURN = 0.18
const MAX_HEAD_TURN = 0.24
const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v))

const vertexShader = /* glsl */ `
  uniform vec3 uHead;    // head rotation around the neck: x nods, y turns, z tilts
  uniform vec3 uNeck;
  uniform vec2 uChest;
  uniform float uBreath; // 0 breathed out, 1 breathed in
  attribute vec3 aRig;   // x head, y chest, z rides up with a breath
  varying vec2 vUv;
  varying vec3 vNormal;

  mat3 rotate(vec3 a) {
    vec3 s = sin(a);
    vec3 c = cos(a);
    mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x);
    mat3 ry = mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y);
    mat3 rz = mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
    return rz * ry * rx;
  }

  void main() {
    vUv = uv;
    vec3 p = position;
    // breathing: the chest swells and everything above it rides up a little
    p.x += (p.x - uChest.x) * 0.02 * uBreath * aRig.y;
    p.z *= 1.0 + 0.07 * uBreath * aRig.y;
    p.y += 0.0035 * uBreath * aRig.z;
    // the head turns around the neck; scaling the angle by the weight bends the neck smoothly
    mat3 turn = rotate(uHead * aRig.x);
    p = uNeck + turn * (p - uNeck);
    vNormal = normalize(normalMatrix * (turn * normal));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 uEyes[2];   // eye centres in uv
  uniform vec2 uEyeSize;   // eye radii in uv; zero when no eyes are configured
  uniform float uBlink;    // 0 open, 1 closed
  uniform vec3 uLash;
  uniform vec3 uTint;      // multiplies the picture (night)
  uniform vec3 uLight;     // key light direction, view space
  uniform float uShade;    // how strongly the relief is re-lit as it turns
  uniform vec3 uRim;       // warm light from the desk lamp at night
  varying vec2 vUv;
  varying vec3 vNormal;

  // Draws an eyelid over one eye. The lid is the skin around the eye carried
  // inwards (each point takes the colour found just outside the eye, in its own
  // direction), so it matches its surroundings. It comes down from above, and a
  // little up from below, and the two meet on a shallow arc.
  vec3 eyelid(vec3 col, vec2 centre) {
    vec2 r = uEyeSize * 1.18;
    vec2 q = (vUv - centre) / r;
    float d = length(q);
    float eye = 1.0 - smoothstep(0.9, 1.05, d);
    if (eye <= 0.0 || uBlink <= 0.0) return col;
    vec2 ring = r * 1.24;
    vec3 around = 0.25 * (texture2D(map, centre + vec2(ring.x, 0.0)).rgb + texture2D(map, centre - vec2(ring.x, 0.0)).rgb
      + texture2D(map, centre + vec2(0.0, ring.y)).rgb + texture2D(map, centre - vec2(0.0, ring.y)).rgb);
    vec3 skin = mix(around, texture2D(map, centre + (q / max(d, 0.001)) * ring).rgb, smoothstep(0.0, 0.6, d)) * 0.985;
    q.y = -q.y; // uv runs upwards, the lid comes down
    float rest = 0.4 - 0.32 * q.x * q.x;
    float upper = mix(-1.3, rest, uBlink);
    float lower = mix(1.3, rest, smoothstep(0.5, 1.0, uBlink));
    float lid = max(1.0 - smoothstep(upper - 0.07, upper + 0.07, q.y), smoothstep(lower - 0.07, lower + 0.07, q.y));
    col = mix(col, skin, lid * eye);
    float lash = (1.0 - smoothstep(0.05, 0.14, abs(q.y - upper))) * smoothstep(0.1, 0.45, uBlink) * (1.0 - smoothstep(0.8, 1.0, abs(q.x)));
    return mix(col, uLash, lash * eye);
  }

  void main() {
    vec4 tex = texture2D(map, vUv);
    if (tex.a < 0.004) discard;
    vec3 col = tex.rgb;
    if (uEyeSize.x > 0.0) {
      col = eyelid(col, uEyes[0]);
      col = eyelid(col, uEyes[1]);
    }
    // The picture already carries its lighting. Add only the difference between this
    // surface and one facing the viewer, so the relief shades as it turns.
    vec3 n = normalize(vNormal);
    float lit = 1.0 + uShade * (dot(n, uLight) - uLight.z);
    col *= clamp(lit, 0.62, 1.22) * uTint;
    float edge = pow(clamp(1.0 - n.z, 0.0, 1.0), 1.5);
    col += uRim * edge * max(dot(n, normalize(vec3(0.85, 0.25, 0.35))), 0.0);
    gl_FragColor = vec4(col, tex.a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`

const shadowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const shadowFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(1.0 - smoothstep(0.0, 1.0, d), 1.6) * uOpacity;
    gl_FragColor = vec4(0.0, 0.0, 0.0, a);
  }
`

/** True when a WebGL 2 context can be made (three.js needs one). */
export function webglAvailable() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

/**
 * Renders the character from one transparent picture with three.js.
 *
 * The cut-out becomes a relief mesh (see imageRelief.js), so it has depth and
 * shows parallax; a small rig in the vertex shader lets the head turn on the
 * neck and the chest breathe; a fragment shader draws eyelids for blinking.
 * GSAP drives a handful of pose numbers and the loop below applies them:
 * breathing and swaying always, a blink every few seconds, an idle clip every
 * 17 s, the head following the pointer, and the click pose that opens the
 * panel at its halfway point. At night the character sleeps until clicked.
 */
export function createImageDriver({ canvas, cutout, config, night, onClickHalf }) {
  const reduced = prefersReducedMotion()
  const frame = config.frame
  const height = (frame.bottom - frame.top) * VIEW // the figure's height in world units

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = SRGBColorSpace

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50)
  // The soles (y = 0) land on frame.bottom; the camera looks level, like the picture was shot.
  const eyeLevel = (frame.bottom - 0.5) * VIEW
  camera.position.set(0, eyeLevel, VIEW / (2 * Math.tan((FOV * Math.PI) / 360)))
  camera.lookAt(0, eyeLevel, 0)

  const map = new Texture(cutout.image)
  map.colorSpace = SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  map.needsUpdate = true

  const relief = buildRelief(cutout, { neck: config.neck, depth: config.depth })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(relief.positions, 3))
  geometry.setAttribute('uv', new BufferAttribute(relief.uvs, 2))
  geometry.setAttribute('aRig', new BufferAttribute(relief.rig, 3))
  geometry.setIndex(new BufferAttribute(relief.indices, 1))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()

  const eyes = config.eyes?.length === 2 ? config.eyes : null
  const uniforms = {
    map: { value: map },
    uHead: { value: new Vector3() },
    uNeck: { value: new Vector3(relief.neck[0], relief.neck[1], 0) },
    uChest: { value: new Vector2(relief.chest[0], relief.chest[1]) },
    uBreath: { value: 0 },
    uEyes: { value: (eyes || [{ x: 0, y: 0 }, { x: 0, y: 0 }]).map((e) => new Vector2(e.x, 1 - e.y)) },
    uEyeSize: { value: eyes ? new Vector2(config.eyeSize.x, config.eyeSize.y) : new Vector2() },
    uBlink: { value: 0 },
    uLash: { value: new Color('#3a251d') },
    uTint: { value: night ? new Color(0.5, 0.56, 0.8) : new Color(1, 1, 1) },
    uLight: { value: new Vector3(-0.45, 0.55, 0.7).normalize() },
    uShade: { value: 0.24 },
    uRim: { value: night ? new Color(0.5, 0.3, 0.1) : new Color(0, 0, 0) },
  }
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, premultipliedAlpha: true })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false // the vertex shader moves it; it is always on screen anyway

  // The figure's origin is between its soles, so it turns, leans and squashes from the floor.
  const body = new Group()
  body.add(mesh)
  scene.add(body)

  const shadowMaterial = new ShaderMaterial({
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: shadowVertex,
    fragmentShader: shadowFragment,
    transparent: true,
    depthWrite: false,
  })
  const shadow = new Mesh(new PlaneGeometry(1, 1), shadowMaterial)
  shadow.rotation.x = -Math.PI / 2
  shadow.renderOrder = -1
  scene.add(shadow)
  const shadowWidth = relief.width * height * 1.45
  const shadowOpacity = night ? 0.34 : 0.26

  // Pose numbers. Each group is driven by its own tweens and they are added up
  // in apply(), so the layers (breathing, clips, blinks, the pointer) never fight over a property.
  const idle = { breath: 0, sway: 0 }
  const act = { y: 0, sx: 1, sy: 1, rotY: 0, rotZ: 0, headX: 0, headY: 0, headZ: 0 }
  const lids = { blink: 0 }
  const look = { x: 0, y: 0, toX: 0, toY: 0, weight: night ? 0 : 1 }
  if (night) Object.assign(act, { headX: 0.3, headZ: 0.1, rotZ: 0.014 })
  if (night) lids.blink = 1

  function apply() {
    const lx = look.x * look.weight
    const ly = look.y * look.weight
    body.position.set(idle.sway * 0.006 * height, act.y * height, 0)
    body.rotation.set(ly * 0.03, clamp(act.rotY + lx * 0.07, MAX_BODY_TURN), act.rotZ + idle.sway * 0.012)
    body.scale.set(height * act.sx, height * act.sy, height * act.sx)
    uniforms.uHead.value.set(act.headX + ly * 0.1, clamp(act.headY + lx * 0.17, MAX_HEAD_TURN), act.headZ - idle.sway * 0.014)
    uniforms.uBreath.value = idle.breath
    uniforms.uBlink.value = lids.blink
    // the shadow stays on the floor and thins out when the feet leave it
    const lift = Math.min(1, act.y * 6)
    shadow.position.set(body.position.x, 0.004 * height, 0.02 * height)
    shadow.scale.set(shadowWidth * (1 - lift * 0.3), shadowWidth * 0.6 * (1 - lift * 0.3), 1)
    shadowMaterial.uniforms.uOpacity.value = shadowOpacity * (1 - lift * 0.55)
  }

  let dirty = true
  let resolveReady
  const ready = new Promise((r) => (resolveReady = r))
  function tick(_time, deltaMs) {
    if (reduced && !dirty) return // nothing moves: draw on demand only
    const k = 1 - Math.exp((-LOOK_SPEED * Math.min(deltaMs, 100)) / 1000)
    look.x += (look.toX - look.x) * k
    look.y += (look.toY - look.y) * k
    apply()
    renderer.render(scene, camera)
    dirty = false
    resolveReady()
  }

  function resize() {
    const size = canvas.clientWidth || 900
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO))
    renderer.setSize(size, size, false)
    dirty = true
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  // ---- motion ---------------------------------------------------------------
  const loops = []
  let blinkCall = null
  let idleCall = null
  let clip = null
  let clicked = false
  let halfSent = false

  function blink() {
    gsap.timeline().to(lids, { blink: 1, duration: 0.07, ease: 'power2.in' }).to(lids, { blink: 0, duration: 0.13, ease: 'power2.out' })
    blinkCall = gsap.delayedCall(2.4 + Math.random() * 3, blink)
  }

  const idleClips = [
    // rhythm: the head rocks from side to side with a small bounce
    (tl) =>
      tl
        .to(act, { headZ: 0.1, duration: 0.3, ease: 'sine.inOut' })
        .to(act, { headZ: -0.1, duration: 0.36, ease: 'sine.inOut', yoyo: true, repeat: 3 })
        .to(act, { headZ: 0, duration: 0.3, ease: 'sine.inOut' })
        .to(act, { sy: 0.985, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 7 }, 0.3),
    // stretch: up on the toes, chin up
    (tl) =>
      tl
        .to(act, { y: 0.012, sy: 1.04, sx: 0.985, headX: -0.16, duration: 0.6, ease: 'power2.out' })
        .to(act, { y: 0, sy: 1, sx: 1, headX: 0, duration: 0.6, ease: 'power2.inOut' }, '+=0.7'),
    // a look around the room
    (tl) =>
      tl
        .to(act, { headY: -0.2, rotY: -0.08, duration: 0.6, ease: 'power2.inOut' })
        .to(act, { headY: 0.2, rotY: 0.08, duration: 0.9, ease: 'power2.inOut' }, '+=0.5')
        .to(act, { headY: 0, rotY: 0, duration: 0.6, ease: 'power2.inOut' }, '+=0.5'),
  ]
  function playIdle() {
    if (clicked) return
    clip = gsap.timeline({ onComplete: () => (idleCall = gsap.delayedCall(IDLE_EVERY, playIdle)) })
    idleClips[Math.floor(Math.random() * idleClips.length)](clip)
  }

  function sendHalf() {
    if (halfSent) return
    halfSent = true
    onClickHalf?.()
  }

  // The click pose: (wake up at night,) crouch, hop with happy closed eyes, land, then turn to the panel.
  function playClick() {
    const tl = gsap.timeline({ onComplete: () => (blinkCall = gsap.delayedCall(2, blink)) })
    let t = 0
    if (night) {
      tl.to(lids, { blink: 0.35, duration: 0.3, ease: 'power1.inOut' }, 0.1)
        .to(lids, { blink: 1, duration: 0.18 }, 0.5)
        .to(lids, { blink: 0, duration: 0.22, ease: 'power2.out' }, 0.8)
        .to(act, { headX: -0.1, headZ: 0, rotZ: 0, duration: 0.7, ease: 'power2.inOut' }, 0.3)
        .to(act, { sy: 1.045, sx: 0.98, y: 0.008, duration: 0.55, ease: 'power2.out' }, 0.45)
        .to(act, { sy: 1, sx: 1, y: 0, headX: 0, duration: 0.45, ease: 'power2.inOut' }, 1.1)
      t = 1.55
    } else {
      tl.to(act, { headX: 0, headY: 0, headZ: 0, rotY: 0, y: 0, duration: 0.16, ease: 'power2.out' }, 0)
    }
    tl.to(act, { sy: 0.93, sx: 1.045, duration: 0.16, ease: 'power2.out' }, t)
      .to(act, { y: 0.075, duration: 0.3, ease: 'power2.out' }, t + 0.16)
      .to(act, { sy: 1.05, sx: 0.97, headX: -0.08, duration: 0.2, ease: 'power2.out' }, t + 0.16)
      .to(lids, { blink: 1, duration: 0.1 }, t + 0.14)
      .to(act, { y: 0, duration: 0.24, ease: 'power2.in' }, t + 0.46)
      .to(act, { sy: 0.95, sx: 1.035, duration: 0.09, ease: 'power1.out' }, t + 0.7)
      .to(act, { sy: 1, sx: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' }, t + 0.79)
      .to(act, { rotY: 0.17, headY: 0.08, headZ: -0.11, headX: 0, duration: 0.7, ease: 'power3.out' }, t + 0.5)
      .to(lids, { blink: 0, duration: 0.16, ease: 'power2.out' }, t + 0.95)
      .to(act, { rotY: 0.13, headZ: -0.07, duration: 0.9, ease: 'power2.inOut' }, t + 1.4)
      .to(look, { weight: 0.4, duration: 0.6 }, t + 1.4)
    tl.call(sendHalf, [], tl.duration() * HALF)
    return tl
  }

  let rect = null
  let rectAt = 0
  function onPointer(e) {
    const now = performance.now()
    if (!rect || now - rectAt > 250) {
      rect = canvas.getBoundingClientRect()
      rectAt = now
    }
    // measured from the face, so the character looks at the pointer
    const faceX = rect.left + rect.width / 2
    const faceY = rect.top + rect.height * (frame.top + (frame.bottom - frame.top) * 0.16)
    look.toX = Math.max(-1, Math.min(1, (e.clientX - faceX) / (window.innerWidth * 0.5)))
    look.toY = Math.max(-1, Math.min(1, (e.clientY - faceY) / (window.innerHeight * 0.5)))
  }

  if (!reduced) {
    loops.push(gsap.fromTo(idle, { breath: 0 }, { breath: 1, duration: night ? 3.2 : 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
    loops.push(gsap.fromTo(idle, { sway: -1 }, { sway: 1, duration: 4.2, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
    if (!night) {
      blinkCall = gsap.delayedCall(2, blink)
      idleCall = gsap.delayedCall(IDLE_EVERY, playIdle)
    }
    if (hasFinePointer()) window.addEventListener('pointermove', onPointer, { passive: true })
  }
  gsap.ticker.add(tick)

  const raycaster = new Raycaster()
  const pointer = new Vector2()

  if (import.meta.env.DEV) window.__character = { act, lids, idle, look, redraw: () => (dirty = true) }

  return {
    ready,
    // A ray through the pointer has to land on an opaque part of the picture.
    hitTest(clientX, clientY) {
      const r = canvas.getBoundingClientRect()
      pointer.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1))
      if (Math.abs(pointer.x) > 1 || Math.abs(pointer.y) > 1) return false
      body.updateMatrixWorld()
      raycaster.setFromCamera(pointer, camera)
      return raycaster.intersectObject(mesh, false).some((hit) => hit.uv && cutout.isSolid(hit.uv.x, 1 - hit.uv.y))
    },
    click() {
      if (clicked) return
      clicked = true
      blinkCall?.kill()
      idleCall?.kill()
      clip?.kill()
      if (reduced) {
        Object.assign(act, { y: 0, sx: 1, sy: 1, rotY: 0.13, rotZ: 0, headX: 0, headY: 0.08, headZ: -0.07 })
        lids.blink = 0
        dirty = true
        sendHalf()
        return
      }
      clip = playClick()
    },
    destroy() {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onPointer)
      ro.disconnect()
      loops.forEach((t) => t.kill())
      blinkCall?.kill()
      idleCall?.kill()
      clip?.kill()
      gsap.killTweensOf([idle, act, lids, look])
      geometry.dispose()
      material.dispose()
      map.dispose()
      shadow.geometry.dispose()
      shadowMaterial.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      if (import.meta.env.DEV) delete window.__character
    },
  }
}
