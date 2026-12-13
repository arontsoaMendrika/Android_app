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
