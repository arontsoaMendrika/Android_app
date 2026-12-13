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
