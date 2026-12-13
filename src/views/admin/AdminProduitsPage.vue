<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="dark">
        <ion-buttons slot="start"><ion-back-button default-href="/admin" /></ion-buttons>
        <ion-title>Produits et stock</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-text v-if="erreur" color="danger"><p class="ion-padding">{{ erreur }}</p></ion-text>
      <p v-if="!produits.tous.length" class="ion-padding ion-text-center">
        Aucun produit. Touchez le bouton + pour en ajouter.
      </p>

      <ion-list>
        <ion-item v-for="p in produits.tous" :key="p.id" lines="full">
          <ion-thumbnail slot="start" @click="ouvrir(p)">
            <img v-if="p.photos?.[0]" :src="p.photos[0]" :alt="p.nom" />
          </ion-thumbnail>

          <ion-label @click="ouvrir(p)">
            <h2>
              {{ p.nom }}
              <ion-badge v-if="p.actif === false" color="medium">masqué</ion-badge>
            </h2>
            <p>{{ libelleCategorie(p.categorie) }} · {{ formatAr(p.prixVente) }}</p>
            <ion-badge :color="couleurStock(p.stock)">{{ p.stock <= 0 ? 'Rupture' : `Stock : ${p.stock}` }}</ion-badge>
          </ion-label>

          <div slot="end" class="actions">
            <ion-button fill="clear" size="small" :disabled="p.stock <= 0" aria-label="Retirer une pièce" @click="agir(() => ajusterStock(p.id!, -1))">−</ion-button>
            <ion-button fill="clear" size="small" aria-label="Ajouter une pièce" @click="agir(() => ajusterStock(p.id!, 1))">+</ion-button>
            <ion-button fill="clear" size="small" :aria-label="p.actif === false ? 'Afficher' : 'Masquer'" @click="agir(() => definirActif(p.id!, p.actif === false))">
              <ion-icon slot="icon-only" :icon="p.actif === false ? eyeOffOutline : eyeOutline" />
            </ion-button>
            <ion-button fill="clear" size="small" color="danger" aria-label="Supprimer" @click="confirmerSuppression(p)">
              <ion-icon slot="icon-only" :icon="trashOutline" />
            </ion-button>
          </div>
        </ion-item>
      </ion-list>

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button @click="ouvrir(null)"><ion-icon :icon="add" /></ion-fab-button>
      </ion-fab>

      <ion-modal :is-open="formOuvert" @didDismiss="fermer">
        <ProduitForm v-if="formOuvert" :produit="selection" @annule="fermer" @enregistre="fermer" />
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon,
  IonItem, IonLabel, IonList, IonModal, IonPage, IonText, IonThumbnail, IonTitle, IonToolbar, alertController,
} from '@ionic/vue';
import { add, eyeOffOutline, eyeOutline, trashOutline } from 'ionicons/icons';
import ProduitForm from '@/components/ProduitForm.vue';
import { useProduitsStore } from '@/stores/produits';
import { ajusterStock, definirActif, supprimerProduit } from '@/services/produits';
import { formatAr } from '@/utils/format';
import { CATEGORIES, type Categorie, type Produit } from '@/models';

const produits = useProduitsStore();
const erreur = ref('');
const formOuvert = ref(false);
const selection = ref<Produit | null>(null);

function ouvrir(p: Produit | null) {
  selection.value = p; // null = nouveau produit
  formOuvert.value = true;
}

function fermer() {
  formOuvert.value = false;
  selection.value = null;
}

const libelleCategorie = (id: Categorie) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
const couleurStock = (stock: number) => (stock <= 0 ? 'medium' : stock <= 2 ? 'danger' : 'success');

/** Exécute une action et affiche l'erreur éventuelle (droits refusés, pas d'internet...). */
async function agir(action: () => Promise<unknown>) {
  erreur.value = '';
  try {
    await action();
  } catch (e: any) {
    erreur.value = e?.message ?? 'Action impossible.';
  }
}

async function confirmerSuppression(p: Produit) {
  const a = await alertController.create({
    header: 'Supprimer ce produit ?',
    message: `« ${p.nom} » sera supprimé définitivement. Pour le retirer de la boutique sans le perdre, masquez-le plutôt.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive', handler: () => void agir(() => supprimerProduit(p.id!)) },
    ],
  });
  await a.present();
}
</script>

<style scoped>
.actions {
  display: flex;
  align-items: center;
}
</style>
