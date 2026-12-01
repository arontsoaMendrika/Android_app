<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start"><ion-back-button default-href="/admin" /></ion-buttons>
        <ion-title>Bilan et dépenses</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- TODO (Sprint bilan) : dépenses (sachets, boost, autres) et bilan mensuel :
           chiffre d'affaires, bénéfice brut, dépenses, bénéfice net, meilleurs produits.
           Voir docs/GUIDE_PAS_A_PAS.md, phase 8. -->
      <p>À construire : dépenses et bilan.</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
</script>
