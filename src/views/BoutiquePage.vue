<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-searchbar v-model="recherche" placeholder="Rechercher un bijou" />
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="categorie" scrollable>
          <ion-segment-button value="toutes"><ion-label>Toutes</ion-label></ion-segment-button>
          <ion-segment-button v-for="c in CATEGORIES" :key="c.id" :value="c.id">
            <ion-label>{{ c.label }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="ion-padding-horizontal">
        <ion-select v-model="tri" label="Trier par" interface="popover">
          <ion-select-option value="defaut">Nom</ion-select-option>
          <ion-select-option value="prix_asc">Prix croissant</ion-select-option>
          <ion-select-option value="prix_desc">Prix décroissant</ion-select-option>
        </ion-select>
      </div>

      <p v-if="!resultats.length" class="ion-padding ion-text-center">Aucun produit trouvé.</p>

      <div class="grille ion-padding">
        <ProduitCard v-for="p in resultats" :key="p.id" :produit="p" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonContent, IonHeader, IonLabel, IonPage, IonSearchbar, IonSegment, IonSegmentButton,
  IonSelect, IonSelectOption, IonToolbar, onIonViewWillEnter,
} from '@ionic/vue';
import ProduitCard from '@/components/ProduitCard.vue';
import { useProduitsStore } from '@/stores/produits';
import { CATEGORIES } from '@/models';

const route = useRoute();
const produits = useProduitsStore();

const recherche = ref('');
const categorie = ref<string>('toutes');
const tri = ref<'defaut' | 'prix_asc' | 'prix_desc'>('defaut');

// Quand on arrive depuis une catégorie de l'accueil (?categorie=bague)
onIonViewWillEnter(() => {
  const c = route.query.categorie;
  if (typeof c === 'string') categorie.value = c;
});

const resultats = computed(() => {
  const q = recherche.value.trim().toLowerCase();
  const liste = produits.visibles.filter(
    (p) =>
      (categorie.value === 'toutes' || p.categorie === categorie.value) &&
      (!q || p.nom.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
  );
  if (tri.value === 'prix_asc') return [...liste].sort((a, b) => a.prixVente - b.prixVente);
  if (tri.value === 'prix_desc') return [...liste].sort((a, b) => b.prixVente - a.prixVente);
  // 'defaut' = par nom. localeCompare pour que les accents soient bien classés.
  return [...liste].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
});
</script>
