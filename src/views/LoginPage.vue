<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="centre">
        <h1>Lunelle</h1>
        <p>Gestion de la boutique</p>

        <ion-item>
          <ion-input
            v-model="email"
            type="email"
            label="E-mail"
            label-placement="floating"
            autocomplete="email"
          />
        </ion-item>
        <ion-item>
          <ion-input
            v-model="motDePasse"
            type="password"
            label="Mot de passe"
            label-placement="floating"
            autocomplete="current-password"
            @keyup.enter="seConnecter"
          />
        </ion-item>

        <ion-text v-if="erreur" color="danger">
          <p>{{ erreur }}</p>
        </ion-text>

        <ion-button expand="block" class="ion-margin-top" :disabled="chargement" @click="seConnecter">
          {{ chargement ? 'Connexion…' : 'Se connecter' }}
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent, IonItem, IonInput, IonButton, IonText } from '@ionic/vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const email = ref('');
const motDePasse = ref('');
const erreur = ref('');
const chargement = ref(false);

async function seConnecter() {
  erreur.value = '';
  chargement.value = true;
  try {
    await auth.login(email.value, motDePasse.value);
    router.replace('/');
  } catch (e: any) {
    const code: string = e?.code ?? '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      erreur.value = 'E-mail ou mot de passe incorrect.';
    } else if (code === 'auth/network-request-failed') {
      erreur.value = 'Pas de connexion internet.';
    } else if (code === 'auth/invalid-email') {
      erreur.value = "Format d'e-mail invalide.";
    } else {
      erreur.value = `Erreur : ${code || e?.message || 'inconnue'}`;
    }
  } finally {
    chargement.value = false;
  }
}
</script>

<style scoped>
.centre {
  max-width: 420px;
  margin: 15vh auto 0;
}
h1 {
  text-align: center;
  color: var(--ion-color-primary);
  margin-bottom: 0;
}
p {
  text-align: center;
}
</style>
