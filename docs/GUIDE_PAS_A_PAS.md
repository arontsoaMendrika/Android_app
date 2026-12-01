# Guide pas à pas : application Android Lunelle

Projet en binôme · Ionic + Vue 3 + TypeScript + Firebase + Capacitor · durée visée : 2 semaines (30 nov → 13 déc 2026)

---

## 0. Comment lire ce guide

Chaque tâche suit le même modèle :

| Rubrique | Question à laquelle elle répond |
|---|---|
| **Quoi** | Qu'est-ce qu'on fait ? |
| **Pourquoi** | À quoi ça sert, pourquoi maintenant ? |
| **Où** | Dans quel outil, quel site ou quel fichier ? |
| **Comment** | Les gestes exacts, dans l'ordre |
| **Vérifier** | Comment savoir que c'est réussi ? |
| **Pièges** | Les erreurs fréquentes |

Légende : 🅰️ = personne A, 🅱️ = personne B, 👥 = à deux. Les durées sont des estimations.

Les blocs de code se copient tels quels. Les valeurs entre `< >` sont à remplacer.

---

## 1. Vue d'ensemble

### 1.1 Ce qu'on construit
Une application Android pour gérer la boutique Lunelle : **catalogue** des bijoux, **stock**, **commandes** (avec livraison), **dépenses** et **bilan** (bénéfice réel).

### 1.2 Architecture

```
Téléphone Android
 └─ Application (.apk)
     ├─ Interface : Ionic + Vue 3 + TypeScript   (ce qu'on voit à l'écran)
     ├─ Capacitor                                 (emballe le site web en application Android)
     └─ Firebase SDK ──────────────► Firebase (cloud Google)
                                       ├─ Authentication  (connexion e-mail / mot de passe)
                                       └─ Firestore       (base de données)
```

### 1.3 Glossaire

| Mot | Explication simple |
|---|---|
| **Vue 3** | Bibliothèque pour construire l'interface avec des composants (fichiers `.vue`). |
| **Ionic** | Composants visuels prêts pour le mobile (boutons, listes, onglets). |
| **TypeScript** | JavaScript avec des types : l'éditeur signale les erreurs avant de lancer. |
| **Vite** | Outil qui lance le site en développement et le compile (`npm run dev`, `npm run build`). |
| **Capacitor** | Met le site compilé (`dist/`) dans une application Android (dossier `android/`). |
| **Firebase** | Services cloud de Google : pas besoin d'écrire un serveur. |
| **Firestore** | Base de données NoSQL : des *collections* (`produits`) contenant des *documents* (un bijou). |
| **Pinia** | Mémoire globale de l'app (ex : qui est connecté). |
| **SDK Android** | Outils Android nécessaires pour fabriquer l'application. |
| **Gradle** | Outil d'Android Studio qui compile l'application. Le premier lancement est long (téléchargements). |
| **APK** | Le fichier d'installation Android (`app-debug.apk`). |

### 1.4 Le dossier de démarrage

Il contient déjà :
- la configuration (Vite, TypeScript, Capacitor, Firebase) ;
- la **connexion** (page de login + garde qui bloque les pages si on n'est pas connecté) ;
- la **navigation par onglets** (Catalogue, Commandes, Dépenses, Bilan) ;
- les **modèles de données** (`src/models/index.ts`) ;
- un premier service Firestore (`src/services/produits.ts`) ;
- une page Catalogue de test avec un bouton « Ajouter un produit de test » pour vérifier que Firebase marche.

Les pages Commandes, Dépenses et Bilan sont des coquilles vides à remplir.

> **Important :** ce dossier a été écrit à la main, sans pouvoir lancer `npm install` dans mon environnement. Il n'a donc pas été compilé. Si `npm run dev` affiche une erreur que vous n'arrivez pas à corriger en 20 minutes, utilisez le **plan B** (section 4, tâche 1.5).

---

## 2. Organisation du binôme

### 2.1 Répartition

| 🅰️ Personne A | 🅱️ Personne B |
|---|---|
| Projet Firebase, `.env`, règles Firestore | Android Studio, SDK, premier test sur téléphone |
| **Catalogue** (liste, formulaire, photo) | **Commandes** (création, statuts, stock) |
| **Stock** (alertes) | **Dépenses** |
| Partage Facebook / WhatsApp (bonus) | **Bilan** |

Les deux : saisie des vrais produits, tests, README, préparation de la démo.

### 2.2 Règles Git (à respecter dès le début)

```bash
git pull                              # toujours avant de commencer
git checkout -b feature/catalogue     # une branche par fonctionnalité
# ... travail ...
git add .
git commit -m "Catalogue : formulaire d'ajout"
git push -u origin feature/catalogue  # puis Pull Request sur GitHub, relue par l'autre
```

- Petits commits fréquents, messages clairs.
- Ne jamais commiter `.env`.
- Les deux ne modifient pas le même fichier en même temps. Fichiers partagés sensibles : `src/models/index.ts`, `src/router/index.ts`. Prévenez-vous avant de les changer.

---

## 3. Planning

On a perdu la journée 1 : l'objectif est de rattraper l'environnement dès aujourd'hui.

| Jour | Date | Objectif | Phase |
|---|---|---|---|
| J2 | mar 1 déc | Projet qui tourne dans le navigateur + Firebase connecté | 1 |
| J3 | mer 2 déc | **Application sur le téléphone** (jalon critique) | 2 |
| J4 | jeu 3 déc | Connexion validée sur téléphone, comptes créés, catalogue : liste | 3-4 |
| J5-J6 | ven 4 → sam 5 | Catalogue complet (formulaire, photo, recherche) | 4 |
| J7 | dim 6 déc | Stock + alerte | 5 |
| J8-J10 | lun 7 → mer 9 | Commandes | 6 |
| J11-J12 | jeu 10 → ven 11 | Dépenses + Bilan | 7 |
| J13 | sam 12 déc | Tests, vraies données, APK final | 8 |
| J14 | dim 13 déc | Marge de sécurité, README, démo | 9 |

**Règle d'or :** si une étape bloque plus de 30 minutes, notez le message d'erreur exact, passez à autre chose et demandez de l'aide. Une app qui marche de bout en bout vaut mieux qu'une app complète qui plante.

---

# PHASE 1 : Environnement et Firebase (J2)

**État de départ :** Android Studio installé, dépôt Git créé, binôme invité.

## Tâche 1.1 : Installer Node.js 👥 (10 min)

- **Quoi :** installer Node.js (version **LTS**, 20 ou 22) avec npm.
- **Pourquoi :** Vite, Ionic et Capacitor tournent sur Node. Sans lui, aucune commande `npm` ne marche.
- **Où :** nodejs.org → bouton « LTS ».
- **Comment :** lancer l'installateur, tout laisser par défaut. **Fermer et rouvrir le terminal** ensuite.
- **Vérifier :**
  ```bash
  node -v     # v20.x ou v22.x
  npm -v
  ```
- **Pièges :** « commande introuvable » après installation → le terminal n'a pas été rouvert. Capacitor 7 demande Node 20 minimum.

## Tâche 1.2 : Installer les outils en ligne de commande 👥 (5 min)

- **Quoi :** installer la CLI Firebase (et Git si absent).
- **Pourquoi :** `firebase-tools` sert à déployer les règles de sécurité de la base.
- **Comment :**
  ```bash
  npm install -g firebase-tools
  git --version
  ```
  Ionic CLI n'est pas obligatoire : le dossier de démarrage utilise directement Vite et Capacitor.
- **Vérifier :** `firebase --version` affiche un numéro.
- **Pièges :** sur Mac/Linux, `EACCES` → réessayer avec `sudo npm install -g firebase-tools`.

## Tâche 1.3 : Récupérer le dépôt et y mettre le projet 🅰️ (10 min)

- **Quoi :** cloner le dépôt vide, y copier le dossier de démarrage, faire le premier commit.
- **Pourquoi :** le dépôt est la source commune du code ; chacun travaille ensuite sur sa copie.
- **Où :** terminal, dans le dossier où vous rangez vos projets.
- **Comment :**
  1. Cloner : `git clone <url-du-depot>` puis `cd <nom-du-depot>`.
  2. Dézipper **`lunelle-app-demarrage.zip`**. Copier **le contenu** du dossier `lunelle-app/` à la **racine du dépôt** (le fichier `package.json` doit être directement à la racine, pas dans un sous-dossier). Penser aux fichiers cachés (`.gitignore`, `.env.example`).
  3. Premier commit :
     ```bash
     git add .
     git commit -m "Projet de démarrage Ionic Vue + Firebase"
     git push
     ```
  4. 🅱️ fait ensuite `git clone <url-du-depot>` (ou `git pull`).
- **Vérifier :** sur GitHub, `package.json` est visible à la racine, et `.env` n'y est **pas**.
- **Pièges :** copier le dossier entier (sous-dossier `lunelle-app/lunelle-app/`) casse les chemins plus tard. Il vaut mieux corriger tout de suite.

## Tâche 1.4 : Installer les dépendances et lancer dans le navigateur 👥 (10 min)

- **Quoi :** installer les bibliothèques et ouvrir l'app.
- **Pourquoi :** vérifier que le projet est sain avant de brancher Firebase.
- **Comment :**
  ```bash
  npm install
  npm run dev
  ```
  Ouvrir l'adresse affichée (souvent `http://localhost:5173`).
- **Vérifier :** une page s'affiche (elle peut afficher une erreur Firebase tant que `.env` n'est pas rempli : c'est normal).
- **Pièges :**
  - Erreurs de réseau pendant `npm install` → relancer ; vérifier la connexion.
  - Écran blanc → ouvrir la console du navigateur (F12) et lire la première erreur rouge. Les erreurs « Firebase: invalid-api-key » signifient simplement que `.env` est vide.

## Tâche 1.5 (plan B) : si le dossier de démarrage ne compile pas

- **Quoi :** générer un projet officiel puis y recopier notre code.
- **Comment :**
  ```bash
  npm install -g @ionic/cli
  ionic start lunelle-test blank --type=vue
  ```
  Puis copier dans `lunelle-test/` : le dossier `src/` (remplace celui du starter), `.env.example`, `firestore.rules`, `firebase.json`, `firestore.indexes.json`, `capacitor.config.ts`. Ensuite `npm install firebase pinia`. Remplacer le contenu de ce dossier dans le dépôt.
- **Pourquoi :** le projet officiel Ionic est toujours à jour avec les versions des outils.

## Tâche 1.6 : Créer le projet Firebase 🅰️ (10 min)

- **Quoi :** créer le projet cloud qui hébergera comptes et données.
- **Pourquoi :** c'est le « serveur » de l'application, sans rien programmer côté serveur.
- **Où :** console.firebase.google.com (connexion avec un compte Google).
- **Comment :**
  1. **Ajouter un projet** → nom : `lunelle-app` → désactiver Google Analytics (inutile) → Créer.
  2. Sur la page d'accueil du projet, cliquer l'icône **Web** `</>` → surnom : `lunelle-web` → **ne pas** cocher Hosting → Enregistrer.
  3. Un bloc `firebaseConfig` s'affiche. **Le copier** (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
  4. Plus tard : *Paramètres du projet (⚙️) → Général → Vos applications* permet de le revoir.
- **Vérifier :** vous avez les 6 valeurs sous les yeux.
- **Pièges :** ne cherchez pas à activer **Storage** : selon la configuration actuelle de Firebase, il peut exiger un plan payant. On stocke les photos autrement (phase 4).

## Tâche 1.7 : Remplir le fichier `.env` 👥 (5 min)

- **Quoi :** donner à l'app les identifiants du projet Firebase.
- **Pourquoi :** `src/firebase/config.ts` lit ces valeurs. Elles ne sont pas secrètes au sens strict (c'est la sécurité des règles qui protège les données), mais on ne les versionne pas.
- **Comment :**
  1. À la racine : copier `.env.example` en `.env` (`cp .env.example .env`, ou `copy` sous Windows).
  2. Remplir :
     ```
     VITE_FIREBASE_API_KEY=AIza...
     VITE_FIREBASE_AUTH_DOMAIN=lunelle-app.firebaseapp.com
     VITE_FIREBASE_PROJECT_ID=lunelle-app
     VITE_FIREBASE_STORAGE_BUCKET=lunelle-app.firebasestorage.app
     VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
     VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef
     ```
  3. 🅰️ envoie ces valeurs à 🅱️ par message privé ; 🅱️ crée son propre `.env`.
  4. Relancer `npm run dev` (le `.env` n'est lu qu'au démarrage).
- **Vérifier :** la page de connexion s'affiche sans erreur « invalid-api-key ».
- **Pièges :** les noms **doivent** commencer par `VITE_`. Pas d'espace autour du `=`, pas de guillemets.

## Tâche 1.8 : Activer l'authentification 🅰️ (5 min)

- **Quoi :** activer la connexion par e-mail et mot de passe, puis créer les deux comptes.
- **Pourquoi :** seuls vous deux devez accéder aux données de la boutique.
- **Où :** console Firebase → **Build → Authentication**.
- **Comment :**
  1. **Commencer** → fournisseur **Adresse e-mail/Mot de passe** → Activer (laisser « lien par e-mail » désactivé) → Enregistrer.
  2. Onglet **Users → Ajouter un utilisateur** : créer deux comptes (un pour chacun), avec des mots de passe d'au moins 6 caractères. Notez-les.
- **Vérifier :** les deux e-mails apparaissent dans la liste.
- **Pièges :** il n'y a volontairement **pas** de page d'inscription dans l'app : les comptes se créent ici.

## Tâche 1.9 : Créer la base Firestore 🅰️ (5 min)

- **Quoi :** créer la base de données.
- **Où :** console Firebase → **Build → Firestore Database → Créer une base de données**.
- **Comment :** édition **Standard** → emplacement le plus proche (ex : `eur3` ou une région Asie/Europe proche : **non modifiable ensuite**) → démarrer en **mode production** → Créer.
- **Vérifier :** l'onglet « Données » s'affiche (vide).
- **Pièges :** en mode production, tout est refusé tant qu'on n'a pas écrit les règles (tâche suivante). C'est voulu.

## Tâche 1.10 : Déployer les règles de sécurité 🅰️ (10 min)

- **Quoi :** n'autoriser que vos deux e-mails à lire/écrire.
- **Pourquoi :** sans règles, n'importe qui connaissant l'identifiant du projet pourrait lire ou effacer vos données.
- **Où :** fichier `firestore.rules` (à la racine du projet).
- **Comment :**
  1. Dans `firestore.rules`, remplacer `admin1@exemple.com` et `admin2@exemple.com` par **vos deux vrais e-mails** (ceux de la tâche 1.8).
  2. Déployer, au choix :
     - **Méthode console (la plus simple)** : Firestore → onglet **Règles** → coller tout le contenu du fichier → **Publier**.
     - **Méthode terminal :**
       ```bash
       firebase login
       firebase use --add        # choisir lunelle-app, alias : default
       firebase deploy --only firestore:rules
       ```
  3. Commit : `git add firestore.rules && git commit -m "Règles Firestore" && git push`.
- **Vérifier :** voir la tâche 1.11.
- **Pièges :** une faute de frappe dans l'e-mail = accès refusé (« Missing or insufficient permissions »).

## Tâche 1.11 : Premier test de bout en bout (navigateur) 👥 (10 min)

- **Quoi :** se connecter et écrire un produit dans Firestore.
- **Comment :**
  1. `npm run dev`, ouvrir la page.
  2. Se connecter avec un des comptes créés.
  3. Dans l'onglet Catalogue, cliquer **Ajouter un produit de test**.
  4. Contrôler dans la console Firebase → Firestore → collection `produits` : un document apparaît.
- **Vérifier :** le produit s'affiche dans la liste sans recharger la page (temps réel) et existe dans la console.
- **Pièges :**
  - « Missing or insufficient permissions » → règles non publiées ou e-mail différent de celui du compte.
  - « auth/invalid-credential » → mauvais mot de passe/e-mail.
  - Après la vérification, vous pouvez supprimer le produit de test dans la console.

**✅ Fin de la phase 1 : le projet tourne dans le navigateur avec Firebase.** Commitez et poussez.

---

# PHASE 2 : Android et premier test sur téléphone (J3, jalon critique)

## Tâche 2.1 : Vérifier Android Studio et le SDK 🅱️ (15-40 min)

- **Quoi :** s'assurer que le SDK Android est complètement installé.
- **Pourquoi :** sans SDK ni outils en ligne de commande, Capacitor ne peut pas compiler.
- **Où :** Android Studio → écran d'accueil → **More Actions → SDK Manager** (ou *Settings → Languages & Frameworks → Android SDK*).
- **Comment :**
  1. Onglet **SDK Platforms** : cocher une version récente (la dernière « Android 15 / API 35 » ou celle proposée), Apply.
  2. Onglet **SDK Tools** : cocher **Android SDK Build-Tools**, **Android SDK Platform-Tools**, **Android SDK Command-line Tools (latest)**. Apply.
  3. Noter le **Android SDK Location** (chemin en haut de la fenêtre).
  4. Si plus tard une commande dit « SDK location not found » : définir `ANDROID_HOME` sur ce chemin.
     - Mac/Linux : ajouter `export ANDROID_HOME=$HOME/Library/Android/sdk` (Mac) ou `$HOME/Android/Sdk` (Linux) dans `~/.zshrc` ou `~/.bashrc`.
     - Windows : Paramètres → Variables d'environnement → nouvelle variable `ANDROID_HOME` = `C:\Users\<nom>\AppData\Local\Android\Sdk`.
- **Vérifier :** les SDK Platforms et Tools cochés sont marqués « Installed ».
- **Pièges :** le téléchargement est long, il demande beaucoup de données. Prévoir un bon Wi-Fi. Ne pas l'interrompre.

## Tâche 2.2 : Préparer le téléphone 🅱️ (5 min)

- **Quoi :** activer le mode développeur et le débogage USB.
- **Pourquoi :** ça permet à l'ordinateur d'installer l'application directement sur le téléphone (bien plus rapide et léger qu'un émulateur).
- **Comment :**
  1. Paramètres → À propos du téléphone → **Numéro de build** : appuyer **7 fois**.
  2. Paramètres → Options pour les développeurs → activer **Débogage USB**.
  3. Brancher en USB. Sur le téléphone, accepter « Autoriser le débogage USB ? ».
  4. Le mode USB doit être « Transfert de fichiers » (pas « Charge seule ») sur certains modèles.
- **Vérifier :** dans le dossier `platform-tools` du SDK, `adb devices` liste le téléphone avec l'état `device`.
- **Pièges :** `unauthorized` → regarder l'écran du téléphone et accepter. Un câble « charge seule » ne transmet pas de données. Sous Windows, installer le pilote USB du fabricant si le téléphone n'apparaît pas.

## Tâche 2.3 : Compiler le site et ajouter la plateforme Android 🅱️ (10 min)

- **Quoi :** fabriquer le dossier `android/` (le vrai projet Android).
- **Pourquoi :** Capacitor a besoin du site compilé (`dist/`) pour le mettre dans l'application.
- **Où :** terminal, à la racine du projet.
- **Comment :**
  ```bash
  npm run build           # crée le dossier dist/ (doit se terminer sans erreur)
  npx cap add android     # crée le dossier android/ (une seule fois)
  npx cap sync android    # copie dist/ dans android/
  ```
- **Vérifier :** un dossier `android/` existe.
- **Pièges :**
  - `npm run build` échoue sur une erreur TypeScript → lire le fichier et la ligne indiqués. Pour tester vite, vous pouvez remplacer temporairement le script `build` par `vite build` (sans `vue-tsc`), puis corriger les types ensuite.
  - « Could not find the web assets directory: ./dist » → `npm run build` n'a pas été fait.
  - **Le `.env` est lu au build** : refaites `npm run build` après toute modification.

## Tâche 2.4 : Lancer l'application sur le téléphone 🅱️ (20-30 min la première fois)

- **Quoi :** installer et ouvrir l'app Lunelle sur le téléphone.
- **Comment :**
  - **Option 1, ligne de commande :**
    ```bash
    npx cap run android     # choisir le téléphone dans la liste
    ```
  - **Option 2, via Android Studio :**
    ```bash
    npm run studio          # ouvre le projet android/ dans Android Studio
    ```
    Attendre la fin du *Gradle sync* (barre en bas), choisir le téléphone dans la liste en haut, cliquer le bouton **▶ Run**.
- **Vérifier :** la page de connexion Lunelle s'ouvre sur le téléphone. Se connecter, ajouter un produit de test. Vérifier qu'il apparaît aussi sur l'ordinateur (temps réel).
- **Pièges :**
  - Le premier *Gradle sync* peut durer 10-20 minutes : il télécharge beaucoup de choses. C'est normal.
  - Erreur de version JDK/Gradle → Android Studio propose souvent un bouton « Update »/« Fix » : l'accepter.
  - Écran blanc dans l'app → le `.env` était vide au moment du build : remplir, `npm run build`, `npx cap sync android`, relancer.
  - Le téléphone doit avoir **internet** (données ou Wi-Fi) pour Firebase.

## Tâche 2.5 : Générer un premier APK 🅱️ (10 min)

- **Quoi :** produire le fichier `app-debug.apk`.
- **Pourquoi :** c'est ce que vous donnerez au professeur. Mieux vaut savoir le faire dès maintenant.
- **Comment :** dans Android Studio : menu **Build → Build App Bundle(s) / APK(s) → Build APK(s)**. Une notification « locate » apparaît. Sinon, le fichier est dans :
  ```
  android/app/build/outputs/apk/debug/app-debug.apk
  ```
- **Vérifier :** envoyer l'APK sur un autre téléphone (WhatsApp, câble, Drive), l'installer (autoriser les « sources inconnues ») et l'ouvrir.
- **Pièges :** certains téléphones bloquent l'installation (Play Protect) : choisir « Installer quand même ».

## Tâche 2.6 : Commit de la phase 2 👥

```bash
git status                # android/ doit apparaître, mais pas android/build ni .gradle
git add .
git commit -m "Ajout de la plateforme Android (Capacitor)"
git push
```
Puis 🅰️ fait `git pull`. Pour **tester sur son téléphone**, 🅰️ n'a qu'à faire `npm install`, créer son `.env`, puis `npm run build && npx cap sync android` et lancer.

**✅ Fin de la phase 2 : l'app tourne sur un vrai téléphone.** C'est le plus grand risque du projet : il est derrière vous.

---

# PHASE 3 : Connexion et navigation (J4)

Déjà fournies dans le dossier de démarrage. Il reste à **valider** et à comprendre le code.

## Tâche 3.1 : Comprendre et valider la connexion 👥 (30 min)

- **Quoi :** relire `src/stores/auth.ts`, `src/router/index.ts`, `src/views/LoginPage.vue`.
- **Pourquoi :** vous devez pouvoir expliquer au professeur comment la protection des pages fonctionne.
- **Comment, ce que fait le code :**
  1. Au démarrage (`main.ts`), on attend la réponse de Firebase (`auth.init()`) avant d'activer le routeur.
  2. Le routeur contient une **garde** : sans utilisateur connecté, toute page redirige vers `/login`.
  3. Après connexion, `router.replace('/')` renvoie vers le catalogue.
  4. Firebase garde la session : on reste connecté à la réouverture de l'app.
- **Vérifier (sur téléphone) :**
  - bon mot de passe → arrive sur le catalogue ;
  - mauvais mot de passe → message d'erreur en français ;
  - fermer complètement l'app et la rouvrir → toujours connecté ;
  - icône de déconnexion (en haut à droite) → retour à la page de connexion.

## Tâche 3.2 : Se répartir les branches 👥 (10 min)

```bash
git checkout -b feature/catalogue        # 🅰️
git checkout -b feature/commandes        # 🅱️
```

---

# PHASE 4 : Catalogue (J5-J6) 🅰️

**Objectif :** tous vos bijoux dans l'app (liste, ajout, modification, suppression, photo, recherche, description à copier).

## Tâche 4.1 : Fonctions de service complètes

- **Où :** `src/services/produits.ts` (déjà prêt : `ecouterProduits`, `ajouterProduit`, `modifierProduit`, `supprimerProduit`).
- **Pourquoi :** les pages ne parlent **jamais** directement à Firestore ; elles appellent ces fonctions. Ça garde le code lisible et facile à tester.
- **Vérifier :** rien à ajouter pour l'instant.

## Tâche 4.2 : Liste du catalogue

- **Quoi :** transformer la page de test en vraie liste.
- **Où :** `src/views/CataloguePage.vue`.
- **Comment :**
  1. Remplacer la ligne de texte par une carte (`ion-card`) ou un `ion-item` avec miniature : `<ion-thumbnail slot="start"><img :src="p.photo" /></ion-thumbnail>`.
  2. Afficher : nom, catégorie, prix de vente, **stock** (voir phase 5).
  3. Ajouter un **bouton flottant « + »** :
     ```html
     <ion-fab slot="fixed" vertical="bottom" horizontal="end">
       <ion-fab-button @click="ouvrirFormulaire()"><ion-icon :icon="add" /></ion-fab-button>
     </ion-fab>
     ```
     Importer `IonFab`, `IonFabButton`, `add` (depuis `ionicons/icons`).
  4. **Retirer** le bouton « produit de test ».
- **Vérifier :** les produits créés dans la console apparaissent dans la liste.

## Tâche 4.3 : Formulaire d'ajout et de modification

- **Quoi :** une fenêtre (modal) avec les champs : nom, catégorie, prix d'achat, prix de vente, stock, description, photo.
- **Pourquoi :** c'est le cœur de la saisie. Il sert à la fois pour créer (champs vides) et modifier (champs préremplis).
- **Où :** nouveau fichier `src/components/ProduitForm.vue` (créer le dossier `components`).
- **Comment :**
  1. Utiliser `IonModal` + `IonInput`, `IonSelect`, `IonTextarea`. Pour les nombres : `<ion-input type="number" v-model.number="form.prixVente" />`.
  2. Catégories du `IonSelect` : `bague`, `collier`, `boucles`, `bracelet`, `autre` (type `Categorie` du modèle).
  3. **Validation avant enregistrement** : nom non vide, prix ≥ 0, stock entier ≥ 0, prix de vente ≥ prix d'achat (sinon avertir, sans bloquer).
  4. Au clic sur « Enregistrer » : si `form.id` existe → `modifierProduit(id, …)`, sinon `ajouterProduit(…)`.
  5. Afficher une erreur en rouge si l'enregistrement échoue (comme dans la page de test).
- **Vérifier :** créer, modifier, recharger la page : les changements sont conservés.
- **Pièges :** `v-model` sur un champ numérique renvoie du texte sans `.number` : on stockerait `"10000"` au lieu de `10000` et les calculs du bilan seraient faux.

## Tâche 4.4 : Photo du bijou (sans Firebase Storage)

- **Quoi :** choisir une photo, la **réduire**, et la stocker directement dans le document du produit.
- **Pourquoi :** une photo de téléphone pèse plusieurs Mo, alors qu'un document Firestore est limité à 1 Mo. En la réduisant à 600 px (~50 Ko), elle tient dans le document, sans service payant.
- **Où :** nouveau fichier `src/services/image.ts`.
- **Comment :**
  ```ts
  /** Réduit une image à `maxSize` px max et la renvoie en JPEG base64 (data URL). */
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
  Dans le formulaire :
  ```html
  <input type="file" accept="image/*" @change="choisirPhoto" />
  <img v-if="form.photo" :src="form.photo" style="max-width:100%" />
  ```
  ```ts
  async function choisirPhoto(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) form.photo = await compresserImage(file);
  }
  ```
- **Vérifier :** sur téléphone, le sélecteur propose appareil photo ou galerie ; la miniature apparaît dans la liste ; le document dans la console Firebase pèse bien moins de 1 Mo.
- **Pièges :** ne chargez pas de grosses photos dans la liste complète sans les réduire : l'app deviendrait lente. 600 px et qualité 0,7 suffisent.

## Tâche 4.5 : Recherche et filtre par catégorie

- **Quoi :** barre de recherche et boutons par catégorie.
- **Comment :** `IonSearchbar` lié à `recherche`, `IonSegment` pour la catégorie, puis une propriété calculée :
  ```ts
  const filtres = computed(() =>
    produits.value.filter(p =>
      p.nom.toLowerCase().includes(recherche.value.toLowerCase()) &&
      (categorie.value === 'toutes' || p.categorie === categorie.value)));
  ```
  La boucle `v-for` parcourt `filtres` au lieu de `produits`. Le filtrage se fait dans le téléphone : pas besoin d'index Firestore.
- **Vérifier :** taper « bague » ne montre que les bagues.

## Tâche 4.6 : Suppression avec confirmation

- **Comment :** `alertController` d'Ionic (« Supprimer ce produit ? ») puis `supprimerProduit(id)`. Glisser un `IonItemSliding` avec une option « Supprimer » est pratique sur mobile.
- **Pourquoi la confirmation :** une suppression est définitive.

## Tâche 4.7 : Bouton « Copier la description »

- **Quoi :** copier le texte de vente d'un bijou pour le coller dans Facebook ou Messenger.
- **Comment, au plus simple :**
  ```ts
  await navigator.clipboard.writeText(`${p.nom}\n${p.description}\nPrix : ${p.prixVente} Ar`);
  ```
  Puis un `toastController` « Copié ». Si le presse-papiers est refusé dans le WebView, installer `@capacitor/clipboard`.
- **Pourquoi :** vos descriptions étaient dans l'app Notes ; elles vivent maintenant avec les produits.

## Tâche 4.8 : Saisie des vrais produits 👥

- **Quoi :** entrer vos 21+ modèles (bagues, boucles d'oreilles, bracelets, colliers) avec prix d'achat, prix de vente, stock et photo.
- **Pourquoi :** une démo avec de vraies données est bien plus convaincante, et le bilan n'a de sens qu'avec les vrais prix d'achat.
- **Comment :** à deux, chacun saisit une catégorie. Récupérer les prix et descriptions depuis vos notes.
- **Pièges :** utiliser un seul format pour les noms (« Bague étoile de mer »), pour éviter les doublons.

## Tâche 4.9 : Commit et Pull Request 🅰️

```bash
git add . && git commit -m "Catalogue : liste, formulaire, photo, recherche" && git push -u origin feature/catalogue
```
Créer la Pull Request sur GitHub ; 🅱️ la relit et la fusionne dans `main`. Puis tout le monde fait `git checkout main && git pull`.

---

# PHASE 5 : Stock (J7) 🅰️

**Principe :** le stock est un champ `stock` dans chaque produit. Il est **diminué automatiquement** par les commandes (phase 6) et modifiable à la main (réapprovisionnement).

## Tâche 5.1 : Afficher et ajuster le stock

- **Comment :**
  - Dans la liste : un badge `Stock : 3`, en **rouge** si `stock <= 2`, en **gris barré « Rupture »** si `0` :
    ```html
    <ion-badge :color="p.stock === 0 ? 'medium' : p.stock <= 2 ? 'danger' : 'success'">
      {{ p.stock === 0 ? 'Rupture' : p.stock }}
    </ion-badge>
    ```
  - Boutons **+** et **−** à côté du stock : `modifierProduit(p.id!, { stock: p.stock + 1 })`. Bloquer en dessous de 0.
  - Utiliser `increment` de Firestore pour éviter les erreurs si deux personnes modifient en même temps :
    ```ts
    import { increment } from 'firebase/firestore';
    updateDoc(doc(db, 'produits', id), { stock: increment(-1) });
    ```
- **Pourquoi :** vos stocks sont petits (1 à 3 pièces par modèle) : savoir d'un coup d'œil ce qui est en rupture évite de promettre un bijou qu'on n'a plus.

## Tâche 5.2 : Alerte de stock faible

- **Comment :** en haut du catalogue, une ligne « ⚠️ 4 produits en stock faible » (nombre de produits avec `stock <= 2`), cliquable pour filtrer.
- **Vérifier :** descendre un produit à 1 → le compteur change.
- **Pour aller plus loin (V2) :** notifications push. Hors délai.

---

# PHASE 6 : Commandes (J8-J10) 🅱️

**Objectif :** enregistrer une vente complète (client, articles, livraison) et mettre le stock à jour automatiquement.

## Tâche 6.1 : Service des commandes

- **Où :** nouveau fichier `src/services/commandes.ts`.
- **Pourquoi une transaction :** créer la commande **et** diminuer le stock doivent réussir **ensemble** ou échouer **ensemble**. Sinon on pourrait vendre un produit qu'on n'a plus, ou perdre du stock sans commande.
- **Comment :**
  ```ts
  import {
    collection, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc,
  } from 'firebase/firestore';
  import { db } from '@/firebase/config';
  import { FRAIS_LIVRAISON, type Commande, type StatutCommande } from '@/models';

  export function ecouterCommandes(onChange: (c: Commande[]) => void) {
    const q = query(collection(db, 'commandes'), orderBy('date', 'desc'));
    return onSnapshot(q, snap =>
      onChange(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Commande)));
  }

  type NouvelleCommande = Pick<Commande, 'client' | 'lignes' | 'zoneLivraison'>;

  export async function creerCommande(cmd: NouvelleCommande) {
    await runTransaction(db, async (tx) => {
      // 1. Lire tous les produits concernés (toutes les lectures AVANT les écritures)
      const refs = cmd.lignes.map(l => doc(db, 'produits', l.produitId));
      const snaps = await Promise.all(refs.map(r => tx.get(r)));

      // 2. Vérifier le stock
      snaps.forEach((s, i) => {
        const stock = (s.data()?.stock ?? 0) as number;
        if (stock < cmd.lignes[i].quantite) {
          throw new Error(`Stock insuffisant pour « ${cmd.lignes[i].nom} » (reste ${stock})`);
        }
      });

      // 3. Diminuer le stock
      snaps.forEach((s, i) => {
        tx.update(refs[i], { stock: (s.data()!.stock as number) - cmd.lignes[i].quantite });
      });

      // 4. Enregistrer la commande
      const total = cmd.lignes.reduce((t, l) => t + l.prixUnitaire * l.quantite, 0);
      const benefice = cmd.lignes.reduce((t, l) => t + (l.prixUnitaire - l.prixAchat) * l.quantite, 0);
      tx.set(doc(collection(db, 'commandes')), {
        ...cmd,
        fraisLivraison: FRAIS_LIVRAISON[cmd.zoneLivraison],
        statut: 'a_livrer',
        total,
        benefice,
        date: serverTimestamp(),
      });
    });
  }

  export function changerStatut(id: string, statut: StatutCommande) {
    return updateDoc(doc(db, 'commandes', id), { statut });
  }
  ```
- **Vérifier :** voir 6.4.
- **Pièges :**
  - Dans une transaction, **toutes les lectures doivent précéder les écritures**.
  - Une transaction **demande internet** : hors connexion, elle échoue. Afficher le message d'erreur à l'utilisateur.
  - Si le même produit apparaît deux fois dans `lignes`, le calcul du stock est faux : **fusionnez les lignes** identiques (augmentez la quantité) dans le formulaire.

## Tâche 6.2 : Liste des commandes

- **Comment :** `CommandesPage.vue` écoute `ecouterCommandes`. Pour chaque commande : nom du client, total, statut (badge coloré), date. Filtre par statut avec un `IonSegment` (À livrer / Livrées / Payées).
- **Pourquoi :** votre besoin principal est de savoir **quoi livrer aujourd'hui** et **qui n'a pas encore payé**.

## Tâche 6.3 : Formulaire de nouvelle commande

- **Comment :**
  1. Champs client : nom, téléphone, adresse.
  2. **Sélection des articles** : liste de produits **avec stock > 0** ; on choisit le produit et la quantité. Pour chaque ligne, copier **au moment de la sélection** :
     ```ts
     { produitId: p.id!, nom: p.nom, quantite: 1, prixUnitaire: p.prixVente, prixAchat: p.prixAchat }
     ```
  3. **Zone de livraison** : `ville` (4 000 Ar) ou `peripherie` (5 000 Ar), via `IonSegment`.
  4. **Récapitulatif en direct** : total articles, frais de livraison, **total à payer par le client** = total + livraison.
  5. Bouton « Enregistrer » → `creerCommande(...)`, message d'erreur en rouge si le stock est insuffisant.
- **Pourquoi copier les prix dans la ligne :** si vous changez un prix demain, le bilan des anciennes ventes ne doit pas bouger.
- **Note métier :** le livreur garde les frais de livraison et vous reverse le prix hors livraison ; le **bénéfice** ne compte donc pas la livraison (c'est déjà le cas dans `creerCommande`).

## Tâche 6.4 : Changement de statut

- **Comment :** sur chaque commande, des boutons « Marquer livrée » → `livre`, « Marquer payée » → `paye`. Le statut `annule` est possible ; **optionnel** : remettre le stock en place (`increment(+quantite)` pour chaque ligne).
- **Vérifier (scénario de test complet) :**
  1. Produit « Bague test » avec stock 3.
  2. Créer une commande de 2 pièces → stock passe à **1**.
  3. Essayer d'en commander 2 de plus → message « Stock insuffisant ».
  4. Passer la commande à « livrée » puis « payée ».

## Tâche 6.5 : Commit et Pull Request 🅱️
Comme en 4.9, branche `feature/commandes`.

---

# PHASE 7 : Dépenses et Bilan (J11-J12)

## Tâche 7.1 : Dépenses 🅱️ (ou 🅰️ selon l'avancement)

- **Où :** `src/services/depenses.ts` et `DepensesPage.vue`.
- **Comment :**
  ```ts
  import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
  import { db } from '@/firebase/config';
  import type { Depense } from '@/models';

  export function ecouterDepenses(onChange: (d: Depense[]) => void) {
    const q = query(collection(db, 'depenses'), orderBy('date', 'desc'));
    return onSnapshot(q, snap => onChange(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Depense)));
  }
  export const ajouterDepense = (d: Omit<Depense, 'id' | 'date'>) =>
    addDoc(collection(db, 'depenses'), { ...d, date: serverTimestamp() });
  export const supprimerDepense = (id: string) => deleteDoc(doc(db, 'depenses', id));
  ```
  Formulaire : type (sachets / boost / autre), montant, note. Liste avec total.
- **Pourquoi :** sachets et boost de la page sont vos dépenses réelles ; sans elles, le « bénéfice » serait trop optimiste.
- **Pièges :** `type="number"` + `v-model.number` pour le montant.

## Tâche 7.2 : Calcul du bilan mensuel

- **Quoi :** pour un mois choisi : chiffre d'affaires, bénéfice brut, dépenses, **bénéfice net**.
- **Définitions (à garder, expliquez-les au prof) :**
  - **Chiffre d'affaires** = somme des `total` des commandes **livrées ou payées** du mois (hors livraison).
  - **Bénéfice brut** = somme des `benefice` de ces commandes.
  - **Dépenses** = somme des `montant` du mois.
  - **Bénéfice net** = bénéfice brut − dépenses.
- **Où :** `src/services/bilan.ts` (calcul) et `BilanPage.vue` (affichage).
- **Comment :**
  ```ts
  import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
  import { db } from '@/firebase/config';
  import type { Commande, Depense } from '@/models';

  export async function calculerBilan(annee: number, mois: number) { // mois : 0 = janvier ... 11 = décembre
    const debut = Timestamp.fromDate(new Date(annee, mois, 1));
    const fin = Timestamp.fromDate(new Date(annee, mois + 1, 1));

    const [cs, ds] = await Promise.all([
      getDocs(query(collection(db, 'commandes'), where('date', '>=', debut), where('date', '<', fin))),
      getDocs(query(collection(db, 'depenses'), where('date', '>=', debut), where('date', '<', fin))),
    ]);

    const commandes = cs.docs.map(d => d.data() as Commande)
      .filter(c => c.statut === 'livre' || c.statut === 'paye');
    const depenses = ds.docs.map(d => d.data() as Depense);

    const chiffreAffaires = commandes.reduce((t, c) => t + c.total, 0);
    const beneficeBrut = commandes.reduce((t, c) => t + c.benefice, 0);
    const totalDepenses = depenses.reduce((t, d) => t + d.montant, 0);

    // Meilleurs produits
    const parProduit = new Map<string, { nom: string; quantite: number }>();
    commandes.forEach(c => c.lignes.forEach(l => {
      const cur = parProduit.get(l.produitId) ?? { nom: l.nom, quantite: 0 };
      cur.quantite += l.quantite;
      parProduit.set(l.produitId, cur);
    }));
    const meilleurs = [...parProduit.values()].sort((a, b) => b.quantite - a.quantite).slice(0, 5);

    return {
      nbCommandes: commandes.length,
      chiffreAffaires, beneficeBrut, totalDepenses,
      beneficeNet: beneficeBrut - totalDepenses,
      meilleurs,
    };
  }
  ```
- **Pourquoi `where` sur un seul champ :** les requêtes avec un intervalle sur **un seul champ** n'ont pas besoin d'index à créer. On filtre le statut dans le code.
- **Vérifier :** faire à la main un exemple : 2 commandes (10 000 Ar vendus, 4 000 Ar d'achat) et 3 000 Ar de sachets → CA 20 000, brut 12 000, net 9 000. Comparer avec l'écran.

## Tâche 7.3 : Écran du bilan

- **Comment :** un sélecteur de mois (`IonSelect` ou `IonDatetime` en mode mois/année), puis 4 cartes (Chiffre d'affaires, Bénéfice brut, Dépenses, **Bénéfice net**) et la liste « Top produits ». Les montants s'affichent avec séparateur : `n.toLocaleString('fr-FR') + ' Ar'`.
- **Graphique (facultatif)** : barres simples en CSS (une `div` dont la largeur vaut le pourcentage de la valeur maximale). Pas besoin de bibliothèque.
- **Pièges :** mois à **zéro** (0 = janvier) ; une commande du 30 nov à 23 h 30 peut dépendre du fuseau, c'est normal.

---

# PHASE 8 : Finitions et tests (J13)

## Tâche 8.1 : Liste de contrôle fonctionnelle 👥 (2 h)

Cocher ensemble, **sur un vrai téléphone** :

- [ ] Connexion / déconnexion / session conservée
- [ ] Ajouter, modifier, supprimer un produit, avec photo
- [ ] Recherche et filtre par catégorie
- [ ] Stock : +/−, rupture, alerte
- [ ] Commande : création, stock diminué, refus si insuffisant
- [ ] Statuts : à livrer → livrée → payée
- [ ] Dépenses : ajout, total
- [ ] Bilan : chiffres vérifiés à la main
- [ ] Mode avion : l'app s'ouvre et affiche les produits déjà chargés
- [ ] Pas de texte en anglais ou de « TODO » visible

## Tâche 8.2 : Nom et icône de l'application 👥 (20 min)

- **Nom :** dans `capacitor.config.ts`, `appName: 'Lunelle'`, puis `npx cap sync android`.
- **Icône :** dans Android Studio → clic droit sur `app/res` → **New → Image Asset** → choisir votre logo. Sinon, installer `@capacitor/assets` pour la générer à partir d'un fichier `assets/icon-only.png` (1024×1024).

## Tâche 8.3 : Corriger les bugs relevés

Les réparer par ordre d'importance : un bug qui bloque une commande passe avant un décalage de couleur.

## Tâche 8.4 : Générer l'APK final 🅱️

```bash
npm run build
npx cap sync android
```
Puis Android Studio : **Build → Build App Bundle(s) / APK(s) → Build APK(s)**. Renommer le fichier `Lunelle.apk`. Tester **l'installation de cet APK** sur un téléphone qui n'a jamais eu l'app.

---

# PHASE 9 : Livraison au professeur (J14)

## Tâche 9.1 : Préparer la remise

- **L'APK** (`Lunelle.apk`), envoyé via Drive ou WhatsApp. Joindre une **courte note d'installation** : « Autoriser l'installation depuis des sources inconnues ».
- **Un compte de démonstration** (e-mail + mot de passe) pour que le professeur puisse se connecter. **Ajoutez son e-mail** dans la liste de `firestore.rules` (ou donnez l'accès à un compte de test **dont l'e-mail est autorisé**) et republiez les règles. Sans cela, il verra une page vide.
- **Le dépôt Git** à jour, avec un README.
- **Demander au professeur** s'il veut l'APK « debug » (suffisant en général) ou un APK signé « release ».

## Tâche 9.2 : Scénario de démonstration (5 min)

1. Connexion.
2. Catalogue : recherche, une fiche avec photo, copier la description.
3. Créer une commande → montrer que le stock baisse.
4. Passer la commande en « livrée » puis « payée ».
5. Ajouter une dépense (sachets).
6. Bilan : montrer le bénéfice net et expliquer le calcul.
7. Dire ce que vous feriez ensuite (V2 : sticker du colis, compte livreur, notifications).

## Tâche 9.3 : Ce qu'il faut savoir expliquer
- Pourquoi Firebase plutôt qu'un serveur à écrire.
- Pourquoi une transaction pour les commandes.
- Pourquoi on copie les prix dans chaque ligne de commande.
- Comment les règles Firestore protègent les données.
- Pourquoi Capacitor : un seul code web, une application Android.

---

# BONUS : Partage Facebook / WhatsApp

- **Quoi :** bouton « Partager » sur un produit ou un « pack » (plusieurs produits).
- **Comment :** installer `npm install @capacitor/share`, puis :
  ```ts
  import { Share } from '@capacitor/share';
  await Share.share({ title: p.nom, text: `${p.nom}\n${p.description}\nPrix : ${p.prixVente} Ar` });
  ```
  Puis `npm run build && npx cap sync android`. Pour joindre l'image, il faut l'enregistrer en fichier : à garder pour la V2.
- **Pourquoi bonus :** pratique mais pas nécessaire pour la démonstration.

---

# DÉPANNAGE : erreurs fréquentes

| Problème | Cause probable | Solution |
|---|---|---|
| `npm: command not found` | Node pas installé / terminal pas relancé | Réinstaller Node, rouvrir le terminal |
| Écran blanc dans le navigateur | Erreur JavaScript | F12 → Console → lire la première erreur rouge |
| `Firebase: Error (auth/invalid-api-key)` | `.env` vide ou mal nommé | Vérifier les noms `VITE_…`, relancer `npm run dev` |
| `Missing or insufficient permissions` | Règles Firestore / mauvais e-mail | Vérifier `firestore.rules` et l'e-mail du compte connecté |
| `auth/invalid-credential` | Mauvais identifiants | Vérifier dans Authentication → Users |
| `Could not find the web assets directory: ./dist` | Pas de build | `npm run build` |
| App Android blanche ou sans Firebase | `.env` rempli après le build | `npm run build` puis `npx cap sync android` |
| `SDK location not found` | `ANDROID_HOME` absent | Définir `ANDROID_HOME` (tâche 2.1) ou créer `android/local.properties` avec `sdk.dir=<chemin>` |
| Téléphone absent de la liste | Débogage USB / câble | Autoriser sur le téléphone, essayer un autre câble, `adb devices` |
| Gradle très lent / bloqué | Premier téléchargement | Patienter, vérifier la connexion, ne pas fermer |
| Erreur TypeScript au `build` | Type incorrect | Lire fichier + ligne ; en dernier recours utiliser `any` ponctuellement |
| `git push` rejeté | Branche en retard | `git pull --rebase` puis `git push` |
| Conflit Git | Même fichier modifié à deux | Ouvrir le fichier, garder les deux versions utiles, supprimer les marques `<<<<<<<`, `git add`, `git commit` |
| Photos trop lourdes | Image non réduite | Utiliser `compresserImage` (tâche 4.4) |
| La transaction de commande échoue | Pas d'internet | Reconnecter ; les transactions ne marchent pas hors ligne |

---

# AIDE-MÉMOIRE : commandes

```bash
npm install                  # installer les dépendances (après un git pull qui change package.json)
npm run dev                  # tester dans le navigateur
npm run build                # compiler le site (dist/)
npx cap sync android         # copier dist/ dans le projet Android
npm run android              # build + sync + lancer sur le téléphone
npm run studio               # ouvrir Android Studio

git pull                     # récupérer le travail de l'autre
git checkout -b feature/xxx  # nouvelle branche
git add . && git commit -m "message" && git push
```

**Rituel à chaque séance :** `git pull` → `npm install` → `npm run dev` → travail → test sur téléphone → commit → push.
