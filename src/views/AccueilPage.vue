<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Lunelle</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Bannière : TODO remplacer par une vraie image / une promotion -->
      <div class="banniere">
        <h2>Bijoux inoxydables</h2>
        <p>Des bijoux qui durent, à petits prix</p>
        <ion-button size="small" color="light" @click="router.push('/tabs/boutique')">Découvrir</ion-button>
      </div>

      <!-- Catégories -->
      <div class="categories">
        <ion-chip v-for="c in CATEGORIES" :key="c.id" @click="voirCategorie(c.id)">
          <ion-label>{{ c.label }}</ion-label>
        </ion-chip>
      </div>

      <h3 class="ion-padding-horizontal">Nouveautés</h3>

      <div v-if="produits.chargement" class="ion-text-center ion-padding"><ion-spinner /></div>
      <ion-text v-else-if="produits.erreur" color="danger">
        <p class="ion-padding">Impossible de charger les produits : {{ produits.erreur }}</p>
      </ion-text>
      <p v-else-if="!produits.visibles.length" class="ion-padding ion-text-center">
        Aucun produit pour le moment.
      </p>

      <div class="grille ion-padding-horizontal ion-padding-bottom">
        <ProduitCard v-for="p in nouveautes" :key="p.id" :produit="p" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { IonButton, IonChip, IonContent, IonHeader, IonLabel, IonPage, IonSpinner, IonText, IonTitle, IonToolbar } from '@ionic/vue';
import ProduitCard from '@/components/ProduitCard.vue';
import { useProduitsStore } from '@/stores/produits';
import { CATEGORIES, type Categorie } from '@/models';

const router = useRouter();
const produits = useProduitsStore();

// Pour l'instant : les 12 premiers produits. TODO : trier par date de création (champ creeLe).
const nouveautes = computed(() => produits.visibles.slice(0, 12));

function voirCategorie(id: Categorie) {
  router.push({ path: '/tabs/boutique', query: { categorie: id } });
}
</script>

<style scoped>
.banniere {
  margin: 12px;
  padding: 24px 16px;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(135deg, #b76e79, #d9a5ad);
}
.banniere h2 {
  margin: 0 0 4px;
}
.banniere p {
  margin: 0 0 12px;
}
.categories {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding: 0 8px;
}
</style>
