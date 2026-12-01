<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="catalogue" href="/tabs/catalogue">
          <ion-icon aria-hidden="true" :icon="diamondOutline" />
          <ion-label>Catalogue</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="commandes" href="/tabs/commandes">
          <ion-icon aria-hidden="true" :icon="cartOutline" />
          <ion-label>Commandes</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="depenses" href="/tabs/depenses">
          <ion-icon aria-hidden="true" :icon="walletOutline" />
          <ion-label>Dépenses</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="bilan" href="/tabs/bilan">
          <ion-icon aria-hidden="true" :icon="statsChartOutline" />
          <ion-label>Bilan</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { diamondOutline, cartOutline, walletOutline, statsChartOutline } from 'ionicons/icons';
</script>
