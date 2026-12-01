import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import {
  FRAIS_LIVRAISON,
  type Commande,
  type LigneCommande,
  type LignePanier,
  type ModePaiement,
  type StatutCommande,
  type ZoneLivraison,
} from '@/models';
import { millis } from '@/utils/format';

/* ====================== CÔTÉ CLIENTE ====================== */

interface DonneesCommande {
  userId: string;
  client: Commande['client'];
  lignes: LignePanier[];
  zone: ZoneLivraison;
  mode: ModePaiement;
  refPaiement?: string;
}

/**
 * Enregistre une commande "en_attente". Le stock n'est PAS diminué ici :
 * il le sera quand l'administrateur confirmera la commande (voir confirmerCommande).
 * On vérifie quand même le stock et on reprend les prix actuels depuis la base,
 * pas ceux du panier (qui peuvent être périmés).
 */
export async function passerCommande(d: DonneesCommande): Promise<string> {
  const lignes: LigneCommande[] = [];
  for (const l of d.lignes) {
    const snap = await getDoc(doc(db, 'produits', l.produitId));
    const p = snap.data();
    if (!snap.exists() || p?.actif === false) throw new Error(`« ${l.nom} » n'est plus disponible.`);
    if ((p?.stock ?? 0) < l.quantite) {
      throw new Error(`Stock insuffisant pour « ${l.nom} » (il en reste ${p?.stock ?? 0}).`);
    }
    lignes.push({ produitId: l.produitId, nom: p?.nom ?? l.nom, quantite: l.quantite, prixUnitaire: p?.prixVente });
  }

  const total = lignes.reduce((t, l) => t + l.prixUnitaire * l.quantite, 0);
  const fraisLivraison = FRAIS_LIVRAISON[d.zone];

  const data: Record<string, unknown> = {
    userId: d.userId,
    client: d.client,
    lignes,
    zoneLivraison: d.zone,
    fraisLivraison,
    modePaiement: d.mode,
    paye: false,
    statut: 'en_attente',
    total,
    totalAPayer: total + fraisLivraison,
    date: serverTimestamp(),
  };
  if (d.refPaiement?.trim()) data.refPaiement = d.refPaiement.trim();

  const ref = await addDoc(collection(db, 'commandes'), data);
  return ref.id;
}

/** Commandes de la cliente connectée (triées côté application : pas d'index Firestore nécessaire). */
export function ecouterMesCommandes(userId: string, onChange: (c: Commande[]) => void, onError?: (e: Error) => void) {
  const q = query(collection(db, 'commandes'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const liste = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Commande);
      liste.sort((a, b) => millis(b.date) - millis(a.date));
      onChange(liste);
    },
    (e) => onError?.(e),
  );
}

/* ================= CÔTÉ ADMINISTRATION ================= */

export function ecouterToutesCommandes(onChange: (c: Commande[]) => void, onError?: (e: Error) => void) {
  const q = query(collection(db, 'commandes'), orderBy('date', 'desc'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Commande)),
    (e) => onError?.(e),
  );
}

/**
 * Confirme une commande : vérifie et diminue le stock, calcule le bénéfice (prix d'achat lus dans "couts").
 * Tout se passe dans une transaction : soit tout réussit, soit rien ne change.
 * Rappel : dans une transaction, toutes les lectures viennent AVANT les écritures.
 */
export async function confirmerCommande(commande: Commande) {
  if (!commande.id) throw new Error('Commande sans identifiant');
  const cRef = doc(db, 'commandes', commande.id);

  await runTransaction(db, async (tx) => {
    const cSnap = await tx.get(cRef);
    if (cSnap.data()?.statut !== 'en_attente') throw new Error('Cette commande a déjà été traitée.');

    const lignes = (cSnap.data()?.lignes ?? []) as LigneCommande[];
    const pRefs = lignes.map((l) => doc(db, 'produits', l.produitId));
    const kRefs = lignes.map((l) => doc(db, 'couts', l.produitId));
    const pSnaps = await Promise.all(pRefs.map((r) => tx.get(r)));
    const kSnaps = await Promise.all(kRefs.map((r) => tx.get(r)));

    let benefice = 0;
    const lignesFinales = lignes.map((l, i) => {
      const stock = (pSnaps[i].data()?.stock ?? 0) as number;
      if (stock < l.quantite) throw new Error(`Stock insuffisant pour « ${l.nom} » (reste ${stock}).`);
      const prixAchat = (kSnaps[i].data()?.prixAchat ?? 0) as number;
      benefice += (l.prixUnitaire - prixAchat) * l.quantite;
      return { ...l, prixAchat };
    });

    lignes.forEach((l, i) => {
      tx.update(pRefs[i], { stock: (pSnaps[i].data()!.stock as number) - l.quantite });
    });
    tx.update(cRef, { statut: 'confirmee', lignes: lignesFinales, benefice });
  });
}

export function changerStatut(id: string, statut: StatutCommande) {
  return updateDoc(doc(db, 'commandes', id), { statut });
}

export function marquerPaye(id: string, paye: boolean) {
  return updateDoc(doc(db, 'commandes', id), { paye });
}

/** Annule une commande. Si le stock avait déjà été réservé (confirmée / en livraison), il est remis. */
export async function annulerCommande(commande: Commande) {
  if (!commande.id) throw new Error('Commande sans identifiant');
  const cRef = doc(db, 'commandes', commande.id);

  await runTransaction(db, async (tx) => {
    const cSnap = await tx.get(cRef);
    const statut = cSnap.data()?.statut as StatutCommande;
    if (statut === 'annulee' || statut === 'livree') throw new Error('Cette commande ne peut plus être annulée.');

    const lignes = (cSnap.data()?.lignes ?? []) as LigneCommande[];
    const rendreStock = statut === 'confirmee' || statut === 'en_livraison';
    const pRefs = lignes.map((l) => doc(db, 'produits', l.produitId));
    const pSnaps = rendreStock ? await Promise.all(pRefs.map((r) => tx.get(r))) : [];

    if (rendreStock) {
      lignes.forEach((l, i) => {
        tx.update(pRefs[i], { stock: ((pSnaps[i].data()?.stock ?? 0) as number) + l.quantite });
      });
    }
    tx.update(cRef, { statut: 'annulee' });
  });
}
