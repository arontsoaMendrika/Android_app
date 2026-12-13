<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start"><ion-back-button default-href="/admin" /></ion-buttons>
        <ion-title>Bilan et dépenses</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment v-model="vue">
          <ion-segment-button value="bilan"><ion-label>Bilan</ion-label></ion-segment-button>
          <ion-segment-button value="depenses"><ion-label>Dépenses</ion-label></ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Choix du mois (commun aux deux vues) -->
      <div class="choix ion-padding-horizontal ion-padding-top">
        <ion-select v-model="mois" label="Mois" interface="popover">
          <ion-select-option v-for="(nomMois, i) in MOIS" :key="i" :value="i">{{ nomMois }}</ion-select-option>
        </ion-select>
        <ion-select v-model="annee" label="Année" interface="popover">
          <ion-select-option v-for="a in annees" :key="a" :value="a">{{ a }}</ion-select-option>
        </ion-select>
      </div>

      <ion-text v-if="erreur" color="danger"><p class="ion-padding">{{ erreur }}</p></ion-text>

      <!-- ===== BILAN ===== -->
      <template v-if="vue === 'bilan'">
        <div v-if="chargement" class="ion-text-center ion-padding"><ion-spinner /></div>

        <template v-else-if="bilan">
          <ion-card>
            <ion-card-header>
              <ion-card-subtitle>Bénéfice net</ion-card-subtitle>
              <ion-card-title :class="bilan.beneficeNet < 0 ? 'negatif' : 'positif'">{{ formatAr(bilan.beneficeNet) }}</ion-card-title>
            </ion-card-header>
            <ion-card-content>= bénéfice brut − dépenses</ion-card-content>
          </ion-card>

          <ion-list>
            <ion-item>
              <ion-label>Commandes livrées</ion-label>
              <ion-note slot="end">{{ bilan.nbCommandes }}</ion-note>
            </ion-item>
            <ion-item>
              <ion-label>Chiffre d'affaires (hors livraison)</ion-label>
              <ion-note slot="end">{{ formatAr(bilan.chiffreAffaires) }}</ion-note>
            </ion-item>
            <ion-item>
              <ion-label>Bénéfice brut</ion-label>
              <ion-note slot="end">{{ formatAr(bilan.beneficeBrut) }}</ion-note>
            </ion-item>
            <ion-item>
              <ion-label>Dépenses</ion-label>
              <ion-note slot="end">{{ formatAr(bilan.totalDepenses) }}</ion-note>
            </ion-item>
          </ion-list>

          <h3 class="ion-padding-horizontal">Produits les plus vendus</h3>
          <p v-if="!bilan.meilleurs.length" class="ion-padding-horizontal">Aucune vente livrée ce mois-ci.</p>
          <ion-list v-else>
            <ion-item v-for="m in bilan.meilleurs" :key="m.nom">
              <ion-label>{{ m.nom }}</ion-label>
              <ion-note slot="end">{{ m.quantite }} vendu(s)</ion-note>
            </ion-item>
          </ion-list>
        </template>
      </template>

      <!-- ===== DÉPENSES ===== -->
      <template v-else>
        <div class="ion-padding">
          <h3 class="ion-no-margin">Nouvelle dépense</h3>
          <ion-item>
            <ion-select v-model="type" label="Type" label-placement="floating" interface="popover">
              <ion-select-option v-for="(libelle, cle) in LIBELLES_DEPENSE" :key="cle" :value="cle">{{ libelle }}</ion-select-option>
            </ion-select>
          </ion-item>
          <ion-item>
            <ion-input v-model="montantTxt" type="number" inputmode="decimal" label="Montant (Ar)" label-placement="floating" />
          </ion-item>
          <ion-item>
            <ion-input v-model="note" label="Note (facultatif)" label-placement="floating" />
          </ion-item>
          <ion-button expand="block" class="ion-margin-top" @click="ajouter">Ajouter la dépense</ion-button>
        </div>

        <h3 class="ion-padding-horizontal">
          Dépenses de {{ MOIS[mois] }} {{ annee }} : {{ formatAr(totalDuMois) }}
        </h3>
        <p v-if="!depensesDuMois.length" class="ion-padding-horizontal">Aucune dépense ce mois-ci.</p>
        <ion-list>
          <ion-item v-for="d in depensesDuMois" :key="d.id">
            <ion-label>
              <h3>{{ LIBELLES_DEPENSE[d.type] }} · {{ formatAr(d.montant) }}</h3>
              <p>{{ formatDate(d.date) }}<span v-if="d.note"> · {{ d.note }}</span></p>
            </ion-label>
            <ion-button slot="end" fill="clear" color="danger" aria-label="Supprimer" @click="supprimer(d)">
              <ion-icon slot="icon-only" :icon="trashOutline" />
            </ion-button>
          </ion-item>
        </ion-list>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonNote, IonPage, IonSegment,
  IonSegmentButton, IonSelect, IonSelectOption, IonSpinner, IonText, IonTitle, IonToolbar, alertController,
} from '@ionic/vue';
import { trashOutline } from 'ionicons/icons';
import { calculerBilan, type Bilan } from '@/services/bilan';
import { ajouterDepense, ecouterDepenses, supprimerDepense } from '@/services/depenses';
import { formatAr, formatDate } from '@/utils/format';
import type { Depense, TypeDepense } from '@/models';

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const LIBELLES_DEPENSE: Record<TypeDepense, string> = { sachets: 'Sachets', boost: 'Boost de la page', autre: 'Autre' };

const maintenant = new Date();
const annees = [maintenant.getFullYear() - 1, maintenant.getFullYear()];

const vue = ref<'bilan' | 'depenses'>('bilan');
const mois = ref(maintenant.getMonth()); // 0 = janvier
const annee = ref(maintenant.getFullYear());

const bilan = ref<Bilan | null>(null);
const chargement = ref(false);
const erreur = ref('');
const depenses = ref<Depense[]>([]);

const type = ref<TypeDepense>('sachets');
const montantTxt = ref('');
const note = ref('');

let arreter: (() => void) | undefined;
onMounted(() => {
  arreter = ecouterDepenses(
    (liste) => (depenses.value = liste),
    (e) => (erreur.value = `Lecture des dépenses impossible : ${e.message}`),
  );
});
onUnmounted(() => arreter?.());

// Dépenses du mois choisi (une dépense dont la date n'est pas encore confirmée par le serveur compte comme « maintenant »)
const depensesDuMois = computed(() =>
  depenses.value.filter((d) => {
    const dt = d.date && typeof d.date.toDate === 'function' ? d.date.toDate() : new Date();
    return dt.getFullYear() === annee.value && dt.getMonth() === mois.value;
  }),
);
const totalDuMois = computed(() => depensesDuMois.value.reduce((t, d) => t + d.montant, 0));

async function charger() {
  chargement.value = true;
  try {
    bilan.value = await calculerBilan(annee.value, mois.value);
  } catch (e: any) {
    erreur.value = `Calcul du bilan impossible : ${e?.message ?? e}`;
  } finally {
    chargement.value = false;
  }
}

// Recalcule quand on change de mois ou d'année, ou quand les dépenses changent
watch([annee, mois, depenses], charger, { immediate: true });

async function ajouter() {
  erreur.value = '';
  const montant = Number(montantTxt.value.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(montant) || montant <= 0) {
    erreur.value = 'Le montant est invalide.';
    return;
  }
  try {
    // Pas de champ "undefined" : la note n'est ajoutée que si elle existe
    await ajouterDepense({ type: type.value, montant, ...(note.value.trim() ? { note: note.value.trim() } : {}) });
    montantTxt.value = '';
    note.value = '';
  } catch (e: any) {
    erreur.value = `Enregistrement impossible : ${e?.message ?? e}`;
  }
}

async function supprimer(d: Depense) {
  const a = await alertController.create({
    header: 'Supprimer cette dépense ?',
    message: `${LIBELLES_DEPENSE[d.type]} · ${formatAr(d.montant)}`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: () => {
          supprimerDepense(d.id!).catch((e: any) => (erreur.value = e?.message ?? 'Suppression impossible.'));
        },
      },
    ],
  });
  await a.present();
}
</script>

<style scoped>
.choix {
  display: flex;
  gap: 12px;
}
.positif {
  color: var(--ion-color-success);
}
.negatif {
  color: var(--ion-color-danger);
}
</style>
