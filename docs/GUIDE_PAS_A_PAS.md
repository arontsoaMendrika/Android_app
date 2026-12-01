# Guide pas à pas : application Android Lunelle

Application de vente Android (clientes + administration) · Ionic + Vue 3 + TypeScript + Firebase + Capacitor · projet en binôme · durée visée : 2 semaines (30 nov → 13 déc 2026)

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
Une **application Android de vente pour Lunelle**, dans l'esprit de SHEIN : les clientes parcourent les bijoux, ajoutent au panier, commandent et suivent leurs commandes. Une partie **administration**, **invisible pour les clientes**, permet à vous deux de gérer les produits, le stock, les commandes et le bilan.

### 1.2 Fonctionnalités

| Côté | Fonctionnalités |
|---|---|
| **Cliente (indispensable)** | Inscription / connexion · accueil (bannière, catégories, nouveautés) · boutique avec recherche, filtre et tri · fiche produit (photos, prix, stock) · panier · commande avec zone de livraison et paiement (à la livraison ou Mobile Money) · mes commandes avec leur statut |
| **Cliente (conseillé)** | Favoris · bouton WhatsApp « poser une question » · profil avec adresse enregistrée |
| **Administration** | Produits et stock (avec photos et prix d'achat) · commandes (confirmer, livraison, paiement, annulation) · dépenses et bilan (bénéfice réel) |
| **Bonus si le temps le permet** | Prix barré / promotions · notifications · avis · codes promo |
| **Hors périmètre** | Paiement par carte en ligne · suivi GPS du livreur · plusieurs langues · tailles de bagues |

### 1.3 Deux rôles : cliente et administrateur

- **Cliente** : tout compte créé depuis l'application. Elle voit la boutique, son panier, ses commandes et ses favoris. **Rien d'autre.**
- **Administrateur** : un compte dont l'e-mail figure dans la collection Firestore `admins` (créée à la main dans la console par vous deux). Seul lui voit l'entrée « Administration » dans l'onglet Compte.

**Comment on garantit que les clientes ne voient jamais l'admin (deux niveaux) :**
1. **L'écran** : le menu « Administration » n'est affiché que si `auth.isAdmin`, et la garde du routeur refuse l'accès aux pages `/admin/...` aux autres.
2. **La base de données (le plus important)** : les règles Firestore (`firestore.rules`) refusent côté serveur toute écriture de produits, toute lecture des prix d'achat, des dépenses ou des commandes des autres, même si quelqu'un contournait l'écran. Cacher un bouton ne protège rien tout seul : c'est la règle serveur qui protège.

### 1.4 Architecture

```
Téléphone Android
 └─ Application (.apk)
     ├─ Interface : Ionic + Vue 3 + TypeScript   (ce qu'on voit à l'écran)
     ├─ Capacitor                                 (emballe le site web en application Android)
     └─ Firebase SDK ──────────────► Firebase (cloud Google)
                                       ├─ Authentication  (comptes e-mail / mot de passe)
                                       └─ Firestore       (base de données + règles de sécurité)
```

Collections Firestore :

| Collection | Contenu | Qui lit | Qui écrit |
|---|---|---|---|
| `produits` | nom, prix de vente, stock, photos, description, actif | tout le monde | admins |
| `couts` | prix d'achat (un document par produit, même id) | admins | admins |
| `utilisateurs` | profil et favoris de chaque cliente | elle-même (et les admins) | elle-même |
| `commandes` | commandes | la cliente (les siennes) et les admins | cliente : création ; admins : modifications |
| `depenses` | sachets, boost... | admins | admins |
| `admins` | un document par administrateur (id = son e-mail) | chacun lit le sien | personne (console seulement) |

### 1.5 Glossaire

| Mot | Explication simple |
|---|---|
| **Vue 3** | Bibliothèque pour construire l'interface avec des composants (fichiers `.vue`). |
| **Ionic** | Composants visuels prêts pour le mobile (boutons, listes, onglets). |
| **TypeScript** | JavaScript avec des types : l'éditeur signale les erreurs avant de lancer. |
| **Vite** | Outil qui lance le site en développement et le compile (`npm run dev`, `npm run build`). |
| **Capacitor** | Met le site compilé (`dist/`) dans une application Android (dossier `android/`). |
| **Firebase** | Services cloud de Google : pas besoin d'écrire un serveur. |
| **Firestore** | Base NoSQL : des *collections* (`produits`) contenant des *documents* (un bijou). |
| **Règles Firestore** | Le « portier » de la base : elles décident qui peut lire ou écrire quoi. |
| **Pinia** | Mémoire globale de l'app (qui est connecté, contenu du panier, liste des produits). |
| **SDK Android** | Outils Android nécessaires pour fabriquer l'application. |
| **Gradle** | Outil d'Android Studio qui compile l'application. Le premier lancement est long. |
| **APK** | Le fichier d'installation Android (`app-debug.apk`). |

### 1.6 Décisions techniques importantes (à savoir expliquer au professeur)

1. **Le stock diminue à la confirmation, pas à la commande.** Une cliente n'a pas le droit de modifier les produits (sinon n'importe qui pourrait changer les prix). Sa commande arrive donc « en attente » ; quand vous la confirmez, une transaction vérifie et diminue le stock. (Faire autrement demanderait un serveur Firebase payant.)
2. **Le prix d'achat est dans une collection à part (`couts`).** Les documents `produits` sont publics : y mettre le prix d'achat montrerait vos marges à tout le monde.
3. **Les prix sont recopiés dans chaque ligne de commande**, et relus dans la base au moment de commander (pas depuis le panier) : le bilan des anciennes ventes ne change pas si vous modifiez un prix, et une cliente ne peut pas garder un ancien prix.
4. **Paiement manuel.** Mobile Money : la cliente envoie l'argent et saisit la référence ; vous vérifiez et cochez « payé ». Un vrai paiement en ligne est hors délai.
5. **Photos en base64 dans le document produit** (réduites à ~50 Ko), car Firebase Storage peut exiger un plan payant.
6. **Le panier reste dans le téléphone** (`localStorage`), sans base de données.

### 1.7 Le dossier de démarrage

Il contient déjà (et **fonctionne de bout en bout une fois Firebase configuré**, à vérifier chez vous) :
- la configuration (Vite, TypeScript, Capacitor, Firebase) et les **règles de sécurité** ;
- **connexion et création de compte**, rôle administrateur, favoris, profil (`src/stores/auth.ts`, `LoginPage.vue`, `ComptePage.vue`) ;
- **côté cliente** : accueil, boutique (recherche, filtre, tri), fiche produit, panier, **commande complète** (livraison, Mobile Money), mes commandes, favoris ;
- **côté admin** : menu, **gestion des commandes complète** (confirmer avec décrément du stock et calcul du bénéfice, statuts, paiement, annulation avec remise du stock) ;
- une page admin « produits » **de test** (liste + bouton « produit de test »).

**Il reste à construire :** le formulaire de gestion des produits (phase 4), les dépenses et le bilan (phase 8), et à peaufiner l'interface (phases 5 et 9).

> **Important :** ce dossier a été écrit à la main, sans pouvoir lancer `npm install` dans mon environnement. Il n'a donc **pas été compilé**. Si `npm run dev` affiche une erreur que vous n'arrivez pas à corriger en 20 minutes, utilisez le **plan B** (tâche 1.5).

---

## 2. Organisation du binôme

### 2.1 Répartition

| 🅰️ Personne A : Firebase et administration | 🅱️ Personne B : Android et côté cliente |
|---|---|
| Projet Firebase, `.env`, règles, comptes admin | Android Studio, SDK, premier test sur téléphone |
| **Admin produits** (formulaire, photos, prix d'achat, stock) | **Accueil, boutique, fiche produit** (finitions) |
| **Admin commandes** (tests, ajustements) | **Panier, commande, mes commandes, favoris** |
| **Dépenses et bilan** | Icône, nom, APK final |

Les deux : saisie des vrais produits, tests sur téléphones, README, préparation de la démo.

### 2.2 Règles Git (à respecter dès le début)

```bash
git pull                              # toujours avant de commencer
git checkout -b feature/admin-produits   # une branche par fonctionnalité
# ... travail ...
git add .
git commit -m "Admin produits : formulaire d'ajout"
git push -u origin feature/admin-produits  # puis Pull Request sur GitHub, relue par l'autre
```

- Petits commits fréquents, messages clairs.
- Ne jamais commiter `.env`.
- Ne pas modifier le même fichier en même temps. Fichiers partagés sensibles : `src/models/index.ts`, `src/router/index.ts`, `firestore.rules`. Prévenez-vous avant de les changer.

---

## 3. Planning

On a perdu la journée 1 : l'objectif est de rattraper l'environnement dès aujourd'hui.

| Jour | Date | Objectif | Phase |
|---|---|---|---|
| J2 | mar 1 déc | Projet qui tourne dans le navigateur, Firebase connecté, comptes admin créés | 1 |
| J3 | mer 2 déc | **Application sur le téléphone** (jalon critique) | 2 |
| J4 | jeu 3 déc | Rôles et sécurité testés ; début admin produits | 3-4 |
| J5-J6 | ven 4 → sam 5 | Admin produits complet (photos, prix d'achat, stock) ; saisie des vrais produits | 4 |
| J5-J7 | ven 4 → dim 6 | Côté cliente : finitions accueil, boutique, fiche, panier, favoris | 5 |
| J8-J9 | lun 7 → mar 8 | Commande cliente et mes commandes (tests de bout en bout) | 6 |
| J9-J10 | mar 8 → mer 9 | Admin commandes (tests, ajustements) | 7 |
| J11-J12 | jeu 10 → ven 11 | Dépenses et bilan | 8 |
| J13 | sam 12 déc | Tests, vraies données, APK final | 9 |
| J14 | dim 13 déc | Marge de sécurité, README, démo | 10 |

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

- **Quoi :** activer les comptes par e-mail et mot de passe.
- **Pourquoi :** les clientes (et vous) créent leur compte directement dans l'application.
- **Où :** console Firebase → **Build → Authentication**.
- **Comment :** **Commencer** → fournisseur **Adresse e-mail/Mot de passe** → Activer (laisser « lien par e-mail » désactivé) → Enregistrer.
- **Vérifier :** le fournisseur est « Activé ». L'onglet **Users** est vide pour l'instant.

## Tâche 1.9 : Créer la base Firestore 🅰️ (5 min)

- **Quoi :** créer la base de données.
- **Où :** console Firebase → **Build → Firestore Database → Créer une base de données**.
- **Comment :** édition **Standard** → emplacement le plus proche (**non modifiable ensuite**) → démarrer en **mode production** → Créer.
- **Vérifier :** l'onglet « Données » s'affiche (vide).
- **Pièges :** en mode production, tout est refusé tant qu'on n'a pas publié les règles (tâche suivante). C'est voulu.

## Tâche 1.10 : Publier les règles de sécurité 🅰️ (10 min)

- **Quoi :** publier le fichier `firestore.rules`.
- **Pourquoi :** c'est ce qui empêche une cliente de modifier un produit, de voir vos prix d'achat ou les commandes des autres. **Sans ces règles, la séparation cliente / admin n'existe pas.**
- **Où :** fichier `firestore.rules` à la racine (rien à modifier : les administrateurs sont déclarés dans la base, pas dans le fichier).
- **Comment**, au choix :
  - **Méthode console (la plus simple)** : Firestore → onglet **Règles** → coller tout le contenu du fichier → **Publier**.
  - **Méthode terminal :**
    ```bash
    firebase login
    firebase use --add        # choisir lunelle-app, alias : default
    firebase deploy --only firestore:rules
    ```
- **Vérifier :** l'onglet Règles affiche la date de publication.
- **Pièges :** à chaque modification de `firestore.rules`, il faut **republier** (le fichier seul ne change rien en ligne).

## Tâche 1.11 : Créer vos deux comptes 👥 (5 min)

- **Quoi :** chacun crée son compte depuis l'application, comme une cliente.
- **Comment :** `npm run dev` → ouvrir l'application → onglet **Compte** → **Se connecter / Créer un compte** → « Créer un compte » → nom, téléphone, e-mail, mot de passe (6 caractères minimum).
- **Vérifier :** dans la console Firebase → Authentication → Users, votre e-mail apparaît ; dans Firestore, la collection `utilisateurs` contient un document.
- **Pièges :** « Missing or insufficient permissions » → les règles ne sont pas publiées (tâche 1.10). Notez vos e-mails **en minuscules**.

## Tâche 1.12 : Déclarer les administrateurs 🅰️ (5 min)

- **Quoi :** créer, à la main, la collection `admins` avec vos deux e-mails.
- **Pourquoi :** c'est ce document qui donne le rôle administrateur. Il est impossible de le créer depuis l'application (les règles l'interdisent) : une cliente ne peut donc pas se promouvoir.
- **Où :** console Firebase → Firestore Database → onglet Données.
- **Comment :**
  1. **Démarrer une collection** → identifiant : `admins`.
  2. Premier document : **ID du document = votre e-mail, en minuscules** (ex : `moi@gmail.com`). Ajouter un champ quelconque, par exemple `actif` (booléen) = `true`.
  3. Répéter pour l'e-mail de votre binôme.
- **Vérifier :** dans l'application, déconnectez-vous et reconnectez-vous : dans l'onglet Compte, une ligne **Administration** apparaît.
- **Pièges :** une majuscule ou une faute dans l'ID du document, et le compte reste « cliente ».

## Tâche 1.13 : Premier test de bout en bout, y compris la sécurité 👥 (15 min)

- **Comment :**
  1. Connecté en administrateur : Compte → Administration → **Produits et stock** → **Ajouter un produit de test**.
  2. Onglet **Accueil** : le produit apparaît (sans recharger : temps réel). Dans la console Firestore, vérifiez que `produits` et `couts` contiennent chacun un document de même identifiant.
  3. **Test de sécurité :** créez un **troisième compte** (un faux compte cliente, avec une autre adresse e-mail). Connecté avec lui :
     - l'entrée **Administration n'apparaît pas** dans l'onglet Compte ;
     - taper l'adresse `/admin` dans le navigateur le renvoie à l'accueil.
  4. Vous pouvez supprimer le produit de test dans la console (supprimez aussi son document `couts`).
- **Vérifier :** les trois points ci-dessus. Si la cliente voit « Administration », c'est que son e-mail est dans `admins`.

**✅ Fin de la phase 1 : le projet tourne dans le navigateur avec Firebase, avec une partie cliente et une partie administration séparées.** Commitez et poussez.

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
- **Vérifier :** l'accueil Lunelle s'ouvre sur le téléphone. Se connecter avec votre compte (onglet Compte). Si vous avez ajouté un produit de test (tâche 1.13), il apparaît aussi sur le téléphone, en temps réel.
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

# PHASE 3 : Rôles et sécurité (J4) 👥

## Tâche 3.1 : Comprendre comment tout est protégé (30 min)

- **Quoi :** relire `src/stores/auth.ts`, `src/router/index.ts` et `firestore.rules`.
- **Pourquoi :** c'est la partie que le professeur voudra voir expliquée.
- **Comment, ce que fait le code :**
  1. Au démarrage (`main.ts`), on attend la réponse de Firebase (`auth.init()`) : il dit qui est connecté **et** si son e-mail a un document dans `admins` (`isAdmin`).
  2. La **garde du routeur** laisse tout le monde parcourir la boutique, mais demande un compte pour `/commande`, `/mes-commandes`, `/favoris`, et le rôle admin pour `/admin/...`.
  3. Les **règles Firestore** font le vrai travail côté serveur : `produits` en lecture libre mais écriture admin ; `couts` et `depenses` réservés aux admins ; `commandes` lisibles par leur propriétaire ou un admin.
- **Vérifier (questions auxquelles vous devez savoir répondre) :**
  - Que se passe-t-il si une cliente tape `/admin` ? (la garde la renvoie à l'accueil)
  - Et si elle contourne l'application et écrit directement dans la base ? (les règles refusent)
  - Pourquoi le prix d'achat n'est-il pas dans `produits` ? (ce document est public)

## Tâche 3.2 : Se répartir les branches (10 min)

```bash
git checkout -b feature/admin-produits   # 🅰️
git checkout -b feature/client           # 🅱️
```

---

# PHASE 4 : Administration des produits et du stock (J4-J6) 🅰️

**Objectif :** pouvoir ajouter, modifier, masquer et supprimer des produits avec photos, prix d'achat et stock, depuis le téléphone. **Sans cette phase, la boutique est vide.**

## Tâche 4.1 : Comprendre les services déjà fournis

- **Où :** `src/services/produits.ts`.
- **Ce qui existe :** `ajouterProduit(produit, prixAchat)` (crée le produit **et** son document `couts`), `modifierProduit(id, changes, prixAchat?)`, `supprimerProduit(id)` (supprime aussi le coût), `lirePrixAchat(id)`.
- **Pourquoi :** les pages ne parlent jamais directement à Firestore ; elles appellent ces fonctions.

## Tâche 4.2 : Liste des produits côté admin

- **Où :** `src/views/admin/AdminProduitsPage.vue` (aujourd'hui une page de test).
- **Comment :** garder la liste (`produits.tous`, qui contient aussi les produits masqués), ajouter une miniature, un badge de stock (rouge si ≤ 2, gris « Rupture » si 0), un bouton flottant « + » :
  ```html
  <ion-fab slot="fixed" vertical="bottom" horizontal="end">
    <ion-fab-button @click="ouvrirFormulaire()"><ion-icon :icon="add" /></ion-fab-button>
  </ion-fab>
  ```
  Importer `IonFab`, `IonFabButton` et `add` (de `ionicons/icons`). **Retirer** ensuite le bouton « produit de test ».
- **Vérifier :** les produits ajoutés dans la console apparaissent.

## Tâche 4.3 : Formulaire d'ajout et de modification

- **Où :** nouveau fichier `src/components/ProduitForm.vue`, ouvert dans un `IonModal`.
- **Champs :** nom, catégorie (`CATEGORIES` du modèle), **prix d'achat**, prix de vente, prix barré (facultatif), stock, description, photos, case « visible dans la boutique » (`actif`).
- **Comment :**
  1. Pour les nombres : `<ion-input type="number" v-model.number="f.prixVente" />`. Sans `.number`, on stocke `"10000"` (du texte) et les calculs du bilan sont faux.
  2. En modification, charger le prix d'achat : `f.prixAchat = await lirePrixAchat(produit.id)`.
  3. **Validation avant enregistrement** : nom non vide, prix ≥ 0, stock entier ≥ 0, prix de vente ≥ prix d'achat (sinon avertir sans bloquer).
  4. Enregistrement. **Firestore refuse les valeurs `undefined`** : ne jamais envoyer un champ vide, l'ajouter seulement s'il existe :
     ```ts
     const donnees: Omit<Produit, 'id' | 'creeLe'> = {
       nom: f.nom.trim(),
       categorie: f.categorie,
       description: f.description.trim(),
       prixVente: f.prixVente,
       stock: f.stock,
       photos: f.photos,
       actif: f.actif,
       ...(f.prixBarre ? { prixBarre: f.prixBarre } : {}),
     };
     if (f.id) await modifierProduit(f.id, donnees, f.prixAchat);
     else await ajouterProduit(donnees, f.prixAchat);
     ```
     Pour **retirer** un prix barré en modification, utiliser `deleteField()` de `firebase/firestore`.
  5. Afficher en rouge l'erreur si l'enregistrement échoue.
- **Vérifier :** créer, modifier, recharger : les changements sont conservés. Dans la console, le prix d'achat est dans `couts`, **pas** dans `produits`.

## Tâche 4.4 : Photos du bijou (sans Firebase Storage)

- **Quoi :** choisir jusqu'à 3 photos, les **réduire**, les stocker dans le champ `photos` du produit.
- **Pourquoi :** une photo de téléphone pèse plusieurs Mo, alors qu'un document Firestore est limité à 1 Mo. Réduite à 600 px (~50 Ko), elle y tient, sans service payant.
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
  <input type="file" accept="image/*" multiple @change="choisirPhotos" />
  ```
  ```ts
  async function choisirPhotos(e: Event) {
    const fichiers = Array.from((e.target as HTMLInputElement).files ?? []);
    for (const file of fichiers) {
      if (f.photos.length >= 3) break;
      f.photos.push(await compresserImage(file));
    }
  }
  ```
  Ajouter un bouton pour retirer une photo (`f.photos.splice(i, 1)`).
- **Vérifier :** sur téléphone, le sélecteur propose appareil photo ou galerie ; le document dans la console pèse bien moins de 1 Mo.
- **Pièges :** ne chargez jamais de grandes photos dans la liste sans les réduire : l'application deviendrait lente. 600 px et qualité 0,7 suffisent.

## Tâche 4.5 : Ajuster le stock et masquer un produit

- **Comment :** boutons **+** et **−** dans la liste :
  ```ts
  import { doc, increment, updateDoc } from 'firebase/firestore';
  updateDoc(doc(db, 'produits', id), { stock: increment(-1) });
  ```
  `increment` évite les erreurs si deux personnes modifient en même temps. Bloquer en dessous de 0. Un interrupteur « visible » modifie `actif`.
- **Pourquoi `actif` :** pour retirer un produit de la boutique sans le supprimer (il reste dans l'historique des commandes).

## Tâche 4.6 : Suppression avec confirmation

- **Comment :** `alertController` d'Ionic (« Supprimer ce produit ? ») puis `supprimerProduit(id)`. Préférer **masquer** (`actif = false`) : supprimer est définitif.

## Tâche 4.7 : Saisie des vrais produits 👥

- **Quoi :** entrer vos modèles (bagues, boucles d'oreilles, bracelets, colliers) avec prix d'achat, prix de vente, stock, photos et description.
- **Pourquoi :** une démo avec de vraies données est bien plus convaincante, et le bilan n'a de sens qu'avec les vrais prix d'achat.
- **Comment :** à deux, chacun saisit une catégorie, à partir de vos notes. Un seul format pour les noms (« Bague étoile de mer »).

## Tâche 4.8 : Commit et Pull Request 🅰️
```bash
git add . && git commit -m "Admin produits : liste, formulaire, photos, stock" && git push -u origin feature/admin-produits
```
Pull Request sur GitHub, relue et fusionnée par 🅱️. Puis `git checkout main && git pull` pour tout le monde.

---

# PHASE 5 : Côté cliente, boutique et panier (J4-J7) 🅱️

La plupart des écrans existent déjà dans le dossier de démarrage. Votre travail : **les tester, les comprendre, les améliorer**.

## Tâche 5.1 : Comprendre le flux de données

- **Où :** `src/stores/produits.ts`, `src/stores/panier.ts`, `src/components/ProduitCard.vue`.
- **Comment, ce que fait le code :**
  - `produits.ts` écoute la collection `produits` **une seule fois** pour toute l'application (temps réel). Toutes les pages lisent ce store (`visibles` exclut les produits masqués).
  - `panier.ts` garde le panier dans le téléphone (`localStorage`) : il survit à la fermeture de l'app. Il limite la quantité au stock.
  - `ProduitCard.vue` est la carte réutilisée partout (accueil, boutique, favoris) : photo, nom, prix, cœur, « Épuisé ».
- **Vérifier :** ajouter un produit côté admin : il apparaît tout de suite dans l'accueil.

## Tâche 5.2 : Accueil

- **Où :** `src/views/AccueilPage.vue`.
- **À faire :**
  1. Remplacer la bannière par une vraie (image ou promotion) : une `div` avec `background-image` ou un composant `ion-img`.
  2. Trier les nouveautés par date de création : `[...visibles].sort((a, b) => millis(b.creeLe) - millis(a.creeLe))` (fonction `millis` de `src/utils/format.ts`).
  3. Facultatif : une section « Promotions » avec les produits ayant un `prixBarre`.
- **Vérifier :** les catégories mènent à la boutique avec le bon filtre.

## Tâche 5.3 : Boutique (recherche, filtre, tri)

- **Où :** `src/views/BoutiquePage.vue` (déjà fonctionnel).
- **À vérifier :** recherche sur le nom et la description, filtre par catégorie, tri par prix, message « Aucun produit trouvé ».
- **Pourquoi le filtrage se fait dans l'application :** votre catalogue est petit ; pas besoin d'index Firestore.

## Tâche 5.4 : Fiche produit

- **Où :** `src/views/ProduitPage.vue`.
- **À vérifier :** photos et miniatures, message « Plus que 2 ! » (stock ≤ 3), « Épuisé », quantité limitée au stock, ajout au panier avec message de confirmation.
- **Bouton WhatsApp :** modifier `src/config/lunelle.ts` avec le **vrai numéro de Lunelle** (format international sans `+`, ex : `261340000000`). Si le lien ne s'ouvre pas dans l'application Android, installer `@capacitor/browser` (`Browser.open({ url })`).

## Tâche 5.5 : Panier

- **Où :** `src/views/PanierPage.vue`.
- **À vérifier :** + / −, supprimer une ligne, total, panier conservé après fermeture de l'app, pastille rouge sur l'onglet.
- **Pièges :** le panier garde les photos (base64) : tant qu'il y a quelques articles, c'est sans souci.

## Tâche 5.6 : Favoris

- **Où :** le cœur de `ProduitCard.vue`, `src/stores/auth.ts` (`basculerFavori`) et `FavorisPage.vue`.
- **À vérifier :** sans compte, le cœur renvoie vers la connexion puis revient ; avec un compte, le favori reste après reconnexion.

## Tâche 5.7 : Commit et Pull Request 🅱️
Branche `feature/client`, comme en 4.8.

---

# PHASE 6 : Passer une commande (J8-J9) 🅱️

## Tâche 6.1 : Comprendre le parcours d'une commande

- **Où :** `src/views/CommandePage.vue` et `passerCommande` dans `src/services/commandes.ts`.
- **Ce qui se passe :**
  1. La cliente (connectée) remplit nom, téléphone, adresse, **zone de livraison** (4 000 Ar en ville, 5 000 Ar en périphérie) et **mode de paiement**.
  2. Mobile Money : l'application affiche les numéros (à renseigner dans `src/config/lunelle.ts`) et demande la **référence de la transaction**.
  3. `passerCommande` **relit chaque produit dans la base** : refuse si le produit est masqué ou si le stock est insuffisant, et utilise le **prix actuel** de la base (pas celui du panier).
  4. La commande est enregistrée **« en attente »**. Le stock **ne bouge pas encore** (voir 1.6).
- **Pourquoi ce choix :** une cliente n'a pas le droit de modifier le stock ; c'est vous, en confirmant, qui le diminuez.

## Tâche 6.2 : Tester le parcours complet

- **Scénario :** avec un compte cliente : ajouter 2 articles au panier → Commander → Mobile Money avec une fausse référence → Confirmer. Le panier se vide et « Mes commandes » affiche la commande « En attente ».
- **Vérifier :** dans la console Firestore, le document `commandes` contient `userId`, `lignes`, `total`, `totalAPayer`, `statut: en_attente`, `paye: false`.
- **Pièges :**
  - « Missing or insufficient permissions » à la création : le `userId` doit être celui du compte connecté, `statut` doit valoir `en_attente` et `paye` doit valoir `false` (c'est ce que les règles exigent).
  - Sans internet, l'envoi reste « en cours » : prévenir la cliente (message ou délai d'attente).

## Tâche 6.3 : Mes commandes

- **Où :** `src/views/MesCommandesPage.vue`.
- **À vérifier :** chaque cliente ne voit **que** ses commandes (testez avec deux comptes), avec statut coloré, détail des articles, livraison, paiement.
- **Pourquoi pas de bouton « annuler » :** seules les règles admin autorisent la modification d'une commande. La cliente vous contacte sur WhatsApp.

## Tâche 6.4 : Améliorations possibles
- Un récapitulatif après envoi (numéro de commande, message de remerciement).
- Un lien WhatsApp pré-rempli pour envoyer la preuve de paiement.

---

# PHASE 7 : Administration des commandes (J9-J10) 🅰️

## Tâche 7.1 : Comprendre le cycle de vie d'une commande

| Statut | Signification | Qui le déclenche |
|---|---|---|
| `en_attente` | La cliente vient de commander | Automatique |
| `confirmee` | Vous acceptez : **le stock diminue**, le **bénéfice est calculé** | Bouton « Confirmer » |
| `en_livraison` | Le livreur a le colis | Bouton « En livraison » |
| `livree` | La cliente a reçu son bijou | Bouton « Livrée » |
| `annulee` | Annulée ; si le stock était réservé, il est **remis** | Bouton « Annuler » |

Le paiement est suivi à part (`paye`, case « Marquer payé »).

## Tâche 7.2 : Comprendre la confirmation (transaction)

- **Où :** `confirmerCommande` dans `src/services/commandes.ts`.
- **Pourquoi une transaction :** confirmer une commande **et** diminuer le stock doivent réussir **ensemble** ou échouer **ensemble**. Sinon on pourrait vendre un produit qu'on n'a plus.
- **Ce que fait la fonction :**
  1. relit la commande (refuse si elle n'est plus « en attente ») ;
  2. relit chaque produit et chaque prix d'achat (`couts`) ;
  3. refuse si le stock est insuffisant ;
  4. diminue le stock, calcule le bénéfice (somme de `(prixUnitaire − prixAchat) × quantité`), passe le statut à `confirmee`.
- **Pièges :** dans une transaction, **toutes les lectures viennent avant les écritures**. Une transaction **demande internet**.

## Tâche 7.3 : Tester

- **Scénario complet :**
  1. Produit « Bague test » : stock 3, prix d'achat 3 000, prix de vente 10 000.
  2. Une cliente commande 2 pièces (état « en attente », stock toujours 3).
  3. Admin → Commandes → **Confirmer** : le stock passe à **1**, le bénéfice affiché est **14 000 Ar** ((10 000 − 3 000) × 2).
  4. Une autre cliente commande 2 pièces : sa commande est créée, mais **Confirmer** affiche « Stock insuffisant ».
  5. **Annuler** la première commande : le stock remonte à **3**.
  6. « En livraison » → « Livrée » → « Marquer payé ».
- **Vérifier :** chaque étape correspond au tableau ci-dessus.

## Tâche 7.4 : Améliorations possibles
- Un bouton « Appeler » / « WhatsApp » vers le client depuis la carte de commande.
- Une pastille sur l'entrée « Commandes » du menu admin avec le nombre de commandes en attente.

---

# PHASE 8 : Dépenses et bilan (J11-J12) 🅰️

## Tâche 8.1 : Dépenses

- **Où :** nouveau fichier `src/services/depenses.ts`, et `src/views/admin/AdminBilanPage.vue`.
- **Pourquoi :** sachets et boost de la page sont vos dépenses réelles ; sans elles, le « bénéfice » serait trop optimiste.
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
  Formulaire : type (sachets / boost / autre), montant (`type="number"` avec `v-model.number`), note facultative. Liste avec total.

## Tâche 8.2 : Calcul du bilan mensuel

- **Définitions (à expliquer au professeur) :**
  - **Chiffre d'affaires** = somme des `total` des commandes **livrées** du mois (hors frais de livraison, que le livreur garde).
  - **Bénéfice brut** = somme des `benefice` de ces commandes (calculé à la confirmation).
  - **Dépenses** = somme des `montant` du mois.
  - **Bénéfice net** = bénéfice brut − dépenses.
- **Où :** `src/services/bilan.ts`.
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

    const commandes = cs.docs.map(d => d.data() as Commande).filter(c => c.statut === 'livree');
    const depenses = ds.docs.map(d => d.data() as Depense);

    const chiffreAffaires = commandes.reduce((t, c) => t + c.total, 0);
    const beneficeBrut = commandes.reduce((t, c) => t + (c.benefice ?? 0), 0);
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
- **Pourquoi `where` sur un seul champ :** une plage sur **un seul champ** n'a pas besoin d'index à créer. Le statut est filtré dans le code.
- **Vérifier à la main :** 2 commandes livrées (20 000 Ar vendus, 6 000 Ar d'achat) et 3 000 Ar de sachets → CA 20 000, brut 14 000, net 11 000. Comparer avec l'écran.

## Tâche 8.3 : Écran du bilan

- **Comment :** un sélecteur de mois (`IonSelect` ou `IonDatetime` en mode mois/année), 4 cartes (Chiffre d'affaires, Bénéfice brut, Dépenses, **Bénéfice net**) et la liste « Top produits ». Montants : `formatAr(n)` de `src/utils/format.ts`.
- **Graphique (facultatif) :** barres simples en CSS (une `div` dont la largeur est le pourcentage de la valeur maximale). Pas besoin de bibliothèque.
- **Pièges :** mois à **zéro** (0 = janvier).

---

# PHASE 9 : Finitions et tests (J13)

## Tâche 9.1 : Liste de contrôle fonctionnelle 👥 (2 h)

Cocher ensemble, **sur de vrais téléphones**, avec un compte cliente puis un compte administrateur :

**Cliente**
- [ ] Création de compte, connexion, déconnexion, session conservée
- [ ] Accueil, catégories, recherche, filtre, tri
- [ ] Fiche produit : photos, stock faible, épuisé, ajout au panier
- [ ] Panier : quantités, suppression, total, conservé après fermeture
- [ ] Favoris
- [ ] Commande (à la livraison et Mobile Money), frais de livraison corrects, panier vidé
- [ ] « Mes commandes » : seulement les siennes, statut à jour

**Administration**
- [ ] Ajout / modification / masquage d'un produit avec photos et prix d'achat
- [ ] Confirmer une commande : stock diminué, bénéfice calculé
- [ ] Refus de confirmation si stock insuffisant
- [ ] Annulation : stock remis
- [ ] Dépenses, bilan vérifié à la main

**Sécurité**
- [ ] Un compte cliente ne voit **pas** « Administration » et `/admin` le renvoie à l'accueil
- [ ] Un compte cliente ne voit pas les commandes d'une autre cliente
- [ ] Les prix d'achat sont absents des documents `produits`

**Divers**
- [ ] Mode avion : l'app s'ouvre et affiche les produits déjà chargés
- [ ] Aucun texte en anglais ni « TODO » visible

## Tâche 9.2 : Nom et icône de l'application 👥 (20 min)

- **Nom :** dans `capacitor.config.ts`, `appName: 'Lunelle'`, puis `npx cap sync android`.
- **Icône :** dans Android Studio → clic droit sur `app/res` → **New → Image Asset** → choisir votre logo. Sinon, `@capacitor/assets` génère les icônes à partir d'un fichier `assets/icon-only.png` (1024×1024).

## Tâche 9.3 : Corriger les bugs relevés
Par ordre d'importance : un bug qui bloque une commande passe avant un décalage de couleur.

## Tâche 9.4 : Générer l'APK final 🅱️

```bash
npm run build
npx cap sync android
```
Puis Android Studio : **Build → Build App Bundle(s) / APK(s) → Build APK(s)**. Renommer le fichier `Lunelle.apk`. Tester **l'installation de cet APK** sur un téléphone qui n'a jamais eu l'application.

---

# PHASE 10 : Livraison au professeur (J14)

## Tâche 10.1 : Préparer la remise

- **L'APK** (`Lunelle.apk`), via Drive ou WhatsApp, avec une note : « Autoriser l'installation depuis des sources inconnues ».
- **Le professeur pourra tester côté cliente** en créant un compte lui-même.
- **Pour lui montrer l'administration**, créez un **compte de démonstration** (e-mail + mot de passe à lui donner) et ajoutez son e-mail dans la collection `admins` (tâche 1.12). Retirez ce document après la démonstration.
- **Le dépôt Git** à jour, avec le README.
- **Demander au professeur** s'il veut l'APK « debug » (suffisant en général) ou un APK signé « release ».

## Tâche 10.2 : Scénario de démonstration (7 min)

1. Créer un compte cliente, parcourir la boutique (recherche, catégorie), ouvrir une fiche, mettre en favori.
2. Ajouter au panier, commander (zone, Mobile Money), voir « En attente » dans « Mes commandes ».
3. Changer de compte : **administrateur**. Montrer que le menu « Administration » **n'existe pas** pour la cliente.
4. Commandes : confirmer (le stock baisse), « En livraison », « Livrée », « Payé ».
5. Retour côté cliente : le statut a changé en temps réel.
6. Bilan : bénéfice net et explication du calcul.
7. Dire ce que vous feriez ensuite (notifications, paiement en ligne, tailles, avis).

## Tâche 10.3 : Ce qu'il faut savoir expliquer
- Pourquoi deux rôles, et comment les règles Firestore protègent la partie admin (pas seulement l'écran).
- Pourquoi le stock diminue à la confirmation.
- Pourquoi les prix d'achat sont dans une collection à part.
- Pourquoi on recopie les prix dans chaque ligne de commande.
- Pourquoi Firebase plutôt qu'un serveur à écrire.
- Pourquoi Capacitor : un seul code web, une application Android.

---

# BONUS

- **Partage d'un produit :** `npm install @capacitor/share`, puis :
  ```ts
  import { Share } from '@capacitor/share';
  await Share.share({ title: p.nom, text: p.nom + ' - ' + formatAr(p.prixVente) });
  ```
  puis `npm run build && npx cap sync android`.
- **Promotions :** renseigner `prixBarre` dans le formulaire admin ; l'application affiche déjà l'ancien prix barré.
- **Notifications :** hors délai (nécessite des fonctions serveur Firebase payantes).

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
| La cliente voit « Administration » | Son e-mail est dans `admins` | Supprimer son document dans `admins` (console), se reconnecter |
| Vous n'êtes pas reconnu administrateur | ID du document `admins` différent de l'e-mail du compte | L'ID doit être l'e-mail **en minuscules**, exactement |
| « Missing or insufficient permissions » à la commande | Règles non publiées, ou champs de la commande non conformes | Republier `firestore.rules` ; vérifier `userId`, `statut: en_attente`, `paye: false` |
| « Unsupported field value: undefined » | Un champ vide envoyé à Firestore | Ne pas envoyer le champ (voir tâche 4.3) |
| La confirmation d'une commande échoue | Stock insuffisant, commande déjà traitée, ou pas d'internet | Lire le message affiché en rouge sur la carte de la commande |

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
