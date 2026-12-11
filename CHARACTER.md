# The hero character: what the reference ships, and how to add yours

This site recreates the layout, motion and interaction of
[mildsugardesign.jp](https://mildsugardesign.jp/). The brief asked for the
reference's "3D model" to be reused. This file records what the audit found
and exactly which asset to drop in.

## What the reference actually ships

Audited on 2026-11-04 with Chrome (network log, bundle and markup):

| Finding | Detail |
| --- | --- |
| Framework | Astro 6 static site, GSAP 3 + ScrollTrigger, Barba.js page transitions. **No three.js, no WebGL, no GLB/GLTF, no Draco.** |
| "3D character" | Pre-rendered **transparent video clips** drawn frame by frame onto a 2D `<canvas>` (`getContext("2d")`). Square 1440×1440 clips: `typing` (loops), `rhythm` and `stretching` (one plays every 17 s), `click-pose` (plays once on click and holds its last frame), `night_click-pose`, plus a still `character_sleep.png` for night. WebM (VP9 alpha) everywhere, `.mov` (HEVC alpha) on Safari. |
| Room | A 3840×2160 MP4 (46 s loop, 7.3 MB) by day and a JPG by night. |
| Hit testing | Pixel alpha of the canvas (`getImageData(...).data[3] > 10`). |
| Panel trigger | The click clip's `currentTime / duration >= 0.5`. |
| Night mode | 21:00–04:00 local, or `?mode=night` / `?mode=afternoon`. |
| Other media | Case slide icons (PNG) and two short clips (`about`, `contact`). |

So there is no model file to extract: only rendered video exists on the site,
and that video (like the room and the icons) is the studio's own artwork.
Their `robots.txt` also carries Cloudflare content signals reserving rights.
Copying those files into this portfolio would be copyright infringement, so
the site does not do it, and nothing here was derived from their pixels.

## What this site does instead

`src/data/character.js` selects one of four pipelines (`mode: 'auto'` picks
the first that is configured):

1. **`video`**: the reference's exact mechanism, ported in
   `src/character/videoCharacter.js` (same clip roles, preload strategy,
   17 s idle timer, alpha hit test, 50 % panel trigger, night still).
2. **`glb`**: a glTF/GLB model rendered with three.js in
   `src/character/glbCharacter.js` (lazy-loaded, framed like the reference,
   animation clips by name, raycast hit test, 50 % panel trigger).
3. **`image`**: one transparent picture of the character, turned into an
   animated relief with three.js in `src/character/imageCharacter.js`.
   **This is what ships today**, built from Akash's own character picture
   (`public/character/akash.webp`). See Option C.
4. **`vector`**: `src/character/VectorCharacter.vue`, an original animated
   SVG stand-in (typing, blinking, stretches, pointer-tracking eyes, a wave on
   click, sleeping at night). It is used only when nothing else is configured
   (clear `image.src` to see it).

The room behind the character is `src/character/RoomBackdrop.vue`, a flat
vector room with day and night palettes. Replace it with your own render by
swapping that component for a `<video>` or `<img>` (keep it 120 % × 120 %,
absolutely centred, so it covers the 10 % offset of the stage). With the
picture character the room gets `standing`: the view moves down and is
anchored to the floor so the figure has something to stand on, the shelf
hangs lower to stay clear of the header, and the plant that would sit behind
the head is left out.

## Option A: video clips (recommended, identical to the reference)

Render your character (Blender, Cinema 4D, Spline, etc.) as PNG sequences
with alpha, **square 1440×1440**, 30 fps, character centred with the head in
the upper half and the body running off the bottom edge:

| Role | Suggested length | Notes |
| --- | --- | --- |
| `typing` | 8–20 s | loops seamlessly; the idle state |
| `rhythm`, `stretching` (any number) | 3–6 s | one plays at random every 17 s, then back to typing |
| `click-pose` | 4–6 s | turns to the viewer and poses; the panel slides in at 50 %, so the pose should read by then; the last frame holds forever |
| `night-click-pose` | 4–6 s | wakes up and poses |
| `sleep.png` | still | night, before the click |

Encode each clip twice (Safari cannot decode VP9 alpha; Chrome cannot decode
HEVC alpha):

```bash
# WebM, VP9 with alpha (Chrome, Edge, Firefox)
ffmpeg -framerate 30 -i typing_%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p \
  -b:v 0 -crf 30 -auto-alt-ref 0 -an typing.webm

# MOV, HEVC with alpha (Safari). On macOS:
ffmpeg -framerate 30 -i typing_%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le typing_prores.mov
ffmpeg -i typing_prores.mov -c:v hevc_videotoolbox -allow_sw 1 -alpha_quality 0.8 -tag:v hvc1 -an typing.mov
```

Put the files in `public/character/` and point the config at them (no
extensions; the player picks `.webm` or `.mov`):

```js
video: {
  typing: '/character/typing',
  idle: ['/character/rhythm', '/character/stretching'],
  click: '/character/click-pose',
  nightClick: '/character/night-click-pose',
  sleepImage: '/character/sleep.png',
},
```

Keep each clip under ~5 MB; the reference's run 2–5 MB.

## Option B: a GLB model

Export a glTF binary with its animations (Blender: File → Export → glTF 2.0,
"Animation" on, clips named `typing`, `idle`, `wave`, `wake`, optionally
`sleep`). Optimise it first:

```bash
npx @gltf-transform/cli optimize akash.glb public/models/akash.glb --compress draco
```

Then configure:

```js
glb: {
  url: '/models/akash.glb',
  draco: '/draco/',            // copy three/examples/jsm/libs/draco/ here if you used Draco
  clips: { typing: 'typing', idle: ['idle'], click: 'wave', nightClick: 'wake' },
  scale: 1, position: [0, 0, 0], rotation: [0, 0, 0],
  camera: { fov: 30, position: [0, 1.35, 4.6], target: [0, 1.05, 0] },
},
```

three.js (about 200 kB gzipped) is only downloaded when `glb.url` is set.
The GLB path has been exercised only without a model (no asset was available
to test with), so expect to tune `scale`, `position` and the camera once a real
file is in place.

## Option C: one picture (what ships today)

The source is a single front view of the character (a 1196×1280 JPEG on a
light background, kept in `scripts/character/akash-source.jpg`). One view has
no sides or back and no second pose, so the driver builds what it can from it:

| Part | How |
| --- | --- |
| Depth | `imageRelief.js` lays a grid over the picture and inflates it from the silhouette (a Poisson solve), so the head and torso stand out further than the arms and legs. The outline stays flat, which keeps the picture's own edge crisp. |
| Turning | Real parallax, but only a little: the body turns up to 0.18 rad and the head 0.24 rad further (`MAX_BODY_TURN`, `MAX_HEAD_TURN`). Beyond that the missing sides start to smear. |
| Rig | In the vertex shader: the head turns, nods and tilts around `neck`; the chest swells with each breath. |
| Eyes | In the fragment shader: eyelids made from the skin around each eye close over it (`eyes`, `eyeSize`). |
| Motion | GSAP drives a few pose numbers: breathing and a slow sway, a blink every 2.4 to 5.4 s, one idle clip every 17 s (head rocking, a stretch, a look around), the head following the pointer, and the click pose (crouch, hop with closed eyes, land, turn to the panel). The panel opens at the pose's halfway point. At night the character sleeps standing and wakes on the click. |
| Hit test | A ray through the pointer must land on an opaque part of the picture. |
| Shadow | A soft blob on the floor that thins out during the hop. |
| Fallbacks | No WebGL 2 (or the three.js chunk fails to load): the picture is drawn flat on a 2D canvas and a click opens the panel at once. Reduced motion: no loops, drawn on demand, the click sets the final pose. |

Files: `src/character/imageCutout.js` (loads the picture, alpha map, flat
fallback), `imageRelief.js` (the mesh), `imageCharacter.js` (scene, shaders,
motion). three.js is tree-shaken into its own chunk (about 145 kB gzipped) and
fetched only on the home page.

The same picture is cropped for the small portraits on `/work`
(`src/components/slides/MiniCharacter.vue`, crops in `image.crops`).

### Replacing the picture

Use a full-body, front-facing picture on a flat, light background, standing,
with both eyes visible. Then (macOS 14 or newer, from `scripts/character/`):

```bash
swiftc -O matte.swift -o matte && ./matte new-source.jpg mask.png   # subject mask (Apple Vision)
npm i --no-save sharp
node refine.mjs new-source.jpg mask.png ../../public/character/akash.webp
```

`refine.mjs` cleans the mask's edge against the background colour, cuts the
background out from between curls of hair, removes the light fringe, crops to
the figure and writes the WebP (about 130 kB). Any other transparent PNG or
WebP of a standing character works too; skip the scripts.

Then set the landmarks in `src/data/character.js`, as fractions of the output
picture (x from the left, y from the top):

```js
image: {
  src: '/character/akash.webp',
  size: { width: 531, height: 1280 },
  frame: { top: 0.07, bottom: 0.845 },   // crown and soles in the square stage
  neck: { x: 0.452, y: 0.306 },          // omit to use the narrowest row under the face
  eyes: [{ x: 0.323, y: 0.198 }, { x: 0.5066, y: 0.1941 }],
  eyeSize: { x: 0.0301, y: 0.0156 },     // radii; set `eyes: []` to switch blinking off
  depth: 1,                              // 0 is a flat card
  crops: { head: { … }, bust: { … } },   // the /work portraits
  skin: '#f5b98c',                       // eyelid colour for those portraits
},
```

In `npm run dev`, `window.__character` exposes the pose groups (`act`,
`lids`, `idle`, `look`) for tuning, for example
`__character.lids.blink = 1` or `__character.act.rotY = 0.18`.

What this pipeline cannot do: wave, type, or show the character from the
side. For that, render clips (Option A) or supply a rigged GLB (Option B).

## Checklist when you swap the asset

- Clips and GLB: keep the square framing. The stage sizes the character to
  `max(100vh, 56.25vw)` and centres it at `translate(-50%, -48%)`. The picture
  character is sized to the window height instead and placed by `image.frame`.
- Make sure the click clip's pose is visible by its halfway point.
- Test `?mode=night` and `?mode=afternoon`.
- Run `npm run build` and check the dev console for decode errors in both
  Chrome and Safari.
