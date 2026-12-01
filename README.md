# Lunelle : application de gestion (Ionic + Vue 3 + TypeScript + Firebase)

Application Android pour gérer la boutique de bijoux Lunelle : catalogue, stock, commandes, dépenses et bilan.

**Guide complet, étape par étape : [docs/GUIDE_PAS_A_PAS.md](docs/GUIDE_PAS_A_PAS.md)**

## Démarrage rapide

```bash
npm install
cp .env.example .env      # puis remplir avec la config Firebase (Windows : copy .env.example .env)
npm run dev               # ouvre http://localhost:5173
```

## Générer et lancer l'app Android

```bash
npm run build
npx cap add android       # une seule fois
npm run android           # build + sync + lancement sur le téléphone branché en USB
npm run studio            # ouvre le projet dans Android Studio
```

L'APK de test se trouve ensuite dans `android/app/build/outputs/apk/debug/app-debug.apk`.

## Structure

```
src/
├── firebase/    config.ts : connexion à Firebase (lit le fichier .env)
├── models/      interfaces TypeScript (Produit, Commande, Depense...)
├── services/    accès à Firestore (une fonction = une opération)
├── stores/      état global Pinia (auth)
├── router/      pages et garde de connexion
├── views/       les écrans (Login, Tabs, Catalogue, Commandes, Dépenses, Bilan)
└── theme/       couleurs
firestore.rules  règles de sécurité (à déployer)
docs/            guide pas à pas
```

## Règles d'équipe
- Une branche par fonctionnalité (`feature/catalogue`, `feature/commandes`...), fusion dans `main` après relecture de l'autre.
- Ne jamais commiter `.env`.
- `git pull` avant de commencer à travailler, `git push` dès qu'une étape fonctionne.
