import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { auth } from '@/firebase/config';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);

  /** Résolu dès que Firebase a répondu une première fois (connecté ou non). */
  function init(): Promise<void> {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, (u) => {
        user.value = u;
        resolve();
      });
    });
  }

  async function login(email: string, motDePasse: string) {
    await signInWithEmailAndPassword(auth, email.trim(), motDePasse);
  }

  async function logout() {
    await signOut(auth);
  }

  return { user, init, login, logout };
});
