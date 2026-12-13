import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PrivacyView from '../views/PrivacyView.vue'
import ContactView from '../views/ContactView.vue'
import DashboardView from '../views/DashboardView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    { path: '/', component: HomeView },
    { path: '/privacy', component: PrivacyView },
    { path: '/contact', component: ContactView },
    { path: '/workspace', component: DashboardView },
    { path: '/dashboard', redirect: '/workspace' },
    { path: '/services', redirect: '/workspace#services' },
    { path: '/incidents', redirect: '/workspace#incidents' },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
})

export default router