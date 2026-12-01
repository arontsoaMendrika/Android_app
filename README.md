# Lunelle : application de vente Android (Ionic + Vue 3 + TypeScript + Firebase)

Boutique mobile de bijoux inoxydables, dans l'esprit de SHEIN : les clientes parcourent le catalogue, commandent et suivent leurs commandes. Une partie **administration**, invisible pour les clientes, permet de gérer produits, stock, commandes et bilan.

**Guide complet, étape par étape : [docs/GUIDE_PAS_A_PAS.md](docs/GUIDE_PAS_A_PAS.md)**

## Démarrage rapide

```bash
npm install
cp .env.example .env      # puis remplir avec la config Firebase (Windows : copy .env.example .env)
npm run dev               # ouvre http://localhost:5173
```

Ensuite : publier `firestore.rules` dans la console Firebase, créer votre compte dans l'application, puis déclarer les administrateurs (collection `admins`, voir guide tâches 1.10 à 1.12).

## Générer et lancer l'app Android

```bash
npm run build
npx cap add android       # une seule fois
npm run android           # build + sync + lancement sur le téléphone branché en USB
npm run studio            # ouvre le projet dans Android Studio
```

L'APK de test se trouve ensuite dans `android/app/build/outputs/apk/debug/app-debug.apk`.

## Deux rôles

- **Cliente** : tout compte créé dans l'application (boutique, panier, commandes, favoris).
- **Administrateur** : compte dont l'e-mail (en minuscules) est l'identifiant d'un document de la collection `admins`, créé à la main dans la console Firebase. Seul lui voit « Administration » dans l'onglet Compte.

La sécurité repose sur les **règles Firestore** (`firestore.rules`), pas seulement sur le fait de cacher des écrans.

## Structure

```
src/
├── firebase/    config.ts : connexion à Firebase (lit le fichier .env)
├── models/      interfaces TypeScript (Produit, Commande, Depense...) et constantes
├── services/    accès à Firestore (produits, commandes)
├── stores/      état global Pinia (auth, produits, panier)
├── router/      pages et gardes de navigation (connexion, administrateur)
├── components/  ProduitCard
├── views/       écrans cliente : Accueil, Boutique, Produit, Panier, Commande, Compte, MesCommandes, Favoris, Login
├── views/admin/ écrans administration : menu, Commandes, Produits, Bilan
├── config/      numéros WhatsApp et Mobile Money (à renseigner)
└── utils/       formatage des montants et des dates
firestore.rules  règles de sécurité (à publier)
docs/            guide pas à pas
```

## État du projet

| Fonctionnalité | État |
|---|---|
| Connexion, création de compte, rôles | fourni |
| Accueil, boutique, fiche produit, panier, favoris | fourni (à tester et peaufiner) |
| Commande cliente, mes commandes | fourni |
| Admin : commandes (confirmation, statuts, stock, bénéfice) | fourni |
| Admin : produits | page de test, **à construire** (guide phase 4) |
| Admin : dépenses et bilan | **à construire** (guide phase 8) |

## À personnaliser
- `src/config/lunelle.ts` : numéro WhatsApp et numéros Mobile Money.
- `src/theme/variables.css` : couleurs.
- `capacitor.config.ts` : nom et identifiant de l'application.

## Règles d'équipe
- Une branche par fonctionnalité (`feature/admin-produits`, `feature/client`...), fusion dans `main` après relecture de l'autre.
- Ne jamais commiter `.env`.
- `git pull` avant de commencer à travailler, `git push` dès qu'une étape fonctionne.
