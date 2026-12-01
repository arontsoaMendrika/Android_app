import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { arrayRemove, arrayUnion, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/firebase/config';
import type { ProfilUtilisateur } from '@/models';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const isAdmin = ref(false);
  const profil = ref<ProfilUtilisateur | null>(null);

  /**
   * Charge le rôle et le profil de la personne connectée.
   * Administrateur = il existe un document admins/<son e-mail en minuscules> (créé à la main dans la console Firebase).
   */
  async function chargerProfil(u: User | null) {
    if (!u) {
      isAdmin.value = false;
      profil.value = null;
      return;
    }
    try {
      const a = await getDoc(doc(db, 'admins', (u.email ?? '').toLowerCase()));
      isAdmin.value = a.exists();
    } catch {
      isAdmin.value = false;
    }
    try {
      const p = await getDoc(doc(db, 'utilisateurs', u.uid));
      if (p.exists()) {
        const d = p.data();
        profil.value = {
          nom: d.nom ?? '',
          telephone: d.telephone ?? '',
          adresse: d.adresse ?? '',
          favoris: d.favoris ?? [],
        };
      }
    } catch {
      /* pas de profil : on continue */
    }
  }

  /** Résolu dès que Firebase a répondu une première fois (connecté ou non). */
  function init(): Promise<void> {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, async (u) => {
        user.value = u;
        await chargerProfil(u);
        resolve();
      });
    });
  }

  async function login(email: string, motDePasse: string) {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), motDePasse);
    await chargerProfil(cred.user);
  }

  async function register(nom: string, telephone: string, email: string, motDePasse: string) {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), motDePasse);
    const nouveau: ProfilUtilisateur = { nom: nom.trim(), telephone: telephone.trim(), adresse: '', favoris: [] };
    await setDoc(doc(db, 'utilisateurs', cred.user.uid), nouveau);
    profil.value = nouveau;
    await chargerProfil(cred.user);
  }

  async function logout() {
    await signOut(auth);
    user.value = null;
    isAdmin.value = false;
    profil.value = null;
  }

  async function sauverProfil(changes: Pick<ProfilUtilisateur, 'nom' | 'telephone' | 'adresse'>) {
    if (!user.value) return;
    await setDoc(doc(db, 'utilisateurs', user.value.uid), changes, { merge: true });
    profil.value = { favoris: profil.value?.favoris ?? [], ...changes };
  }

  function estFavori(produitId: string): boolean {
    return profil.value?.favoris?.includes(produitId) ?? false;
  }

  async function basculerFavori(produitId: string) {
    if (!user.value) return;
    const actuels = profil.value?.favoris ?? [];
    const existe = actuels.includes(produitId);
    await setDoc(
      doc(db, 'utilisateurs', user.value.uid),
      { favoris: existe ? arrayRemove(produitId) : arrayUnion(produitId) },
      { merge: true },
    );
    profil.value = {
      nom: profil.value?.nom ?? '',
      telephone: profil.value?.telephone ?? '',
      adresse: profil.value?.adresse ?? '',
      favoris: existe ? actuels.filter((f) => f !== produitId) : [...actuels, produitId],
    };
  }

  return { user, isAdmin, profil, init, login, register, logout, sauverProfil, estFavori, basculerFavori };
});
