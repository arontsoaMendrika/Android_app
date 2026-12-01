<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Catalogue</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="deconnecter">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- TODO (Sprint catalogue) : remplacer cette page de test par la vraie liste,
           le formulaire d'ajout / modification, la photo et la recherche.
           Voir docs/GUIDE_PAS_A_PAS.md, phase 4. -->
      <ion-list>
        <ion-item v-for="p in produits" :key="p.id">
          <ion-label>
            <h2>{{ p.nom }}</h2>
            <p>{{ p.categorie }} · stock : {{ p.stock }} · {{ p.prixVente }} Ar</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <div v-if="!produits.length" class="ion-padding ion-text-center">
        <p>Aucun produit pour le moment.</p>
      </div>

      <ion-text v-if="erreur" color="danger">
        <p class="ion-padding">{{ erreur }}</p>
      </ion-text>

      <div class="ion-padding">
        <ion-button expand="block" fill="outline" @click="ajouterTest">
          Ajouter un produit de test (vérifier Firebase)
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
  IonIcon, IonList, IonItem, IonLabel, IonText,
} from '@ionic/vue';
import { logOutOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth';
import { ajouterProduit, ecouterProduits } from '@/services/produits';
import type { Produit } from '@/models';

const auth = useAuthStore();
const router = useRouter();
const produits = ref<Produit[]>([]);
const erreur = ref('');
let arreter: (() => void) | undefined;

onMounted(() => {
  arreter = ecouterProduits(
    (liste) => (produits.value = liste),
    (e) => (erreur.value = `Lecture impossible : ${e.message}`),
  );
});
onUnmounted(() => arreter?.());

async function ajouterTest() {
  erreur.value = '';
  try {
    await ajouterProduit({
      nom: `Bague test ${produits.value.length + 1}`,
      categorie: 'bague',
      description: 'Produit de test',
      prixAchat: 3000,
      prixVente: 10000,
      stock: 1,
    });
  } catch (e: any) {
    erreur.value = `Écriture impossible : ${e?.message ?? e}`;
  }
}

async function deconnecter() {
  await auth.logout();
  router.replace('/login');
}
</script>
