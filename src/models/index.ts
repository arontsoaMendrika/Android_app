import type { Timestamp } from 'firebase/firestore';

export type Categorie = 'bague' | 'collier' | 'boucles' | 'bracelet' | 'autre';
export type ZoneLivraison = 'ville' | 'peripherie';
export type ModePaiement = 'livraison' | 'mobile_money';
export type StatutCommande = 'en_attente' | 'confirmee' | 'en_livraison' | 'livree' | 'annulee';
export type TypeDepense = 'sachets' | 'boost' | 'autre';

export const CATEGORIES: { id: Categorie; label: string }[] = [
  { id: 'bague', label: 'Bagues' },
  { id: 'collier', label: 'Colliers' },
  { id: 'boucles', label: "Boucles d'oreilles" },
  { id: 'bracelet', label: 'Bracelets' },
  { id: 'autre', label: 'Autres' },
];

/** Frais de livraison en Ariary. Le livreur les garde : ils ne comptent pas dans le bénéfice. */
export const FRAIS_LIVRAISON: Record<ZoneLivraison, number> = {
  ville: 4000,
  peripherie: 5000,
};

export const LIBELLE_ZONE: Record<ZoneLivraison, string> = {
  ville: 'En ville',
  peripherie: 'En périphérie',
};

export const LIBELLE_STATUT: Record<StatutCommande, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  en_livraison: 'En livraison',
  livree: 'Livrée',
  annulee: 'Annulée',
};

export const COULEUR_STATUT: Record<StatutCommande, string> = {
  en_attente: 'warning',
  confirmee: 'primary',
  en_livraison: 'tertiary',
  livree: 'success',
  annulee: 'medium',
};

/** Document public : visible par toutes les clientes. Ne contient PAS le prix d'achat. */
export interface Produit {
  id?: string;
  nom: string;
  categorie: Categorie;
  description: string;
  prixVente: number;
  /** Ancien prix barré (promotion), facultatif */
  prixBarre?: number;
  stock: number;
  /** Petites images JPEG en base64 (data URL), compressées avant enregistrement. */
  photos: string[];
  /** false = produit masqué dans la boutique */
  actif: boolean;
  creeLe?: Timestamp;
}

/** Collection privée "couts" (document du même id que le produit) : réservée aux administrateurs. */
export interface Cout {
  prixAchat: number;
}

export interface LignePanier {
  produitId: string;
  nom: string;
  prixUnitaire: number;
  photo?: string;
  quantite: number;
}

export interface LigneCommande {
  produitId: string;
  nom: string;
  quantite: number;
  prixUnitaire: number;
  /** Renseigné par l'administrateur à la confirmation (jamais visible côté cliente) */
  prixAchat?: number;
}

export interface Commande {
  id?: string;
  userId: string;
  client: { nom: string; telephone: string; adresse: string };
  lignes: LigneCommande[];
  zoneLivraison: ZoneLivraison;
  fraisLivraison: number;
  modePaiement: ModePaiement;
  /** Référence de la transaction Mobile Money saisie par la cliente */
  refPaiement?: string;
  paye: boolean;
  statut: StatutCommande;
  /** Somme des articles, hors livraison */
  total: number;
  /** total + fraisLivraison : ce que la cliente doit payer */
  totalAPayer: number;
  /** Calculé à la confirmation : somme de (prixUnitaire - prixAchat) x quantité */
  benefice?: number;
  date?: Timestamp;
}

export interface ProfilUtilisateur {
  nom: string;
  telephone: string;
  adresse: string;
  favoris: string[];
}

export interface Depense {
  id?: string;
  type: TypeDepense;
  montant: number;
  date?: Timestamp;
  note?: string;
}
