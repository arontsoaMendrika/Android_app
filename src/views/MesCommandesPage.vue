<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/compte" /></ion-buttons>
        <ion-title>Mes commandes</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-text v-if="erreur" color="danger"><p class="ion-padding">{{ erreur }}</p></ion-text>
      <p v-else-if="!commandes.length" class="ion-padding ion-text-center">Vous n'avez pas encore passé de commande.</p>

      <ion-card v-for="c in commandes" :key="c.id">
        <ion-card-header>
          <ion-card-subtitle>N° {{ refCommande(c.id) }} · {{ formatDate(c.date) }}</ion-card-subtitle>
          <ion-card-title>
            {{ formatAr(c.totalAPayer) }}
            <ion-badge :color="COULEUR_STATUT[c.statut]">{{ LIBELLE_STATUT[c.statut] }}</ion-badge>
          </ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p v-for="l in c.lignes" :key="l.produitId">{{ l.quantite }} × {{ l.nom }}</p>
          <p>Livraison : {{ LIBELLE_ZONE[c.zoneLivraison] }} ({{ formatAr(c.fraisLivraison) }})</p>
          <p>
            Paiement : {{ c.modePaiement === 'livraison' ? 'à la livraison' : 'Mobile Money' }}
            · {{ c.paye ? 'payé' : 'non payé' }}
          </p>
          <p v-if="c.refPaiement">Référence du paiement : {{ c.refPaiement }}</p>

          <!-- Une cliente ne peut pas modifier sa commande (règles Firestore) : elle écrit à Lunelle. -->
          <ion-button fill="outline" size="small" color="success" @click="contacter(c)">
            <ion-icon slot="start" :icon="logoWhatsapp" />
            Contacter Lunelle
          </ion-button>
        </ion-card-content>
      </ion-card>

      <p v-if="commandes.length" class="ion-padding ion-text-center note">
        Pour modifier ou annuler une commande, contactez Lunelle sur WhatsApp.
      </p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import {
  IonBackButton, IonBadge, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle,
  IonCardTitle, IonContent, IonHeader, IonIcon, IonPage, IonText, IonTitle, IonToolbar,
} from '@ionic/vue';
import { logoWhatsapp } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth';
import { ecouterMesCommandes } from '@/services/commandes';
import { ouvrirWhatsapp } from '@/utils/lien';
import { formatAr, formatDate, refCommande } from '@/utils/format';
import { COULEUR_STATUT, LIBELLE_STATUT, LIBELLE_ZONE, type Commande } from '@/models';

const auth = useAuthStore();
const commandes = ref<Commande[]>([]);
const erreur = ref('');
let arreter: (() => void) | undefined;

onMounted(() => {
  if (!auth.user) return;
  arreter = ecouterMesCommandes(
    auth.user.uid,
    (liste) => (commandes.value = liste),
    (e) => (erreur.value = `Lecture impossible : ${e.message}`),
  );
});
onUnmounted(() => arreter?.());

function contacter(c: Commande) {
  ouvrirWhatsapp(
    `Bonjour Lunelle, au sujet de ma commande n° ${refCommande(c.id)} `
    + `(${formatAr(c.totalAPayer)}, ${LIBELLE_STATUT[c.statut].toLowerCase()}) : `,
  );
}
</script>

<style scoped>
.note {
  font-size: 13px;
  color: var(--ion-color-medium);
}
</style>
