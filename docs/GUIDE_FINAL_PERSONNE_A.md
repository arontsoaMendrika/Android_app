# 🅰️ Guide pas à pas : ce qu'il te reste à faire (Lunelle)

> Pour : la personne 🅰️ (Firebase + administration).
> Ce guide remplace ta liste `A.md` : pour chaque tâche, il dit **quoi**, **pourquoi**, **où mettre le code**, **comment tester** et **quelle commande Git taper**.
> **Important :** le code ci-dessous n'a pas pu être compilé de mon côté (pas d'`npm install` possible). Je l'ai vérifié à la main (syntaxe, imports, noms de champs). Si `npm run build` affiche une erreur, **copie le message exact et envoie-le-moi**, on corrige tout de suite.

---

## 0. Mode urgence : l'ordre à suivre

Aujourd'hui, c'est le **13 décembre**, jour de la date limite. Si tu manques de temps, fais dans cet ordre. Chaque étape rend l'application démontrable.

| # | Étape | Durée | Pourquoi dans cet ordre |
|---|---|---|---|
| 1 | Git : créer ta branche (§1) | 5 min | Tu travailles sans casser le travail de ton binôme |
| 2 | Vérifier la console Firebase (§2) | 20-30 min | Sans règles publiées ni `admins`, **rien ne marche** |
| 3 | Produits admin (§3) | 1 h - 1 h 30 | Sans produits, personne ne peut tester une commande |
| 4 | Tester les commandes admin (§4) | 30 min | Le code existe déjà, il faut juste prouver qu'il marche |
| 5 | Dépenses + bilan (§5) | 45 min - 1 h | Dernière fonctionnalité |
| 6 | Fusionner dans `main`, build, APK (§6) | 30 min | Remise au professeur |

**Si tu n'as que 2 heures :** fais 1, 2, 3, 4, puis 6. Le bilan (étape 5) devient un bonus à présenter comme « prévu ». Il vaut mieux une application qui marche de bout en bout qu'une application complète mais cassée.

---

## 1. Git : travailler sur ta branche

### Pourquoi une branche ?
`main` doit toujours contenir une version **qui marche** (c'est celle que ton binôme et le professeur utilisent). Tu travailles sur ta propre branche, et tu ne la fusionnes dans `main` que quand ça marche.

```
main        ●────────●─────────────────●   ← toujours propre
             \                         /
feature/admin-produits   ●───●───●────●     ← ton travail
```

### 1.1 Vérifier où tu en es
Ouvre le terminal de VS Code (`Ctrl+ù`) **à la racine du projet** (là où il y a `package.json`).

```bash
git status
git branch
```
- `git status` doit dire `nothing to commit` ou lister des fichiers modifiés. Note ce qui apparaît.
- `git branch` montre la branche actuelle, marquée par une `*` (en général `main`).

⚠️ Si ta branche principale s'appelle `master` et pas `main`, remplace `main` par `master` partout dans ce guide.

### 1.2 Récupérer le travail de ton binôme
```bash
git checkout main
git pull
```
Si Git dit `Your local changes would be overwritten`, tu as des modifications non enregistrées. Fais d'abord :
```bash
git stash          # met tes modifications de côté
git pull
git stash pop      # les remet
```

### 1.3 Créer ta branche
```bash
git checkout -b feature/admin-produits
```
Vérifie avec `git branch` : l'étoile est maintenant sur `feature/admin-produits`.

### 1.4 Vérifier que `.env` n'est pas suivi par Git
```bash
git check-ignore -v .env android/local.properties
```
Les deux fichiers doivent s'afficher (ça veut dire qu'ils sont ignorés). Si rien ne s'affiche pour l'un d'eux, **arrête-toi** et ouvre `.gitignore` : il doit contenir les lignes `.env` et `local.properties`.

---

## 2. Vérifier la console Firebase (20-30 min)

### Pourquoi ?
L'application n'est pas protégée par le code des écrans, mais par les **règles Firestore**. Si elles ne sont pas publiées, ou si tes comptes ne sont pas dans `admins`, l'admin affiche « permission denied » partout.

Ouvre **console.firebase.google.com** → projet **lunelle-app**.

### 2.1 Authentication
Menu **Sécurité → Authentication → Méthode de connexion** : « Adresse e-mail/Mot de passe » doit être **Activé**.

### 2.2 Firestore
Menu **Bases de données et stockage → Firestore**. La base doit exister (région africa-south1). Si elle n'existe pas, crée-la : édition Standard, **mode production**.

### 2.3 Publier les règles
1. Dans VS Code, ouvre `firestore.rules`, sélectionne tout (`Ctrl+A`), copie (`Ctrl+C`).
2. Dans Firestore, onglet **Règles** : remplace tout le texte, puis clique sur **Publier**.
3. Vérifie la date de publication affichée en haut des règles : elle doit être récente.

### 2.4 Créer vos deux comptes
Dans l'application (`npm run dev` → `http://localhost:5173`) : onglet **Compte → Créer un compte**. Fais-le pour **toi** et pour **ton binôme** (ou demande-lui de le faire de son côté). Dans Authentication → **Utilisateurs**, les deux e-mails doivent apparaître.

### 2.5 Déclarer les administrateurs
Dans Firestore → **Données** :
1. **Démarrer une collection**, ID de collection : `admins`
2. **ID du document** : ton e-mail **entièrement en minuscules**, par exemple `moi@gmail.com`
3. Ajoute un champ (n'importe lequel) : `actif` de type booléen = `true`. (Firestore refuse un document vide.)
4. Refais la même chose pour l'e-mail de ton binôme.

⚠️ **Piège n°1 :** une majuscule dans l'ID (`Moi@gmail.com`) et tu n'es pas reconnu comme admin. L'ID doit être identique à l'e-mail, en minuscules.

### 2.6 Vérifier `.env`
Le fichier `.env` doit exister à la racine avec les 6 lignes `VITE_FIREBASE_...` (voir le message où je te l'ai donné). Il ne doit **jamais** apparaître dans `git status`.

### ✅ Comment tester
1. Connecte-toi dans l'application avec ton compte.
2. L'onglet **Compte** doit afficher une entrée **« Administration »**. Si elle n'apparaît pas : déconnecte-toi, reconnecte-toi (le statut admin est lu à la connexion).
3. Crée un **3ᵉ compte de test** avec un autre e-mail (qui n'est pas dans `admins`) : l'entrée « Administration » ne doit **pas** apparaître, et ouvrir `http://localhost:5173/admin` doit te renvoyer à l'accueil.

---

## 3. Administration des produits (1 h - 1 h 30)

### Quoi ?
Tu remplaces la page de test par une vraie gestion : liste des produits, ajout/modification, photos, stock + / −, masquer, supprimer.

### Pourquoi ces choix ?
| Choix | Raison |
|---|---|
| Prix d'achat dans une collection séparée (`couts`) | Les clientes lisent `produits` : elles ne doivent jamais voir ta marge |
| Photos réduites à 600 px et stockées dans le produit | Pas de Firebase Storage (parfois payant). Un document Firestore est limité à 1 Mo : une photo de téléphone en ferait plusieurs |
| Champs numériques du formulaire gardés en **texte**, convertis à l'enregistrement | `v-model.number` est peu fiable avec les champs Ionic |
| `increment()` pour le stock | Si vous modifiez à deux en même temps, les ajouts ne s'écrasent pas |
| `deleteField()` pour retirer le prix barré | Firestore refuse `undefined` |

### 3.1 Fichiers à créer ou remplacer

| Fichier | Action | Rôle |
|---|---|---|
| `src/services/produits.ts` | **Remplacer** tout le contenu | Ajoute `ajusterStock` et `definirActif`, assouplit `modifierProduit` |
| `src/services/image.ts` | **Créer** | Réduit les photos |
| `src/components/ProduitForm.vue` | **Créer** | Formulaire d'ajout / modification |
| `src/views/admin/AdminProduitsPage.vue` | **Remplacer** tout le contenu | Liste, stock, masquer, supprimer |

> 💡 Dans VS Code : clic droit sur le dossier → **New File** → tape le nom → colle le code → `Ctrl+S`.
> Le zip `lunelle-admin-patch.zip` contient ces fichiers déjà placés au bon endroit : tu peux aussi le dézipper **à la racine du projet** en acceptant de remplacer.

#### Fichier 1 : `src/services/produits.ts` (remplacer)
```ts
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Cout, Produit } from '@/models';

const col = () => collection(db, 'produits');

/** Écoute tous les produits en temps réel. Retourne la fonction pour arrêter l'écoute. */
export function ecouterProduits(onChange: (produits: Produit[]) => void, onError?: (e: Error) => void) {
  const q = query(col(), orderBy('nom'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Produit)),
    (e) => onError?.(e),
  );
}

/* ---------- Fonctions réservées aux administrateurs ---------- */

/** Crée un produit (document public) et son prix d'achat (document privé "couts"). */
export async function ajouterProduit(p: Omit<Produit, 'id' | 'creeLe'>, prixAchat: number) {
  const ref = await addDoc(col(), { ...p, creeLe: serverTimestamp() });
  await setDoc(doc(db, 'couts', ref.id), { prixAchat } satisfies Cout);
  return ref.id;
}

/**
 * Modifie un produit. `changes` accepte n'importe quels champs, y compris deleteField()
 * (pour retirer un prix barré). Si `prixAchat` est donné, le document privé "couts" est mis à jour.
 */
export async function modifierProduit(id: string, changes: Record<string, any>, prixAchat?: number) {
  await updateDoc(doc(db, 'produits', id), changes);
  if (prixAchat !== undefined) await setDoc(doc(db, 'couts', id), { prixAchat } satisfies Cout);
}

export async function supprimerProduit(id: string) {
  await deleteDoc(doc(db, 'produits', id));
  await deleteDoc(doc(db, 'couts', id));
}

export async function lirePrixAchat(id: string): Promise<number> {
  const s = await getDoc(doc(db, 'couts', id));
  return (s.data()?.prixAchat as number | undefined) ?? 0;
}

/** Ajoute (ou retire, si négatif) des pièces au stock. `increment` évite les erreurs si deux personnes modifient en même temps. */
export function ajusterStock(id: string, delta: number) {
  return updateDoc(doc(db, 'produits', id), { stock: increment(delta) });
}

/** Affiche ou masque un produit dans la boutique des clientes. */
export function definirActif(id: string, actif: boolean) {
  return updateDoc(doc(db, 'produits', id), { actif });
}
```

#### Fichier 2 : `src/services/image.ts` (créer)
```ts
/**
 * Réduit une image à `maxSize` pixels maximum (sur le plus grand côté) et la renvoie
 * en JPEG base64 (data URL), prête à être stockée dans le document du produit.
 * Une photo de téléphone pèse plusieurs Mo : un document Firestore est limité à 1 Mo,
 * donc on réduit à environ 50 Ko.
 */
export async function compresserImage(file: File, maxSize = 600, qualite = 0.7): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', qualite);
}
```

#### Fichier 3 : `src/components/ProduitForm.vue` (créer)
```vue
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
```

#### Fichier 4 : `src/views/admin/AdminProduitsPage.vue` (remplacer)
```vue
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
```

### 3.2 Comment ça marche (pour la démo)
- **`ProduitForm`** est ouvert dans une fenêtre (`ion-modal`). Sans produit en paramètre = création, avec produit = modification (il va alors lire le prix d'achat dans `couts`).
- **Validation** : nom obligatoire, prix de vente > 0, prix d'achat ≥ 0, stock entier ≥ 0. Un avertissement jaune (non bloquant) apparaît si tu vends moins cher que ton prix d'achat.
- **Stock coloré** : vert (≥ 3), rouge (1-2), gris « Rupture » (0).

### ✅ 3.3 Comment tester (dans l'ordre)
1. `npm run dev`, connecte-toi avec ton compte admin → **Administration → Produits**.
2. Touche **+**, remplis : nom `Bague test`, catégorie Bagues, achat `3000`, vente `10000`, stock `3`, ajoute une photo. **Enregistrer.** → le produit apparaît dans la liste.
3. **Recharge la page (F5)** : le produit est toujours là.
4. Va sur l'accueil/boutique : le produit s'affiche avec sa photo.
5. Retourne dans l'admin, touche **−** puis **+** : le stock change, et le **−** est désactivé à 0.
6. Touche l'œil : le produit passe en « masqué » et disparaît de la boutique. Touche à nouveau : il revient.
7. Touche le produit pour le **modifier** : le prix d'achat `3000` se recharge bien. Ajoute un prix barré `12000`, enregistre ; puis vide le prix barré et enregistre : il disparaît.
8. **Vérification de sécurité (très important)** : console Firebase → Firestore → `produits` → ouvre le document : il ne doit **y avoir aucun champ `prixAchat`**. Il est dans `couts` (même ID).
9. Essai d'erreur : laisse le nom vide → message rouge « Le nom est obligatoire ».
10. Supprime le produit de test : une confirmation s'affiche, puis il disparaît (et son document dans `couts` aussi).

### 3.4 Saisir les vrais produits
Avec ton binôme : un bijou = une fiche. Prends 3 photos maximum par bijou, bien cadrées. Mets les vrais prix d'achat : c'est ce qui rend le bilan juste.

### 3.5 Commit et envoi
```bash
git status                       # vérifie : seuls les 4 fichiers ci-dessus doivent apparaître
git add src/services/produits.ts src/services/image.ts src/components/ProduitForm.vue src/views/admin/AdminProduitsPage.vue
git commit -m "feat(admin): gestion des produits (liste, formulaire, photos, stock)"
git push -u origin feature/admin-produits
```
Puis sur GitHub : bouton **Compare & pull request** → titre « Admin : gestion des produits » → ton binôme relit et clique **Merge**.

⚠️ N'utilise **jamais** `git add .` sans avoir lu `git status` : tu pourrais envoyer `.env`.

---

## 4. Tester les commandes admin (30 min)

### Quoi et pourquoi ?
Le code des commandes admin existe déjà. Il faut **prouver** qu'il calcule bien le stock et le bénéfice. C'est exactement ce que le professeur va regarder.

### Préparation
Un produit : `Bague test`, achat **3 000**, vente **10 000**, stock **3**.
Un compte **cliente** (différent de ton compte admin) : ouvre l'application en **fenêtre de navigation privée** pour avoir les deux comptes en même temps.

### ✅ Scénario de test

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Cliente : ajouter 2 bagues au panier, commander (zone ville) | Commande « En attente ». **Le stock reste à 3** |
| 2 | Admin : Administration → Commandes → ouvrir la commande → **Confirmer** | Statut « Confirmée », **stock = 1**, bénéfice = (10 000 − 3 000) × 2 = **14 000 Ar** |
| 3 | Cliente : commander 2 bagues de plus, puis admin : confirmer | **Refus** avec un message de stock insuffisant (il n'en reste qu'1). Le stock ne change pas |
| 4 | Admin : **Annuler** la commande du test 2 | Statut « Annulée », **stock revient à 3** |
| 5 | Nouvelle commande, confirmer, puis **En livraison → Livrée** | Les statuts avancent dans l'ordre |
| 6 | Admin : **Marquer payée** | Case « payée » cochée. Côté cliente (Mes commandes), le statut s'affiche bien |

Les frais de livraison (4 000 / 5 000 Ar) **ne comptent pas** dans le bénéfice : ils vont au livreur.

### Si quelque chose ne marche pas
Voir §7 (dépannage). Le plus fréquent : `permission-denied` = règles non publiées ou e-mail mal écrit dans `admins`.

---

## 5. Dépenses et bilan (45 min - 1 h)

### Quoi ?
Une page avec deux vues : **Bilan** du mois (chiffre d'affaires, bénéfice brut, dépenses, **bénéfice net**, top 5 produits) et **Dépenses** (sachets, boost, autre).

### Pourquoi ?
C'est la raison d'être de ton projet : savoir enfin tes **vrais** bénéfices. Définitions utilisées :
- **Chiffre d'affaires** = ventes des commandes **livrées** du mois (sans la livraison)
- **Bénéfice brut** = somme des bénéfices de ces commandes
- **Bénéfice net** = bénéfice brut − dépenses du mois

### 5.1 Nouvelle branche
Si la PR des produits est déjà fusionnée :
```bash
git checkout main
git pull
git checkout -b feature/admin-bilan
```
Si elle ne l'est pas encore et que tu veux continuer quand même (plus risqué) :
```bash
git checkout -b feature/admin-bilan      # part de ta branche actuelle
```

### 5.2 Fichiers à créer ou remplacer

| Fichier | Action |
|---|---|
| `src/services/depenses.ts` | **Créer** |
| `src/services/bilan.ts` | **Créer** |
| `src/views/admin/AdminBilanPage.vue` | **Remplacer** tout le contenu |

#### Fichier 5 : `src/services/depenses.ts`
```ts
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Depense } from '@/models';

/** Écoute toutes les dépenses (les plus récentes d'abord). Retourne la fonction pour arrêter l'écoute. */
export function ecouterDepenses(onChange: (d: Depense[]) => void, onError?: (e: Error) => void) {
  const q = query(collection(db, 'depenses'), orderBy('date', 'desc'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Depense)),
    (e) => onError?.(e),
  );
}

export function ajouterDepense(d: Omit<Depense, 'id' | 'date'>) {
  return addDoc(collection(db, 'depenses'), { ...d, date: serverTimestamp() });
}

export function supprimerDepense(id: string) {
  return deleteDoc(doc(db, 'depenses', id));
}
```

#### Fichier 6 : `src/services/bilan.ts`
```ts
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Commande, Depense } from '@/models';

export interface Bilan {
  /** Nombre de commandes livrées dans le mois */
  nbCommandes: number;
  /** Somme des ventes livrées (hors frais de livraison, que le livreur garde) */
  chiffreAffaires: number;
  /** Somme des bénéfices calculés à la confirmation des commandes livrées */
  beneficeBrut: number;
  totalDepenses: number;
  /** beneficeBrut - totalDepenses */
  beneficeNet: number;
  /** Les 5 produits les plus vendus du mois */
  meilleurs: { nom: string; quantite: number }[];
}

/**
 * Calcule le bilan d'un mois. `mois` : 0 = janvier ... 11 = décembre.
 * Les requêtes portent sur un seul champ (date) : Firestore n'a pas besoin d'index spécial.
 * Le statut est filtré ici, dans le code.
 */
export async function calculerBilan(annee: number, mois: number): Promise<Bilan> {
  const debut = Timestamp.fromDate(new Date(annee, mois, 1));
  const fin = Timestamp.fromDate(new Date(annee, mois + 1, 1));

  const [cs, ds] = await Promise.all([
    getDocs(query(collection(db, 'commandes'), where('date', '>=', debut), where('date', '<', fin))),
    getDocs(query(collection(db, 'depenses'), where('date', '>=', debut), where('date', '<', fin))),
  ]);

  const commandes = cs.docs.map((d) => d.data() as Commande).filter((c) => c.statut === 'livree');
  const depenses = ds.docs.map((d) => d.data() as Depense);

  const chiffreAffaires = commandes.reduce((t, c) => t + (c.total ?? 0), 0);
  const beneficeBrut = commandes.reduce((t, c) => t + (c.benefice ?? 0), 0);
  const totalDepenses = depenses.reduce((t, d) => t + (d.montant ?? 0), 0);

  const parProduit = new Map<string, { nom: string; quantite: number }>();
  commandes.forEach((c) =>
    c.lignes.forEach((l) => {
      const cur = parProduit.get(l.produitId) ?? { nom: l.nom, quantite: 0 };
      cur.quantite += l.quantite;
      parProduit.set(l.produitId, cur);
    }),
  );
  const meilleurs = [...parProduit.values()].sort((a, b) => b.quantite - a.quantite).slice(0, 5);

  return {
    nbCommandes: commandes.length,
    chiffreAffaires,
    beneficeBrut,
    totalDepenses,
    beneficeNet: beneficeBrut - totalDepenses,
    meilleurs,
  };
}
```

#### Fichier 7 : `src/views/admin/AdminBilanPage.vue`
```vue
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
```

### ✅ 5.3 Comment tester (avec un calcul à la main)
1. Fais **2 commandes livrées** dans le mois : 2 bagues vendues 10 000 chacune (achat 3 000) = **20 000** de ventes, **14 000** de bénéfice brut. Pour qu'elles comptent, elles doivent passer à **Livrée**.
2. Onglet **Dépenses** : ajoute `Sachets`, `3000`.
3. Onglet **Bilan**, mois courant. Tu dois lire :
   - Chiffre d'affaires : **20 000 Ar**
   - Bénéfice brut : **14 000 Ar**
   - Dépenses : **3 000 Ar**
   - **Bénéfice net : 11 000 Ar**
4. Change le mois : tout passe à 0 (et « Aucune vente livrée »).
5. Supprime la dépense : le net remonte à 14 000.

Si les chiffres sont faux, vérifie : la commande est bien **Livrée** (pas seulement confirmée), et son bénéfice est bien rempli (il est calculé à la **confirmation**).

### 5.4 Commit
```bash
git status
git add src/services/depenses.ts src/services/bilan.ts src/views/admin/AdminBilanPage.vue
git commit -m "feat(admin): dépenses et bilan mensuel"
git push -u origin feature/admin-bilan
```
Puis Pull Request sur GitHub, comme au §3.5.

---

## 6. Finalisation à deux

### 6.1 Fusionner tout dans `main`
Quand les deux PR sont acceptées :
```bash
git checkout main
git pull
npm run build
```
- **Si `npm run build` réussit** : parfait.
- **Si une erreur s'affiche** : copie le message **en entier** (fichier + numéro de ligne + texte) et envoie-le-moi. C'est la première fois que ce code est compilé, c'est normal qu'il y ait un petit ajustement.

### 6.2 Générer l'APK (avec ton binôme)
```bash
npm run build
npx cap sync android
npx cap open android
```
Dans Android Studio : **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Le fichier est dans `android/app/build/outputs/apk/debug/app-debug.apk`.

### 6.3 Liste de contrôle avant la remise
- [ ] Au moins 5 vrais produits avec photos
- [ ] Une commande de test passée jusqu'à « Livrée » et « payée »
- [ ] Bilan cohérent
- [ ] `.env` et `local.properties` **absents** de GitHub (vérifie sur le site GitHub)
- [ ] README à jour (comment lancer, comment se connecter)
- [ ] APK installé et testé sur un vrai téléphone
- [ ] Un compte de démonstration **pour le professeur** : crée-lui un compte dans l'application, puis ajoute son e-mail (minuscules) dans `admins` s'il doit voir la partie admin. Retire-le après la correction.

### 6.4 Déroulé de démo (7 min)
1. **Cliente** : accueil, recherche, fiche produit, favoris, panier.
2. **Cliente** : commande (livraison ville), choix du paiement.
3. **Admin** : la commande arrive, **Confirmer** → le stock baisse.
4. **Admin** : En livraison → Livrée → Payée.
5. **Admin** : Bilan : chiffre d'affaires et bénéfice net.
6. Montrer qu'un compte cliente **ne voit pas** l'Administration (sécurité par rôle + règles Firestore).

---

## 7. Dépannage

| Message / symptôme | Cause probable | Solution |
|---|---|---|
| `permission-denied` / « Missing or insufficient permissions » | Règles non publiées, ou e-mail absent de `admins` | §2.3 et §2.5. Vérifie l'ID en **minuscules**, puis déconnecte-toi / reconnecte-toi |
| « Administration » n'apparaît pas | Statut admin lu à la connexion | Déconnexion puis reconnexion |
| `Unsupported field value: undefined` | Un champ vaut `undefined` dans un `setDoc/updateDoc` | Le code fourni évite ça. Si tu l'as modifié, n'envoie que des champs qui existent |
| Photo refusée / document trop gros | Plus de 1 Mo | Max 3 photos (le code les réduit à ~50 Ko chacune) |
| Le bilan affiche 0 | Commandes pas à l'état « Livrée », ou mauvais mois | Vérifie le statut et le sélecteur de mois |
| Le bilan demande un index | Requête combinée avec le statut | Notre requête ne filtre que sur `date`. Si Firebase affiche un lien « créer l'index », clique dessus, attends 2 min |
| `npm run build` : erreurs de types | Code jamais compilé avant | Envoie-moi l'erreur exacte |
| Écran blanc + `auth/invalid-api-key` | `.env` absent ou mal rempli | Voir le guide `.env`, puis **relancer** `npm run dev` |
| Modif du `.env` sans effet | Vite lit `.env` au démarrage | Ctrl+C puis `npm run dev` |

---

## 8. Mémo Git

| Besoin | Commande |
|---|---|
| Voir l'état | `git status` |
| Voir les branches | `git branch` |
| Changer de branche | `git checkout nom-de-branche` |
| Créer + changer | `git checkout -b feature/nom` |
| Récupérer les nouveautés | `git pull` |
| Enregistrer | `git add fichier1 fichier2` puis `git commit -m "message"` |
| Envoyer | `git push` (la 1ʳᵉ fois : `git push -u origin feature/nom`) |
| Mettre de côté | `git stash` puis `git stash pop` |
| Annuler un fichier modifié | `git restore chemin/du/fichier` |
| Voir l'historique | `git log --oneline -10` |

**Quand ton binôme a modifié `main` pendant que tu travaillais :**
```bash
git checkout main && git pull
git checkout feature/admin-produits
git merge main
```

**Conflit (« CONFLICT » dans le terminal) :** ouvre le fichier signalé. Tu verras :
```
<<<<<<< HEAD
ta version
=======
la version de ton binôme
>>>>>>> main
```
Garde ce qui est bon (ou les deux), **supprime les 3 lignes de repères** (`<<<<<<<`, `=======`, `>>>>>>>`), enregistre, puis :
```bash
git add le-fichier
git commit
```

**Dernier recours (urgence, il reste moins d'une heure)** : si la PR n'est pas relue, fusionne toi-même, en prévenant ton binôme :
```bash
git checkout main
git pull
git merge feature/admin-produits
git push
```

**Règles d'or :** un `git status` avant chaque commit ; jamais `.env` ni `android/local.properties` ; jamais de travail direct sur `main` sauf urgence.
