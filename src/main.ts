import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { IonicVue } from '@ionic/vue';

import App from './App.vue';
import router from './router';
import { useAuthStore } from '@/stores/auth';

/* CSS de base d'Ionic (obligatoire) */
import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* CSS utilitaires d'Ionic (optionnels) */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

/* Thème Lunelle */
import './theme/variables.css';

async function demarrer() {
  const pinia = createPinia();
  const app = createApp(App).use(IonicVue).use(pinia);

  // On attend que Firebase dise si quelqu'un est déjà connecté
  // AVANT d'activer le routeur, sinon on est renvoyé à tort vers /login.
  await useAuthStore(pinia).init();

  app.use(router);
  await router.isReady();
  app.mount('#app');
}

demarrer();
