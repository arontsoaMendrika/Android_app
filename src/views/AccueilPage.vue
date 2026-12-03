<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Lunelle</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!--
        Bannière : si un bijou est en promotion, on l'affiche (sa photo en fond) ;
        sinon on retombe sur le dégradé Lunelle. Aucune image à fournir : la
        bannière se construit toute seule à partir du catalogue.
      -->
      <div
        class="banniere"
        :class="{ 'avec-photo': !!banniere }"
        :style="banniere?.photos?.[0] ? { backgroundImage: `url(${banniere.photos[0]})` } : undefined"
        @click="banniere ? ouvrir(banniere) : router.push('/tabs/boutique')"
      >
        <div class="voile">
          <template v-if="banniere">
            <ion-badge color="danger">-{{ remise(banniere) }} %</ion-badge>
            <h2>{{ banniere.nom }}</h2>
            <p>
              <strong>{{ formatAr(banniere.prixVente) }}</strong>
              <s>{{ formatAr(banniere.prixBarre!) }}</s>
            </p>
            <ion-button size="small" color="light">Voir l'offre</ion-button>
          </template>
          <template v-else>
            <h2>Bijoux inoxydables</h2>
            <p>Des bijoux qui durent, à petits prix</p>
            <ion-button size="small" color="light">Découvrir</ion-button>
          </template>
        </div>
      </div>

      <!-- Catégories -->
      <div class="categories">
        <ion-chip v-for="c in CATEGORIES" :key="c.id" @click="voirCategorie(c.id)">
          <ion-label>{{ c.label }}</ion-label>
        </ion-chip>
      </div>

      <div v-if="produits.chargement" class="ion-text-center ion-padding"><ion-spinner /></div>
      <ion-text v-else-if="produits.erreur" color="danger">
        <p class="ion-padding">Impossible de charger les produits : {{ produits.erreur }}</p>
      </ion-text>
      <p v-else-if="!produits.visibles.length" class="ion-padding ion-text-center">
        Aucun produit pour le moment.
      </p>

      <template v-else>
        <!-- Promotions : uniquement les bijoux avec un prix barré -->
        <template v-if="promotions.length">
          <h3 class="ion-padding-horizontal titre">Promotions</h3>
          <div class="grille ion-padding-horizontal ion-padding-bottom">
            <ProduitCard v-for="p in promotions" :key="p.id" :produit="p" />
          </div>
        </template>

        <h3 class="ion-padding-horizontal titre">Nouveautés</h3>
        <div class="grille ion-padding-horizontal ion-padding-bottom">
          <ProduitCard v-for="p in nouveautes" :key="p.id" :produit="p" />
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonBadge, IonButton, IonChip, IonContent, IonHeader, IonLabel, IonPage,
  IonSpinner, IonText, IonTitle, IonToolbar,
} from '@ionic/vue';
import ProduitCard from '@/components/ProduitCard.vue';
import { useProduitsStore } from '@/stores/produits';
import { formatAr, millis } from '@/utils/format';
import { CATEGORIES, type Categorie, type Produit } from '@/models';

const router = useRouter();
const produits = useProduitsStore();

/** Un vrai prix barré : renseigné ET supérieur au prix de vente. */
function enPromo(p: Produit): boolean {
  return !!p.prixBarre && p.prixBarre > p.prixVente;
}

/** Les 12 derniers bijoux ajoutés (tâche 5.2 : tri par date de création). */
const nouveautes = computed(() =>
  [...produits.visibles].sort((a, b) => millis(b.creeLe) - millis(a.creeLe)).slice(0, 12),
);

/** Promotions, la remise la plus forte en premier. */
const promotions = computed(() =>
  produits.visibles.filter(enPromo).sort((a, b) => remise(b) - remise(a)),
);

/** La promotion la plus intéressante sert de bannière (si elle a une photo). */
const banniere = computed(() => promotions.value.find((p) => p.photos?.[0]) ?? promotions.value[0]);

function remise(p: Produit): number {
  if (!p.prixBarre) return 0;
  return Math.round((1 - p.prixVente / p.prixBarre) * 100);
}

function ouvrir(p: Produit) {
  router.push(`/produit/${p.id}`);
}

function voirCategorie(id: Categorie) {
  router.push({ path: '/tabs/boutique', query: { categorie: id } });
}
</script>

<style scoped>
.banniere {
  margin: 12px;
  border-radius: 12px;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(135deg, #b76e79, #d9a5ad);
  cursor: pointer;
}
.banniere.avec-photo {
  background-size: cover;
  background-position: center;
}
.voile {
  padding: 24px 16px;
}
/* Sur une photo, un voile sombre garde le texte lisible. */
.avec-photo .voile {
  background: linear-gradient(to top, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.15));
}
.banniere h2 {
  margin: 4px 0;
}
.banniere p {
  margin: 0 0 12px;
  font-size: 18px;
}
.banniere s {
  margin-left: 8px;
  font-size: 14px;
  opacity: 0.85;
}
.categories {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding: 0 8px;
}
.titre {
  margin-bottom: 8px;
}
</style>
