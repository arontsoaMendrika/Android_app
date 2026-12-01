<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start"><ion-back-button default-href="/admin" /></ion-buttons>
        <ion-title>Produits et stock</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- TODO (Sprint admin produits) : remplacer cette page de test par la vraie gestion :
           formulaire d'ajout / modification (nom, catégorie, prix d'achat, prix de vente, prix barré,
           stock, description, photos, actif), suppression, ajustement du stock.
           Voir docs/GUIDE_PAS_A_PAS.md, phase 4. -->
      <ion-list>
        <ion-item v-for="p in produits.tous" :key="p.id">
          <ion-label>
            <h2>{{ p.nom }} <ion-badge v-if="p.actif === false" color="medium">masqué</ion-badge></h2>
            <p>{{ p.categorie }} · stock : {{ p.stock }} · {{ formatAr(p.prixVente) }}</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <ion-text v-if="erreur" color="danger"><p class="ion-padding">{{ erreur }}</p></ion-text>

      <div class="ion-padding">
        <ion-button expand="block" fill="outline" @click="ajouterTest">
          Ajouter un produit de test (vérifier Firebase)
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel,
  IonList, IonPage, IonText, IonTitle, IonToolbar,
} from '@ionic/vue';
import { useProduitsStore } from '@/stores/produits';
import { ajouterProduit } from '@/services/produits';
import { formatAr } from '@/utils/format';

const produits = useProduitsStore();
const erreur = ref('');

async function ajouterTest() {
  erreur.value = '';
  try {
    await ajouterProduit(
      {
        nom: `Bague test ${produits.tous.length + 1}`,
        categorie: 'bague',
        description: 'Produit de test',
        prixVente: 10000,
        stock: 3,
        photos: [],
        actif: true,
      },
      3000, // prix d'achat (stocké à part, invisible pour les clientes)
    );
  } catch (e: any) {
    erreur.value = `Écriture impossible : ${e?.message ?? e}`;
  }
}
</script>
