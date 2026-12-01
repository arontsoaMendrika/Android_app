<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/accueil" /></ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="centre">
        <h1>Lunelle</h1>
        <p>Bijoux inoxydables</p>

        <ion-segment v-model="mode">
          <ion-segment-button value="connexion"><ion-label>Connexion</ion-label></ion-segment-button>
          <ion-segment-button value="inscription"><ion-label>Créer un compte</ion-label></ion-segment-button>
        </ion-segment>

        <template v-if="mode === 'inscription'">
          <ion-item>
            <ion-input v-model="nom" label="Nom complet" label-placement="floating" autocomplete="name" />
          </ion-item>
          <ion-item>
            <ion-input v-model="telephone" type="tel" label="Téléphone" label-placement="floating" autocomplete="tel" />
          </ion-item>
        </template>

        <ion-item>
          <ion-input v-model="email" type="email" label="E-mail" label-placement="floating" autocomplete="email" />
        </ion-item>
        <ion-item>
          <ion-input
            v-model="motDePasse"
            type="password"
            label="Mot de passe"
            label-placement="floating"
            autocomplete="current-password"
            @keyup.enter="valider"
          />
        </ion-item>

        <ion-text v-if="erreur" color="danger"><p>{{ erreur }}</p></ion-text>

        <ion-button expand="block" class="ion-margin-top" :disabled="chargement" @click="valider">
          {{ chargement ? 'Veuillez patienter…' : mode === 'connexion' ? 'Se connecter' : 'Créer mon compte' }}
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel,
  IonPage, IonSegment, IonSegmentButton, IonText, IonToolbar,
} from '@ionic/vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const mode = ref<'connexion' | 'inscription'>('connexion');
const nom = ref('');
const telephone = ref('');
const email = ref('');
const motDePasse = ref('');
const erreur = ref('');
const chargement = ref(false);

function message(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cet e-mail.';
    case 'auth/weak-password':
      return 'Mot de passe trop court (6 caractères minimum).';
    case 'auth/invalid-email':
      return "Format d'e-mail invalide.";
    case 'auth/network-request-failed':
      return 'Pas de connexion internet.';
    default:
      return `Erreur : ${code || 'inconnue'}`;
  }
}

async function valider() {
  erreur.value = '';
  if (mode.value === 'inscription' && !nom.value.trim()) {
    erreur.value = 'Merci de saisir votre nom.';
    return;
  }
  chargement.value = true;
  try {
    if (mode.value === 'connexion') await auth.login(email.value, motDePasse.value);
    else await auth.register(nom.value, telephone.value, email.value, motDePasse.value);
    const cible = typeof route.query.redirect === 'string' ? route.query.redirect : '/tabs/accueil';
    router.replace(cible);
  } catch (e: any) {
    erreur.value = message(e?.code ?? '');
  } finally {
    chargement.value = false;
  }
}
</script>

<style scoped>
.centre {
  max-width: 420px;
  margin: 4vh auto 0;
}
h1 {
  text-align: center;
  color: var(--ion-color-primary);
  margin-bottom: 0;
}
p {
  text-align: center;
}
ion-segment {
  margin-bottom: 8px;
}
</style>
