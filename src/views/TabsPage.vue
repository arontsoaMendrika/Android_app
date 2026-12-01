<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="accueil" href="/tabs/accueil">
          <ion-icon aria-hidden="true" :icon="homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="boutique" href="/tabs/boutique">
          <ion-icon aria-hidden="true" :icon="searchOutline" />
          <ion-label>Boutique</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="panier" href="/tabs/panier">
          <ion-icon aria-hidden="true" :icon="cartOutline" />
          <ion-label>Panier</ion-label>
          <ion-badge v-if="panier.nbArticles" color="danger">{{ panier.nbArticles }}</ion-badge>
        </ion-tab-button>
        <ion-tab-button tab="compte" href="/tabs/compte">
          <ion-icon aria-hidden="true" :icon="personOutline" />
          <ion-label>Compte</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonBadge, IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';
import { cartOutline, homeOutline, personOutline, searchOutline } from 'ionicons/icons';
import { usePanierStore } from '@/stores/panier';

const panier = usePanierStore();
</script>
