<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary"><ion-title>Mon compte</ion-title></ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Pas connectée -->
      <div v-if="!auth.user" class="ion-padding ion-text-center">
        <p>Connectez-vous pour commander, suivre vos commandes et enregistrer vos favoris.</p>
        <ion-button expand="block" @click="router.push('/login')">Se connecter / Créer un compte</ion-button>
      </div>

      <!-- Connectée -->
      <template v-else>
        <div class="ion-padding">
          <h2 class="ion-no-margin">{{ auth.profil?.nom || 'Bienvenue' }}</h2>
          <p class="ion-no-margin">{{ auth.user.email }}</p>
        </div>

        <ion-list>
          <ion-item button detail @click="router.push('/mes-commandes')">
            <ion-icon slot="start" :icon="receiptOutline" />
            <ion-label>Mes commandes</ion-label>
          </ion-item>
          <ion-item button detail @click="router.push('/favoris')">
            <ion-icon slot="start" :icon="heartOutline" />
            <ion-label>Mes favoris</ion-label>
          </ion-item>

          <!-- Visible UNIQUEMENT pour les administrateurs -->
          <ion-item v-if="auth.isAdmin" button detail color="light" @click="router.push('/admin')">
            <ion-icon slot="start" :icon="settingsOutline" />
            <ion-label>Administration</ion-label>
          </ion-item>
        </ion-list>

        <div class="ion-padding">
          <h3>Mes informations</h3>
          <ion-item><ion-input v-model="nom" label="Nom" label-placement="floating" /></ion-item>
          <ion-item><ion-input v-model="telephone" type="tel" label="Téléphone" label-placement="floating" /></ion-item>
          <ion-item><ion-textarea v-model="adresse" label="Adresse" label-placement="floating" :auto-grow="true" /></ion-item>
          <ion-button expand="block" class="ion-margin-top" @click="enregistrer">Enregistrer</ion-button>
          <ion-button expand="block" fill="outline" color="danger" @click="deconnecter">Se déconnecter</ion-button>
        </div>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { IonButton, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonPage, IonTextarea, IonTitle, IonToolbar, toastController } from '@ionic/vue';
import { heartOutline, receiptOutline, settingsOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

const nom = ref(auth.profil?.nom ?? '');
const telephone = ref(auth.profil?.telephone ?? '');
const adresse = ref(auth.profil?.adresse ?? '');

// Le profil peut arriver après l'affichage de la page
watch(
  () => auth.profil,
  (p) => {
    nom.value = p?.nom ?? '';
    telephone.value = p?.telephone ?? '';
    adresse.value = p?.adresse ?? '';
  },
);

async function enregistrer() {
  await auth.sauverProfil({ nom: nom.value.trim(), telephone: telephone.value.trim(), adresse: adresse.value.trim() });
  const t = await toastController.create({ message: 'Informations enregistrées', duration: 1500, color: 'success', position: 'top' });
  await t.present();
}

async function deconnecter() {
  await auth.logout();
  router.replace('/tabs/accueil');
}
</script>
