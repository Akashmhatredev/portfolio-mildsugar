<template>
  <svg class="zzz" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <text class="zzz__z zzz__z--1" x="14" y="104" fill="#fea831">z</text>
    <text class="zzz__z zzz__z--2" x="44" y="76" fill="#fea831">z</text>
    <text class="zzz__z zzz__z--3" x="72" y="46" fill="#fea831">Z</text>
  </svg>
</template>

<style scoped>
.zzz {
  width: 100%;
  height: auto;
  overflow: visible;
}
.zzz__z {
  font-family: var(--font-en);
  font-weight: 700;
  animation: zzz-float 2.4s ease-in-out infinite;
  opacity: 0;
}
.zzz__z--1 {
  font-size: 30px;
}
.zzz__z--2 {
  font-size: 38px;
  animation-delay: 0.5s;
}
.zzz__z--3 {
  font-size: 48px;
  animation-delay: 1s;
}
@keyframes zzz-float {
  0% {
    opacity: 0;
    transform: translate(0, 10px);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(10px, -26px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .zzz__z {
    animation: none;
    opacity: 0.9;
  }
}
</style>
