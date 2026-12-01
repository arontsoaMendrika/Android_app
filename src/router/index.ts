import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/tabs/catalogue' },
  { path: '/login', component: () => import('@/views/LoginPage.vue') },
  {
    path: '/tabs/',
    component: () => import('@/views/TabsPage.vue'),
    children: [
      { path: '', redirect: '/tabs/catalogue' },
      { path: 'catalogue', component: () => import('@/views/CataloguePage.vue') },
      { path: 'commandes', component: () => import('@/views/CommandesPage.vue') },
      { path: 'depenses', component: () => import('@/views/DepensesPage.vue') },
      { path: 'bilan', component: () => import('@/views/BilanPage.vue') },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Garde : pas connecté => page de connexion
router.beforeEach((to) => {
  const auth = useAuthStore();
  if (!auth.user && to.path !== '/login') return '/login';
  if (auth.user && to.path === '/login') return '/';
});

export default router;
