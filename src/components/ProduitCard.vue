<template>
  <div class="carte" @click="ouvrir">
    <div class="photo">
      <img v-if="produit.photos?.[0]" :src="produit.photos[0]" :alt="produit.nom" />
      <div v-else class="vide"><ion-icon :icon="diamondOutline" /></div>

      <button class="coeur" aria-label="Favori" @click.stop="basculerFavori">
        <ion-icon :icon="estFavori ? heart : heartOutline" />
      </button>
      <span v-if="produit.stock <= 0" class="epuise">Épuisé</span>
    </div>
    <div class="infos">
      <p class="nom">{{ produit.nom }}</p>
      <p class="prix">
        <strong>{{ formatAr(produit.prixVente) }}</strong>
        <s v-if="produit.prixBarre" class="barre">{{ formatAr(produit.prixBarre) }}</s>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonIcon } from '@ionic/vue';
import { diamondOutline, heart, heartOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth';
import { formatAr } from '@/utils/format';
import type { Produit } from '@/models';

const props = defineProps<{ produit: Produit }>();
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const estFavori = computed(() => !!props.produit.id && auth.estFavori(props.produit.id));

function ouvrir() {
  router.push(`/produit/${props.produit.id}`);
}

async function basculerFavori() {
  if (!auth.user) {
    router.push({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  await auth.basculerFavori(props.produit.id!);
}
</script>

<style scoped>
.carte {
  background: var(--ion-background-color, #fff);
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}
.photo {
  position: relative;
  aspect-ratio: 1 / 1;
  background: #f3e6e8;
}
.photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.vide {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: var(--ion-color-primary);
}
.coeur {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: var(--ion-color-primary);
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.epuise {
  position: absolute;
  left: 6px;
  bottom: 6px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
}
.infos {
  padding: 8px 10px 10px;
}
.nom {
  margin: 0 0 4px;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.prix {
  margin: 0;
  font-size: 14px;
  color: var(--ion-color-primary);
}
.barre {
  margin-left: 6px;
  font-size: 12px;
  color: var(--ion-color-medium);
}
</style>
