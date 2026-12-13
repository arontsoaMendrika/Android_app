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
