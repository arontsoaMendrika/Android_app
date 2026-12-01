import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/tabs/accueil' },
  { path: '/login', component: () => import('@/views/LoginPage.vue') },

  // Onglets du bas : visibles sans compte (on peut parcourir la boutique et remplir son panier)
  {
    path: '/tabs/',
    component: () => import('@/views/TabsPage.vue'),
    children: [
      { path: '', redirect: '/tabs/accueil' },
      { path: 'accueil', component: () => import('@/views/AccueilPage.vue') },
      { path: 'boutique', component: () => import('@/views/BoutiquePage.vue') },
      { path: 'panier', component: () => import('@/views/PanierPage.vue') },
      { path: 'compte', component: () => import('@/views/ComptePage.vue') },
    ],
  },

  // Pages cliente
  { path: '/produit/:id', component: () => import('@/views/ProduitPage.vue') },
  { path: '/commande', component: () => import('@/views/CommandePage.vue'), meta: { requiresAuth: true } },
  { path: '/mes-commandes', component: () => import('@/views/MesCommandesPage.vue'), meta: { requiresAuth: true } },
  { path: '/favoris', component: () => import('@/views/FavorisPage.vue'), meta: { requiresAuth: true } },

  // Pages d'administration : réservées aux comptes présents dans la collection "admins"
  { path: '/admin', component: () => import('@/views/admin/AdminPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/produits', component: () => import('@/views/admin/AdminProduitsPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/commandes', component: () => import('@/views/admin/AdminCommandesPage.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/bilan', component: () => import('@/views/admin/AdminBilanPage.vue'), meta: { requiresAdmin: true } },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Garde de navigation. Attention : elle ne fait que cacher les écrans.
// La vraie protection des données, ce sont les règles Firestore (firestore.rules).
router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return auth.user ? '/tabs/accueil' : { path: '/login', query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresAuth && !auth.user) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
  if (to.path === '/login' && auth.user) {
    return '/tabs/accueil';
  }
});

export default router;
