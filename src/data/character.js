/**
 * Hero character configuration.
 *
 * The reference site (mildsugardesign.jp) draws its character from pre-rendered
 * transparent video clips onto a 2D canvas; there is no 3D model file on that
 * site to reuse, and its clips are the studio's own artwork. This portfolio
 * supports the same clip pipeline, a glTF/GLB model rendered with three.js, one
 * transparent picture turned into an animated relief with three.js (what ships
 * today), and a vector stand-in used when none of those is configured.
 * See CHARACTER.md for the asset spec.
 *
 * mode: 'auto' | 'video' | 'glb' | 'image' | 'vector'
 */
export const character = {
  mode: 'auto',

  // One transparent picture of the character standing, facing the viewer.
  // Positions are fractions of the picture: x from its left edge, y from its top.
  image: {
    src: '/character/akash.webp',
    size: { width: 531, height: 1280 },
    // Where the figure stands in the square stage: its crown and its soles, from the top.
    frame: { top: 0.07, bottom: 0.845 },
    // The point the head turns around. Leave out to use the narrowest row under the face.
    neck: { x: 0.452, y: 0.306 },
    // Eye centres and radii, for blinking. Leave `eyes` empty to switch blinking off.
    eyes: [
      { x: 0.323, y: 0.198 },
      { x: 0.5066, y: 0.1941 },
    ],
    eyeSize: { x: 0.0301, y: 0.0156 },
    // How far the relief stands out; 1 is the default, 0 is a flat card.
    depth: 1,
    // The small portraits on the /work slides are crops of the same picture:
    // `head` (About) is the head and shoulders, `bust` (Contact) ends below the pockets.
    crops: {
      head: { x: 0.049, y: 0, w: 0.791, h: 0.391 },
      bust: { x: 0, y: 0, w: 1, h: 0.648 },
    },
    // Skin tone beside the eyes, for the eyelids those portraits blink with.
    skin: '#f5b98c',
  },

  // Transparent alpha-video clips, without extension: `.webm` (VP9 with alpha)
  // is used everywhere except Safari, which gets `.mov` (HEVC with alpha).
  // Square clips (for example 1440x1440) match the reference framing.
  video: {
    typing: '',           // e.g. '/character/typing'   (loops while idle)
    idle: [],             // e.g. ['/character/rhythm', '/character/stretching'] (one plays every 17 s)
    click: '',            // e.g. '/character/click-pose' (plays once on click, panel opens at 50%)
    nightClick: '',       // e.g. '/character/night-click-pose'
    sleepImage: '',       // e.g. '/character/sleep.png' (still shown at night before the click)
  },

  // A glTF/GLB model rendered with three.js (lazy-loaded only when `url` is set).
  glb: {
    url: '',              // e.g. '/models/akash.glb'
    draco: '',            // optional Draco decoder path, e.g. '/draco/'
    clips: { typing: 'typing', idle: ['idle'], click: 'wave', nightClick: 'wake' },
    scale: 1,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    camera: { fov: 30, position: [0, 1.35, 4.6], target: [0, 1.05, 0] },
  },
}

export function resolveCharacterMode(cfg = character) {
  if (cfg.mode !== 'auto') return cfg.mode
  if (cfg.video.typing && cfg.video.click) return 'video'
  if (cfg.glb.url) return 'glb'
  if (cfg.image.src) return 'image'
  return 'vector'
}
