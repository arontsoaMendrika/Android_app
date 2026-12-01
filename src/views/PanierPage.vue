<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary"><ion-title>Mon panier</ion-title></ion-toolbar>
    </ion-header>

    <ion-content>
      <div v-if="!panier.lignes.length" class="vide ion-padding ion-text-center">
        <ion-icon :icon="cartOutline" class="grand" />
        <p>Votre panier est vide.</p>
        <ion-button @click="router.push('/tabs/boutique')">Voir la boutique</ion-button>
      </div>

      <template v-else>
        <ion-list>
          <ion-item v-for="l in panier.lignes" :key="l.produitId" lines="full">
            <ion-thumbnail slot="start">
              <img v-if="l.photo" :src="l.photo" :alt="l.nom" />
            </ion-thumbnail>
            <ion-label>
              <h3>{{ l.nom }}</h3>
              <p>{{ formatAr(l.prixUnitaire) }}</p>
              <div class="quantite">
                <ion-button size="small" fill="outline" @click="moins(l)">−</ion-button>
                <span>{{ l.quantite }}</span>
                <ion-button size="small" fill="outline" @click="plus(l)">+</ion-button>
              </div>
            </ion-label>
            <ion-button slot="end" fill="clear" color="danger" aria-label="Retirer" @click="panier.retirer(l.produitId)">
              <ion-icon slot="icon-only" :icon="trashOutline" />
            </ion-button>
          </ion-item>
        </ion-list>

        <div class="ion-padding">
          <p class="total">
            Sous-total : <strong>{{ formatAr(panier.total) }}</strong>
          </p>
          <p class="note">Les frais de livraison (4 000 Ar en ville, 5 000 Ar en périphérie) s'ajoutent à l'étape suivante.</p>
          <ion-button expand="block" @click="commander">Commander</ion-button>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { IonButton, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonPage, IonThumbnail, IonTitle, IonToolbar } from '@ionic/vue';
import { cartOutline, trashOutline } from 'ionicons/icons';
import { usePanierStore } from '@/stores/panier';
import { useProduitsStore } from '@/stores/produits';
import { useAuthStore } from '@/stores/auth';
import { formatAr } from '@/utils/format';
import type { LignePanier } from '@/models';

const router = useRouter();
const panier = usePanierStore();
const produits = useProduitsStore();
const auth = useAuthStore();

function moins(l: LignePanier) {
  panier.changerQuantite(l.produitId, l.quantite - 1);
}

function plus(l: LignePanier) {
  const stock = produits.parId(l.produitId)?.stock ?? l.quantite;
  if (l.quantite < stock) panier.changerQuantite(l.produitId, l.quantite + 1);
}

function commander() {
  if (!auth.user) router.push({ path: '/login', query: { redirect: '/commande' } });
  else router.push('/commande');
}
</script>

<style scoped>
.grand {
  font-size: 64px;
  color: var(--ion-color-medium);
}
.quantite {
  display: flex;
  align-items: center;
  gap: 10px;
}
.total {
  font-size: 18px;
}
.note {
  font-size: 13px;
  color: var(--ion-color-medium);
}
</style>
