import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '../utils/auth'
import LoginView from '../views/LoginView.vue'
import HomeView from '../views/HomeView.vue'
import DeepStudyView from '../views/DeepStudyView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: '/home',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/deepstudy',
      name: 'deepstudy',
      component: DeepStudyView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const hasToken = Boolean(getToken())
  if (to.meta.requiresAuth && !hasToken) {
    return '/'
  }
  if (to.meta.guestOnly && hasToken) {
    return '/home'
  }
})

export default router
