import type { Timestamp } from 'firebase/firestore';

export function formatAr(n: number): string {
  return `${Math.round(n).toLocaleString('fr-FR')} Ar`;
}

/** Une date Firestore peut être vide juste après l'écriture (serverTimestamp en attente). */
export function formatDate(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '';
  return ts.toDate().toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function millis(ts?: Timestamp | null): number {
  return ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now();
}

/**
 * Référence courte montrée à la cliente (les identifiants Firestore sont trop
 * longs à lire au téléphone). Les 6 derniers caractères suffisent pour
 * retrouver une commande dans la console.
 */
export function refCommande(id?: string): string {
  return id ? id.slice(-6).toUpperCase() : '';
}
