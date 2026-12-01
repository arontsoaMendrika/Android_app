import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Produit } from '@/models';

const col = () => collection(db, 'produits');

/** Écoute la liste des produits en temps réel. Retourne la fonction pour arrêter l'écoute. */
export function ecouterProduits(
  onChange: (produits: Produit[]) => void,
  onError?: (e: Error) => void,
) {
  const q = query(col(), orderBy('nom'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Produit)),
    (e) => onError?.(e),
  );
}

export function ajouterProduit(p: Omit<Produit, 'id' | 'creeLe'>) {
  return addDoc(col(), { ...p, creeLe: serverTimestamp() });
}

export function modifierProduit(id: string, changes: Partial<Omit<Produit, 'id'>>) {
  return updateDoc(doc(db, 'produits', id), changes);
}

export function supprimerProduit(id: string) {
  return deleteDoc(doc(db, 'produits', id));
}
