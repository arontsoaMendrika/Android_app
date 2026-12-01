<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/compte" /></ion-buttons>
        <ion-title>Mes favoris</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <p v-if="!favoris.length" class="ion-padding ion-text-center">
        Aucun favori. Touchez le cœur sur un bijou pour l'ajouter ici.
      </p>
      <div class="grille ion-padding">
        <ProduitCard v-for="p in favoris" :key="p.id" :produit="p" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import ProduitCard from '@/components/ProduitCard.vue';
import { useAuthStore } from '@/stores/auth';
import { useProduitsStore } from '@/stores/produits';

const auth = useAuthStore();
const produits = useProduitsStore();

const favoris = computed(() => produits.visibles.filter((p) => p.id && auth.estFavori(p.id)));
</script>
