<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/accueil" /></ion-buttons>
        <ion-title>{{ produit?.nom ?? 'Produit' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div v-if="produits.chargement" class="ion-text-center ion-padding"><ion-spinner /></div>
      <p v-else-if="!produit" class="ion-padding ion-text-center">Ce produit n'existe plus.</p>

      <template v-else>
        <!-- Photo principale + miniatures -->
        <div class="photo">
          <img v-if="produit.photos?.[photoActive]" :src="produit.photos[photoActive]" :alt="produit.nom" />
          <div v-else class="vide"><ion-icon :icon="diamondOutline" /></div>
        </div>
        <div v-if="produit.photos?.length > 1" class="miniatures">
          <img
            v-for="(ph, i) in produit.photos"
            :key="i"
            :src="ph"
            :class="{ active: i === photoActive }"
            @click="photoActive = i"
          />
        </div>

        <div class="ion-padding">
          <h2 class="nom">{{ produit.nom }}</h2>
          <p class="prix">
            <strong>{{ formatAr(produit.prixVente) }}</strong>
            <s v-if="produit.prixBarre" class="barre">{{ formatAr(produit.prixBarre) }}</s>
          </p>

          <ion-text v-if="produit.stock <= 0" color="danger"><p>Épuisé</p></ion-text>
          <ion-text v-else-if="produit.stock <= 3" color="warning"><p>Plus que {{ produit.stock }} en stock !</p></ion-text>

          <p class="description">{{ produit.description }}</p>

          <div v-if="produit.stock > 0" class="quantite">
            <ion-button fill="outline" size="small" @click="quantite = Math.max(1, quantite - 1)">−</ion-button>
            <span>{{ quantite }}</span>
            <ion-button fill="outline" size="small" @click="quantite = Math.min(produit.stock, quantite + 1)">+</ion-button>
          </div>

          <ion-button expand="block" :disabled="produit.stock <= 0" @click="ajouter">
            <ion-icon slot="start" :icon="cartOutline" />
            Ajouter au panier
          </ion-button>
          <ion-button expand="block" fill="outline" color="success" @click="whatsapp">
            <ion-icon slot="start" :icon="logoWhatsapp" />
            Poser une question sur WhatsApp
          </ion-button>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage,
  IonSpinner, IonText, IonTitle, IonToolbar, toastController,
} from '@ionic/vue';
import { cartOutline, diamondOutline, logoWhatsapp } from 'ionicons/icons';
import { useProduitsStore } from '@/stores/produits';
import { usePanierStore } from '@/stores/panier';
import { ouvrirWhatsapp } from '@/utils/lien';
import { formatAr } from '@/utils/format';

const route = useRoute();
const produits = useProduitsStore();
const panier = usePanierStore();

const id = computed(() => route.params.id as string);
const produit = computed(() => produits.parId(id.value));
const photoActive = ref(0);
const quantite = ref(1);

// Ionic garde les pages en vie : en passant d'un bijou à l'autre, on repart
// de la premiere photo et d'une quantite de 1.
watch(id, () => {
  photoActive.value = 0;
  quantite.value = 1;
});

// Si le stock baisse (temps reel) pendant qu'on regarde la fiche,
// la quantite choisie ne doit jamais le depasser.
watch(
  () => produit.value?.stock ?? 0,
  (stock) => {
    if (stock > 0 && quantite.value > stock) quantite.value = stock;
  },
);

async function ajouter() {
  if (!produit.value) return;
  panier.ajouter(produit.value, quantite.value);
  const t = await toastController.create({ message: 'Ajouté au panier', duration: 1200, color: 'success', position: 'top' });
  await t.present();
}

function whatsapp() {
  if (!produit.value) return;
  ouvrirWhatsapp(
    `Bonjour Lunelle, je suis intéressé(e) par : ${produit.value.nom} (${formatAr(produit.value.prixVente)})`,
  );
}
</script>

<style scoped>
.photo {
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
  font-size: 64px;
  color: var(--ion-color-primary);
}
.miniatures {
  display: flex;
  gap: 8px;
  padding: 8px 16px 0;
}
.miniatures img {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 6px;
  border: 2px solid transparent;
}
.miniatures img.active {
  border-color: var(--ion-color-primary);
}
.nom {
  margin: 0 0 4px;
}
.prix {
  margin: 0 0 8px;
  font-size: 20px;
  color: var(--ion-color-primary);
}
.barre {
  margin-left: 8px;
  font-size: 14px;
  color: var(--ion-color-medium);
}
.description {
  white-space: pre-line;
}
.quantite {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
</style>
