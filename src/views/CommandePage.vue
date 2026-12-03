<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/panier" /></ion-buttons>
        <ion-title>Finaliser la commande</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <h3>Livraison</h3>
      <ion-item>
        <ion-input v-model="nom" label="Nom complet" label-placement="floating" autocomplete="name" />
      </ion-item>
      <ion-item>
        <ion-input v-model="telephone" type="tel" label="Téléphone" label-placement="floating" autocomplete="tel" />
      </ion-item>
      <ion-item>
        <ion-textarea v-model="adresse" label="Adresse de livraison" label-placement="floating" :auto-grow="true" />
      </ion-item>

      <ion-segment v-model="zone" class="ion-margin-top">
        <ion-segment-button value="ville">
          <ion-label>En ville<br />{{ formatAr(FRAIS_LIVRAISON.ville) }}</ion-label>
        </ion-segment-button>
        <ion-segment-button value="peripherie">
          <ion-label>Périphérie<br />{{ formatAr(FRAIS_LIVRAISON.peripherie) }}</ion-label>
        </ion-segment-button>
      </ion-segment>

      <h3>Paiement</h3>
      <ion-radio-group v-model="mode">
        <ion-item>
          <ion-radio value="livraison">Payer à la livraison</ion-radio>
        </ion-item>
        <ion-item>
          <ion-radio value="mobile_money">Mobile Money (MVola, Orange Money, Airtel Money)</ion-radio>
        </ion-item>
      </ion-radio-group>

      <div v-if="mode === 'mobile_money'" class="momo">
        <p>
          Envoyez <strong>{{ formatAr(totalAPayer) }}</strong> à l'un de ces numéros, puis saisissez la référence de la transaction :
        </p>
        <ul>
          <li v-for="(numero, operateur) in MOBILE_MONEY" :key="operateur">{{ operateur }} : {{ numero }}</li>
        </ul>
        <ion-item>
          <ion-input v-model="refPaiement" label="Référence de la transaction" label-placement="floating" />
        </ion-item>
      </div>

      <h3>Récapitulatif</h3>
      <p v-for="l in panier.lignes" :key="l.produitId" class="ligne">
        {{ l.quantite }} × {{ l.nom }} <span>{{ formatAr(l.prixUnitaire * l.quantite) }}</span>
      </p>
      <p class="ligne">Livraison <span>{{ formatAr(fraisLivraison) }}</span></p>
      <p class="ligne total">Total à payer <span>{{ formatAr(totalAPayer) }}</span></p>

      <ion-text v-if="erreur" color="danger"><p>{{ erreur }}</p></ion-text>

      <ion-button expand="block" :disabled="enCours || !panier.lignes.length" @click="confirmer">
        {{ enCours ? 'Envoi…' : 'Confirmer la commande' }}
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonPage,
  IonRadio, IonRadioGroup, IonSegment, IonSegmentButton, IonText, IonTextarea, IonTitle, IonToolbar, alertController,
} from '@ionic/vue';
import type { AlertButton } from '@ionic/vue';
import { useAuthStore } from '@/stores/auth';
import { usePanierStore } from '@/stores/panier';
import { passerCommande } from '@/services/commandes';
import { MOBILE_MONEY } from '@/config/lunelle';
import { ouvrirWhatsapp } from '@/utils/lien';
import { formatAr, refCommande } from '@/utils/format';
import { FRAIS_LIVRAISON, type ModePaiement, type ZoneLivraison } from '@/models';

const router = useRouter();
const auth = useAuthStore();
const panier = usePanierStore();

const nom = ref(auth.profil?.nom ?? '');
const telephone = ref(auth.profil?.telephone ?? '');
const adresse = ref(auth.profil?.adresse ?? '');
const zone = ref<ZoneLivraison>('ville');
const mode = ref<ModePaiement>('livraison');
const refPaiement = ref('');
const erreur = ref('');
const enCours = ref(false);

const fraisLivraison = computed(() => FRAIS_LIVRAISON[zone.value]);
const totalAPayer = computed(() => panier.total + fraisLivraison.value);

async function confirmer() {
  erreur.value = '';
  if (!nom.value.trim() || !telephone.value.trim() || !adresse.value.trim()) {
    erreur.value = 'Merci de renseigner votre nom, votre téléphone et votre adresse.';
    return;
  }
  if (mode.value === 'mobile_money' && !refPaiement.value.trim()) {
    erreur.value = 'Merci de saisir la référence de la transaction Mobile Money.';
    return;
  }
  if (!auth.user) return;

  enCours.value = true;
  // Le montant est figé avant de vider le panier : le récapitulatif en a besoin.
  const montant = totalAPayer.value;
  const paiementMomo = mode.value === 'mobile_money';
  try {
    const id = await passerCommande({
      userId: auth.user.uid,
      client: { nom: nom.value.trim(), telephone: telephone.value.trim(), adresse: adresse.value.trim() },
      lignes: panier.lignes,
      zone: zone.value,
      mode: mode.value,
      refPaiement: refPaiement.value,
    });
    await auth.sauverProfil({ nom: nom.value.trim(), telephone: telephone.value.trim(), adresse: adresse.value.trim() });
    panier.vider();
    await recapitulatif(id, montant, paiementMomo);
    router.replace('/mes-commandes');
  } catch (e: any) {
    erreur.value = e?.message ?? "Impossible d'envoyer la commande.";
  } finally {
    enCours.value = false;
  }
}

/**
 * Tâche 6.4 : récapitulatif après l'envoi (numéro de commande + remerciement),
 * et, pour un paiement Mobile Money, un lien WhatsApp déjà rempli pour envoyer
 * la preuve de paiement.
 *
 * On attend `onDidDismiss()` et non `present()` : `present()` est résolu dès que
 * la fenêtre est affichée, ce qui changeait de page sous les yeux de la cliente.
 */
async function recapitulatif(id: string, montant: number, momo: boolean): Promise<void> {
  const numero = refCommande(id);
  const message = momo
    ? `Merci ! Votre commande n° ${numero} (${formatAr(montant)}) est enregistrée. `
      + 'Lunelle vérifie votre paiement Mobile Money, puis la confirme.'
    : `Merci ! Votre commande n° ${numero} (${formatAr(montant)}) est enregistrée. `
      + 'Lunelle va la confirmer très bientôt.';

  const boutons: AlertButton[] = [];
  if (momo) {
    boutons.push({
      text: 'Envoyer la preuve',
      handler: () => {
        ouvrirWhatsapp(
          `Bonjour Lunelle, voici la preuve de paiement de ma commande n° ${numero} `
          + `(${formatAr(montant)}), référence ${refPaiement.value.trim()}.`,
        );
      },
    });
  }
  boutons.push({ text: 'OK', role: 'cancel' });

  const a = await alertController.create({ header: 'Commande envoyée', message, buttons: boutons });
  await a.present();
  await a.onDidDismiss();
}
</script>

<style scoped>
.momo {
  margin: 12px 0;
  padding: 8px 12px;
  background: #f8eef0;
  border-radius: 8px;
}
.ligne {
  display: flex;
  justify-content: space-between;
  margin: 4px 0;
}
.total {
  font-weight: bold;
  font-size: 18px;
}
</style>
