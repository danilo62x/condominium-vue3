import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Site público — a página do condomínio
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/areas',
      name: 'areas',
      component: () => import('@/views/public/AreasView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/avisos',
      name: 'notices',
      component: () => import('@/views/public/NoticesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/documentos',
      name: 'documents',
      component: () => import('@/views/public/DocumentsView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Autenticação (layout em branco)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // Administração (guardada, layout com sidebar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/unidades',
      name: 'units',
      component: () => import('@/views/app/UnitsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/unidades/:id',
      name: 'unit-detail',
      component: () => import('@/views/app/UnitDetailView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/cotas',
      name: 'dues',
      component: () => import('@/views/app/DuesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/reservas',
      name: 'bookings',
      component: () => import('@/views/app/BookingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/assembleias',
      name: 'assemblies',
      component: () => import('@/views/app/AssembliesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/ocorrencias',
      name: 'tickets',
      component: () => import('@/views/app/TicketsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/prestacao',
      name: 'ledger',
      component: () => import('@/views/app/LedgerView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (layout em branco)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

// Equivalente ao RequireAuth do React: manda para /login?redirect=…
router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.path } })
  } else {
    next()
  }
})

export default router
