# Portfolio_Mildsugar: Akash Mhatre's portfolio

A soft, rounded, character-led developer portfolio for Akash Mhatre (Senior
Full Stack Developer, Vue.js Developer, Pune) that recreates the layout,
motion and interactions of [mildsugardesign.jp](https://mildsugardesign.jp/)
with Akash's own identity, projects and copy.

**Stack:** Vue 3 (`<script setup>`, JavaScript), Vite 8, Vue Router 5, GSAP 3
with ScrollTrigger, self-hosted fonts (LINE Seed JP, Righteous, Caveat via
`@fontsource`). three.js renders the hero character (a relief built from one
picture, or optionally a GLB model) and is lazy-loaded on the home page only.

## Run it

Requires Node 20.19 or newer (`.nvmrc` pins 24).

```bash
nvm use
npm install
npm run dev       # http://localhost:5180
npm run build     # production build in dist/
npm run preview   # serve dist/ on http://localhost:5181
```

## What is on the site

| Route | What it is |
| --- | --- |
| `/` | The hero: an orange "Hey!" loading curtain, a room with the character standing in front of the desk (breathing, blinking and looking at the pointer), a cursor-following "Hey!" bubble, and a click that makes the character hop and turn while the profile panel slides in from the right (up from the bottom on phones). Night mode between 21:00 and 04:00, or with `?mode=night`. |
| `/work` | A full-screen slideshow driven by the wheel, swipes, arrow keys or the dot nav: About, Approach, Stack, nine projects, and Contact. Each slide has a 120 px orange marquee behind it. `?slide=<id>` deep-links a slide. |
| `/work/about`, `/work/approach`, `/work/stack` | Long-form pages: word-masked title reveal, two-column body groups that reveal on scroll, the "next" teaser and a "Back to work" link. |
| `/work/<project-id>` | A case study per project: overview, problem, solution, architecture, stack, features, challenges, decisions, numbers, screenshots and links. |

Between routes an orange wipe covers the page from the bottom and lifts from
the top, like the reference's Barba transition.

## Where the content lives

| File | Holds |
| --- | --- |
| `src/data/profile.js` | identity, skills and per-tool notes, experience, education, approach steps (facts from the resume) |
| `src/data/projects.js` | the nine case studies (facts from each project's README and source) |
| `src/data/shots.js` and `public/shots/` | project screenshots (WebP) |
| `src/data/site.js` | all copy: header, loading, home panel, slide titles, marquees, tags, contact, menu, footer |
| `src/data/character.js` | which character pipeline to use, where its assets are and the picture's rig landmarks (see `CHARACTER.md`) |
| `public/character/akash.webp`, `scripts/character/` | the character picture, and the source image and scripts that cut it out |
| `public/Akash-Mhatre-Resume.pdf` | the resume download |

## Structure

```
src/
  App.vue                 header, route transition wipe, route announcer
  router.js               routes and titles
  styles/                 reset and global tokens (colours, fonts, pills, stalker, roll links)
  lib/                    gsap registration, environment helpers (night, mobile, reduced motion)
  composables/            useMenu (elastic menu), useStalker (cursor bubble), useMarquee,
                          useSlideshow (the /work engine), useReveal (scroll reveals)
  components/             SiteHeader, LoadingScreen, RollLink, ArrowIcon, ContactLinks,
                          slides/ (ProjectTile, MiniCharacter, ApproachRing, StackCluster),
                          single/ (SingleLayout, SingleHead, BodyGroup, NextBlock, StackGroup)
  character/              RoomBackdrop, CharacterRenderer, SleepIcon,
                          imageCutout.js + imageRelief.js + imageCharacter.js (the picture relief, three.js),
                          videoCharacter.js (clip player), glbCharacter.js (three.js), VectorCharacter (stand-in)
  pages/                  HomePage, WorkPage, AboutPage, ApproachPage, StackPage, CasePage, NotFoundPage
```

## Design tokens

From the reference: background `#f7f5f1`, text `#3c3728`, accent `#fea831`,
ease `cubic-bezier(.25,.46,.45,.94)`. Body font LINE Seed JP, display font
Righteous (`.u-en`). Breakpoints 767 px (phone), 980 px, 430 px, 320 px, plus
`max-height` 680/670 px cases for short phones.

## The character

The reference has no 3D model to reuse; it draws pre-rendered transparent
video onto a canvas, and that footage is the studio's artwork. This site ships
Akash's own character instead: one picture, cut out and turned into an
animated relief with three.js and GSAP (depth and parallax, a head that turns
on its neck, breathing, blinking, a click pose, sleeping at night). It also
supports the reference's clip pipeline and a GLB pipeline, with a vector
stand-in as the last resort. `CHARACTER.md` has the full audit, how the relief
works and how to replace the picture.

## Accessibility and motion

Skip-free single-page flow with a focusable `<main>`, a live route announcer,
keyboard access to the character (Enter or Space), the menu (Escape closes,
`inert` when closed) and the slideshow (arrow keys). `prefers-reduced-motion`
shortens every tween to a cut, disables the marquee drift and the idle
animations.

## Deploy

Vercel, static. `vercel.json` rewrites every path to `index.html` for the
SPA router, sets security headers and long caches for `/assets`, `/shots`,
`/character` and `/models`. Build command `npm run build`, output `dist`.
