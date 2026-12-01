import type { Timestamp } from 'firebase/firestore';

export type Categorie = 'bague' | 'collier' | 'boucles' | 'bracelet' | 'autre';
export type ZoneLivraison = 'ville' | 'peripherie';
export type StatutCommande = 'a_livrer' | 'livre' | 'paye' | 'annule';
export type TypeDepense = 'sachets' | 'boost' | 'autre';

/** Frais de livraison en Ariary. Le livreur les garde : ils ne comptent pas dans le bénéfice. */
export const FRAIS_LIVRAISON: Record<ZoneLivraison, number> = {
  ville: 4000,
  peripherie: 5000,
};

export interface Produit {
  id?: string;
  nom: string;
  categorie: Categorie;
  description: string;
  prixAchat: number;
  prixVente: number;
  stock: number;
  /** Petite image JPEG en base64 (data URL), compressée avant enregistrement. */
  photo?: string;
  creeLe?: Timestamp;
}

export interface LigneCommande {
  produitId: string;
  nom: string;
  quantite: number;
  /** Copie du prix de vente au moment de la commande */
  prixUnitaire: number;
  /** Copie du prix d'achat au moment de la commande (pour calculer le bénéfice) */
  prixAchat: number;
}

export interface Commande {
  id?: string;
  client: { nom: string; telephone: string; adresse: string };
  lignes: LigneCommande[];
  zoneLivraison: ZoneLivraison;
  fraisLivraison: number;
  statut: StatutCommande;
  /** Somme des articles, hors livraison */
  total: number;
  /** Somme de (prixUnitaire - prixAchat) x quantité */
  benefice: number;
  date?: Timestamp;
}

export interface Depense {
  id?: string;
  type: TypeDepense;
  montant: number;
  date?: Timestamp;
  note?: string;
}
