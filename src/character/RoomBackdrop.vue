<script setup>
import { computed } from 'vue'

/**
 * A flat-vector stand-in for the reference's rendered room video: teal wall,
 * white shelf with books and plants, two frames, a desk with monitor and
 * speakers, a window on the right. `night` switches to a dark palette with a
 * warm desk lamp. Drawn at 16:9 and cropped like `object-fit: cover`.
 * `standing` frames the room for a character standing in front of the desk:
 * the view moves down and is anchored to the floor (so the floor shows at any
 * window shape), the shelf hangs a little lower to stay clear of the header,
 * and the plant that would sit right behind the character's head is left out.
 */
const props = defineProps({
  night: { type: Boolean, default: false },
  standing: { type: Boolean, default: false },
})

const day = {
  wallA: '#8ccbd1', wallB: '#a9dbde', floor: '#c9915c', floorEdge: '#b57d4b', skirting: '#efe9df',
  shelf: '#f7f4ee', desk: '#dba46d', deskEdge: '#c48b55', drawer: '#f9f7f2', drawerAlt: '#f2b040',
  sky: '#e3f5f8', skyB: '#fbfdf6', frame: '#fbfaf7', screen: '#e2ebf0', screenLine: '#b9c9d2', ray: 'rgba(255,255,255,0.22)',
  lamp: 'rgba(255,190,90,0)', star: 'rgba(255,255,255,0)', shadow: 'rgba(40,60,70,0.10)',
}
const night = {
  wallA: '#34476b', wallB: '#263756', floor: '#6b4a30', floorEdge: '#553a25', skirting: '#b9b2a4',
  shelf: '#d9d5cc', desk: '#9c7249', deskEdge: '#7f5a39', drawer: '#d8d4cc', drawerAlt: '#d99a3a',
  sky: '#0f1a33', skyB: '#1b2a4b', frame: '#dedad2', screen: '#1d2a3b', screenLine: '#3c5872', ray: 'rgba(255,255,255,0.0)',
  lamp: 'rgba(255,190,90,0.42)', star: 'rgba(255,255,255,0.9)', shadow: 'rgba(0,0,0,0.25)',
}
const c = computed(() => (props.night ? night : day))
const books = [
  [430, 20, 86, '#2b2b2b'], [456, 16, 78, '#e8e4dc'], [478, 22, 96, '#f0b858'], [506, 14, 70, '#3b6bd6'],
  [526, 24, 92, '#d94e3b'], [556, 18, 80, '#8fb3a6'], [580, 20, 100, '#f7f7f7'], [606, 16, 74, '#2b2b2b'],
  [628, 22, 90, '#5f7fd1'], [656, 14, 68, '#f0b858'],
]
</script>

<template>
  <svg class="room-svg" :class="{ 'room-svg--standing': standing }" viewBox="0 0 1920 1080" :preserveAspectRatio="standing ? 'xMidYMax slice' : 'xMidYMid slice'" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" :stop-color="c.wallA" />
        <stop offset="1" :stop-color="c.wallB" />
      </linearGradient>
      <linearGradient id="room-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" :stop-color="c.sky" />
        <stop offset="1" :stop-color="c.skyB" />
      </linearGradient>
      <radialGradient id="room-lamp" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" :stop-color="c.lamp" />
        <stop offset="1" stop-color="rgba(255,190,90,0)" />
      </radialGradient>
    </defs>

    <!-- wall and floor -->
    <rect width="1920" height="1080" fill="url(#room-wall)" />
    <rect y="930" width="1920" height="150" :fill="c.floor" />
    <rect y="930" width="1920" height="14" :fill="c.floorEdge" />
    <rect y="906" width="1920" height="26" :fill="c.skirting" />

    <!-- sunlight from the window -->
    <polygon points="1560,0 1920,0 1920,1080 980,1080" :fill="c.ray" />
    <polygon points="1700,0 1920,0 1920,620 1300,1080 1120,1080" :fill="c.ray" />

    <!-- shelf -->
    <g :transform="standing ? 'translate(0 80)' : undefined">
      <rect x="380" y="300" width="1120" height="22" rx="6" :fill="c.shelf" />
      <rect x="392" y="322" width="1096" height="12" rx="4" :fill="c.shadow" />
      <g v-for="(b, i) in books" :key="i">
        <rect :x="b[0]" :y="300 - b[2]" :width="b[1]" :height="b[2]" rx="3" :fill="b[3]" />
      </g>
      <!-- plants on the shelf -->
      <g v-if="!standing" transform="translate(900 300)">
        <rect x="-26" y="-60" width="52" height="60" rx="10" :fill="c.frame" />
        <ellipse cx="-40" cy="-100" rx="44" ry="26" fill="#5fae5a" transform="rotate(-30 -40 -100)" />
        <ellipse cx="34" cy="-112" rx="48" ry="28" fill="#7fc26a" transform="rotate(25 34 -112)" />
        <ellipse cx="0" cy="-140" rx="34" ry="52" fill="#4f9a4e" />
      </g>
      <g transform="translate(1210 300)">
        <rect x="-30" y="-56" width="60" height="56" rx="10" :fill="c.frame" />
        <circle cx="0" cy="-96" r="46" fill="#6cb865" />
        <circle cx="-34" cy="-80" r="30" fill="#4f9a4e" />
        <circle cx="36" cy="-84" r="28" fill="#8ad07a" />
      </g>
      <g transform="translate(1400 300)">
        <rect x="-22" y="-50" width="44" height="50" rx="8" :fill="c.frame" />
        <circle cx="0" cy="-70" r="34" fill="#6cb865" />
        <circle cx="26" cy="30" r="12" fill="#7fc26a" />
        <circle cx="40" cy="70" r="11" fill="#6cb865" />
        <circle cx="30" cy="110" r="10" fill="#4f9a4e" />
        <circle cx="46" cy="150" r="9" fill="#7fc26a" />
      </g>
    </g>

    <!-- frames on the wall -->
    <rect x="420" y="480" width="180" height="200" rx="10" :fill="c.frame" />
    <rect x="448" y="508" width="124" height="144" rx="4" fill="#f2b040" />
    <rect x="1240" y="440" width="190" height="200" rx="10" :fill="c.frame" />
    <rect x="1268" y="468" width="134" height="144" rx="4" fill="#2f3c56" />
    <polygon points="1290,590 1340,500 1392,590" fill="#f5d55a" />
    <polygon points="1336,590 1372,540 1400,590" fill="#f7f4ee" />

    <!-- window -->
    <rect x="1600" y="60" width="300" height="860" rx="18" :fill="c.frame" />
    <rect x="1626" y="86" width="248" height="390" rx="8" fill="url(#room-sky)" />
    <rect x="1626" y="500" width="248" height="394" rx="8" fill="url(#room-sky)" />
    <g :fill="c.star">
      <circle cx="1680" cy="150" r="4" />
      <circle cx="1760" cy="230" r="3" />
      <circle cx="1830" cy="130" r="3.5" />
      <circle cx="1700" cy="560" r="3" />
      <circle cx="1800" cy="640" r="4" />
      <circle cx="1790" cy="200" r="30" />
    </g>

    <!-- desk -->
    <ellipse cx="1120" cy="720" rx="420" ry="300" fill="url(#room-lamp)" />
    <rect x="760" y="560" width="400" height="210" rx="18" :fill="c.frame" />
    <rect x="782" y="582" width="356" height="156" rx="8" :fill="c.screen" />
    <g :fill="c.screenLine">
      <rect x="806" y="612" width="120" height="10" rx="5" />
      <rect x="806" y="640" width="200" height="10" rx="5" />
      <rect x="836" y="668" width="150" height="10" rx="5" />
      <rect x="836" y="696" width="90" height="10" rx="5" />
    </g>
    <rect x="930" y="770" width="60" height="20" :fill="c.deskEdge" />
    <rect x="360" y="760" width="1180" height="34" rx="8" :fill="c.desk" />
    <rect x="372" y="794" width="1156" height="18" rx="4" :fill="c.deskEdge" />
    <rect x="380" y="812" width="180" height="200" rx="12" :fill="c.drawer" />
    <rect x="394" y="826" width="152" height="80" rx="8" :fill="c.drawerAlt" />
    <rect x="446" y="860" width="48" height="8" rx="4" :fill="c.frame" />
    <rect x="446" y="950" width="48" height="8" rx="4" :fill="c.deskEdge" />
    <rect x="1340" y="812" width="180" height="200" rx="12" :fill="c.drawer" />
    <rect x="1354" y="918" width="152" height="80" rx="8" :fill="c.drawerAlt" />
    <rect x="1406" y="860" width="48" height="8" rx="4" :fill="c.deskEdge" />
    <rect x="1406" y="950" width="48" height="8" rx="4" :fill="c.frame" />
    <!-- speakers -->
    <rect x="600" y="640" width="100" height="120" rx="14" fill="#2b2b2b" />
    <circle cx="650" cy="712" r="30" fill="#4a4a4a" />
    <circle cx="650" cy="712" r="12" fill="#7a7a7a" />
    <rect x="1220" y="640" width="100" height="120" rx="14" fill="#2b2b2b" />
    <circle cx="1270" cy="712" r="30" fill="#4a4a4a" />
    <circle cx="1270" cy="712" r="12" fill="#7a7a7a" />
    <!-- pencil cup, mouse, lamp -->
    <rect x="708" y="700" width="44" height="62" rx="8" fill="#fea831" />
    <line x1="716" y1="700" x2="720" y2="660" stroke="#3b6bd6" stroke-width="6" stroke-linecap="round" />
    <line x1="730" y1="700" x2="734" y2="650" stroke="#d94e3b" stroke-width="6" stroke-linecap="round" />
    <line x1="744" y1="700" x2="746" y2="664" stroke="#4f9a4e" stroke-width="6" stroke-linecap="round" />
    <ellipse cx="1200" cy="748" rx="26" ry="16" :fill="c.frame" />
    <path d="M1170 760 V700 Q1170 620 1240 640" fill="none" stroke="#2b2b2b" stroke-width="8" />
    <ellipse cx="1250" cy="642" rx="36" ry="18" fill="#2b2b2b" transform="rotate(20 1250 642)" />

    <!-- floor plant and box -->
    <rect x="170" y="900" width="130" height="150" rx="22" :fill="c.frame" />
    <path d="M235 900 V760" stroke="#4e9d4b" stroke-width="10" stroke-linecap="round" />
    <ellipse cx="180" cy="700" rx="80" ry="44" fill="#5fae5a" transform="rotate(-35 180 700)" />
    <ellipse cx="290" cy="720" rx="84" ry="44" fill="#6cb865" transform="rotate(30 290 720)" />
    <ellipse cx="236" cy="640" rx="46" ry="84" fill="#4f9a4e" />
    <ellipse cx="150" cy="800" rx="70" ry="38" fill="#4f9a4e" transform="rotate(-20 150 800)" />
    <ellipse cx="320" cy="810" rx="70" ry="38" fill="#7fc26a" transform="rotate(25 320 810)" />
    <rect x="1760" y="840" width="200" height="180" rx="10" :fill="c.desk" />
    <rect x="1760" y="840" width="200" height="22" :fill="c.deskEdge" />
  </svg>
</template>

<style scoped>
.room-svg {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 120%;
  height: 120%;
  transform: translate(-50%, -50%);
}
.room-svg--standing {
  transform: translate(-50%, -64%);
}
</style>
