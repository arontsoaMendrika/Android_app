<template>
  <ion-header>
    <ion-toolbar color="dark">
      <ion-title>{{ f.id ? 'Modifier le produit' : 'Nouveau produit' }}</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="emit('annule')">Fermer</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding">
    <ion-item>
      <ion-input v-model="f.nom" label="Nom du bijou" label-placement="floating" />
    </ion-item>

    <ion-item>
      <ion-select v-model="f.categorie" label="Catégorie" label-placement="floating" interface="popover">
        <ion-select-option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ c.label }}</ion-select-option>
      </ion-select>
    </ion-item>

    <ion-item>
      <ion-input v-model="f.prixAchat" type="number" inputmode="decimal" label="Prix d'achat (Ar), privé" label-placement="floating" />
    </ion-item>
    <ion-item>
      <ion-input v-model="f.prixVente" type="number" inputmode="decimal" label="Prix de vente (Ar)" label-placement="floating" />
    </ion-item>
    <ion-item>
      <ion-input v-model="f.prixBarre" type="number" inputmode="decimal" label="Ancien prix barré (facultatif)" label-placement="floating" />
    </ion-item>
    <ion-text v-if="avertissement" color="warning"><p>{{ avertissement }}</p></ion-text>

    <ion-item>
      <ion-input v-model="f.stock" type="number" inputmode="numeric" label="Stock" label-placement="floating" />
    </ion-item>

    <ion-item>
      <ion-textarea v-model="f.description" label="Description" label-placement="floating" :auto-grow="true" />
    </ion-item>

    <ion-item>
      <ion-toggle v-model="f.actif">Visible dans la boutique</ion-toggle>
    </ion-item>

    <h3>Photos ({{ f.photos.length }}/3)</h3>
    <div class="photos">
      <div v-for="(p, i) in f.photos" :key="i" class="photo">
        <img :src="p" alt="Photo du produit" />
        <button type="button" class="retirer" @click="f.photos.splice(i, 1)">×</button>
      </div>
    </div>
    <input v-if="f.photos.length < 3" type="file" accept="image/*" multiple @change="choisirPhotos" />

    <ion-text v-if="erreur" color="danger"><p>{{ erreur }}</p></ion-text>

    <ion-button expand="block" class="ion-margin-top" :disabled="enCours" @click="enregistrer">
      {{ enCours ? 'Enregistrement…' : 'Enregistrer' }}
    </ion-button>
  </ion-content>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonSelect, IonSelectOption,
  IonText, IonTextarea, IonTitle, IonToggle, IonToolbar,
} from '@ionic/vue';
import { deleteField } from 'firebase/firestore';
import { ajouterProduit, lirePrixAchat, modifierProduit } from '@/services/produits';
import { compresserImage } from '@/services/image';
import { CATEGORIES, type Categorie, type Produit } from '@/models';

const props = defineProps<{ produit: Produit | null }>();
const emit = defineEmits<{ (e: 'annule'): void; (e: 'enregistre'): void }>();

// Les champs numériques restent du TEXTE dans le formulaire (c'est ce que renvoie un champ de saisie).
// Ils sont convertis en nombres au moment d'enregistrer (fonction nombre()).
const f = reactive({
  id: undefined as string | undefined,
  nom: '',
  categorie: 'bague' as Categorie,
  description: '',
  prixAchat: '',
  prixVente: '',
  prixBarre: '',
  stock: '0',
  photos: [] as string[],
  actif: true,
});

const erreur = ref('');
const enCours = ref(false);

onMounted(async () => {
  const p = props.produit;
  if (!p) return;
  f.id = p.id;
  f.nom = p.nom;
  f.categorie = p.categorie;
  f.description = p.description ?? '';
  f.prixVente = String(p.prixVente);
  f.prixBarre = p.prixBarre ? String(p.prixBarre) : '';
  f.stock = String(p.stock);
  f.photos = [...(p.photos ?? [])];
  f.actif = p.actif !== false;
  try {
    f.prixAchat = String(await lirePrixAchat(p.id!)); // lu dans la collection privée "couts"
  } catch {
    erreur.value = "Impossible de lire le prix d'achat.";
  }
});

function nombre(texte: unknown): number {
  const t = String(texte ?? '').replace(/\s/g, '').replace(',', '.');
  return t === '' ? NaN : Number(t);
}

const avertissement = computed(() => {
  const a = nombre(f.prixAchat);
  const v = nombre(f.prixVente);
  return Number.isFinite(a) && Number.isFinite(v) && v < a ? "Attention : le prix de vente est inférieur au prix d'achat." : '';
});

async function choisirPhotos(e: Event) {
  const input = e.target as HTMLInputElement;
  erreur.value = '';
  try {
    for (const file of Array.from(input.files ?? [])) {
      if (f.photos.length >= 3) {
        erreur.value = '3 photos maximum.';
        break;
      }
      f.photos.push(await compresserImage(file));
    }
  } catch {
    erreur.value = "Impossible de lire cette image.";
  }
  input.value = ''; // permet de choisir deux fois la même photo
}

async function enregistrer() {
  erreur.value = '';

  const nom = f.nom.trim();
  const prixAchat = nombre(f.prixAchat);
  const prixVente = nombre(f.prixVente);
  const prixBarre = f.prixBarre.trim() === '' ? 0 : nombre(f.prixBarre);
  const stock = nombre(f.stock);

  if (!nom) return void (erreur.value = 'Le nom est obligatoire.');
  if (!Number.isFinite(prixAchat) || prixAchat < 0) return void (erreur.value = "Le prix d'achat est invalide.");
  if (!Number.isFinite(prixVente) || prixVente <= 0) return void (erreur.value = 'Le prix de vente est invalide.');
  if (!Number.isFinite(prixBarre) || prixBarre < 0) return void (erreur.value = "L'ancien prix est invalide.");
  if (!Number.isInteger(stock) || stock < 0) return void (erreur.value = 'Le stock doit être un nombre entier positif ou nul.');

  enCours.value = true;
  try {
    // Firestore refuse les valeurs "undefined" : on n'ajoute prixBarre que s'il existe.
    const donnees: Omit<Produit, 'id' | 'creeLe'> = {
      nom,
      categorie: f.categorie,
      description: f.description.trim(),
      prixVente,
      stock,
      photos: f.photos,
      actif: f.actif,
      ...(prixBarre > 0 ? { prixBarre } : {}),
    };

    if (f.id) {
      const changes: Record<string, any> = { ...donnees };
      if (prixBarre <= 0) changes.prixBarre = deleteField(); // retire l'ancien prix barré
      await modifierProduit(f.id, changes, prixAchat);
    } else {
      await ajouterProduit(donnees, prixAchat);
    }
    emit('enregistre');
  } catch (e: any) {
    erreur.value = `Enregistrement impossible : ${e?.message ?? e}`;
  } finally {
    enCours.value = false;
  }
}
</script>

<style scoped>
.photos {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.photo {
  position: relative;
  width: 90px;
  height: 90px;
}
.photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}
.retirer {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: var(--ion-color-danger);
  color: #fff;
  font-size: 16px;
  line-height: 24px;
  padding: 0;
}
</style>
