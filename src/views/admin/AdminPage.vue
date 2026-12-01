<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/compte" /></ion-buttons>
        <ion-title>Administration</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-list>
        <ion-item button detail @click="router.push('/admin/commandes')">
          <ion-icon slot="start" :icon="receiptOutline" />
          <ion-label>Commandes</ion-label>
        </ion-item>
        <ion-item button detail @click="router.push('/admin/produits')">
          <ion-icon slot="start" :icon="diamondOutline" />
          <ion-label>Produits et stock</ion-label>
        </ion-item>
        <ion-item button detail @click="router.push('/admin/bilan')">
          <ion-icon slot="start" :icon="statsChartOutline" />
          <ion-label>Bilan et dépenses</ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { diamondOutline, receiptOutline, statsChartOutline } from 'ionicons/icons';

const router = useRouter();
</script>
