<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start"><ion-back-button default-href="/admin" /></ion-buttons>
        <ion-title>Commandes</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="filtre" scrollable>
          <ion-segment-button v-for="s in STATUTS" :key="s" :value="s">
            <ion-label>{{ LIBELLE_STATUT[s] }} ({{ compte(s) }})</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-text v-if="erreur" color="danger"><p class="ion-padding">{{ erreur }}</p></ion-text>
      <p v-if="!filtrees.length" class="ion-padding ion-text-center">Aucune commande dans cette catégorie.</p>

      <ion-card v-for="c in filtrees" :key="c.id">
        <ion-card-header>
          <ion-card-subtitle>{{ formatDate(c.date) }}</ion-card-subtitle>
          <ion-card-title>{{ c.client.nom }} · {{ formatAr(c.totalAPayer) }}</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p>{{ c.client.telephone }} · {{ c.client.adresse }} ({{ LIBELLE_ZONE[c.zoneLivraison] }})</p>
          <p v-for="l in c.lignes" :key="l.produitId">{{ l.quantite }} × {{ l.nom }}</p>
          <p>
            {{ c.modePaiement === 'livraison' ? 'Paiement à la livraison' : 'Mobile Money' }}
            <span v-if="c.refPaiement"> · réf. {{ c.refPaiement }}</span>
            · <strong>{{ c.paye ? 'payé' : 'non payé' }}</strong>
          </p>
          <p v-if="c.benefice !== undefined">Bénéfice : {{ formatAr(c.benefice) }}</p>

          <div class="actions">
            <ion-button v-if="c.statut === 'en_attente'" size="small" @click="agir(() => confirmerCommande(c))">Confirmer</ion-button>
            <ion-button v-if="c.statut === 'confirmee'" size="small" @click="agir(() => changerStatut(c.id!, 'en_livraison'))">En livraison</ion-button>
            <ion-button v-if="c.statut === 'en_livraison'" size="small" @click="agir(() => changerStatut(c.id!, 'livree'))">Livrée</ion-button>
            <ion-button
              v-if="c.statut !== 'annulee'"
              size="small"
              fill="outline"
              @click="agir(() => marquerPaye(c.id!, !c.paye))"
            >
              {{ c.paye ? 'Marquer non payé' : 'Marquer payé' }}
            </ion-button>
            <ion-button
              v-if="c.statut !== 'annulee' && c.statut !== 'livree'"
              size="small"
              fill="outline"
              color="danger"
              @click="agir(() => annulerCommande(c))"
            >
              Annuler
            </ion-button>
          </div>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle,
  IonCardTitle, IonContent, IonHeader, IonLabel, IonPage, IonSegment, IonSegmentButton, IonText, IonTitle, IonToolbar,
} from '@ionic/vue';
import {
  annulerCommande, changerStatut, confirmerCommande, ecouterToutesCommandes, marquerPaye,
} from '@/services/commandes';
import { formatAr, formatDate } from '@/utils/format';
import { LIBELLE_STATUT, LIBELLE_ZONE, type Commande, type StatutCommande } from '@/models';

const STATUTS: StatutCommande[] = ['en_attente', 'confirmee', 'en_livraison', 'livree', 'annulee'];

const commandes = ref<Commande[]>([]);
const filtre = ref<StatutCommande>('en_attente');
const erreur = ref('');
let arreter: (() => void) | undefined;

onMounted(() => {
  arreter = ecouterToutesCommandes(
    (liste) => (commandes.value = liste),
    (e) => (erreur.value = `Lecture impossible : ${e.message}`),
  );
});
onUnmounted(() => arreter?.());

const filtrees = computed(() => commandes.value.filter((c) => c.statut === filtre.value));
const compte = (s: StatutCommande) => commandes.value.filter((c) => c.statut === s).length;

/** Exécute une action et affiche l'erreur éventuelle (stock insuffisant, commande déjà traitée...). */
async function agir(action: () => Promise<unknown>) {
  erreur.value = '';
  try {
    await action();
  } catch (e: any) {
    erreur.value = e?.message ?? 'Action impossible.';
  }
}
</script>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
</style>
