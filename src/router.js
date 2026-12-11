import { createRouter, createWebHistory } from 'vue-router'
import { projects } from '@/data/projects'
import { site } from '@/data/site'
import HomePage from '@/pages/HomePage.vue'

const titles = {
  home: site.name,
  work: `Work / ${site.name}`,
  about: `About / ${site.name}`,
  approach: `Approach / ${site.name}`,
  stack: `Stack / ${site.name}`,
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomePage, meta: { ns: 'home' } },
    { path: '/work', name: 'work', component: () => import('@/pages/WorkPage.vue'), meta: { ns: 'work' } },
    { path: '/work/about', name: 'about', component: () => import('@/pages/AboutPage.vue'), meta: { ns: 'single' } },
    { path: '/work/approach', name: 'approach', component: () => import('@/pages/ApproachPage.vue'), meta: { ns: 'single' } },
    { path: '/work/stack', name: 'stack', component: () => import('@/pages/StackPage.vue'), meta: { ns: 'single' } },
    {
      path: '/work/:id',
      name: 'case',
      component: () => import('@/pages/CasePage.vue'),
      meta: { ns: 'single' },
      beforeEnter(to) {
        if (!projects.some((p) => p.id === to.params.id)) return { name: 'notfound', params: { pathMatch: to.path.slice(1).split('/') }, replace: true }
      },
    },
    { path: '/:pathMatch(.*)*', name: 'notfound', component: () => import('@/pages/NotFoundPage.vue'), meta: { ns: 'single' } },
  ],
  // Scrolling is handled by the page transition so the new page always starts at the top.
  scrollBehavior: () => false,
})

router.afterEach((to) => {
  let title = titles[to.name]
  if (to.name === 'case') {
    const p = projects.find((x) => x.id === to.params.id)
    title = p ? `${p.name} / ${site.name}` : site.name
  }
  if (to.name === 'notfound') title = `Not found / ${site.name}`
  document.title = title || site.name
})
