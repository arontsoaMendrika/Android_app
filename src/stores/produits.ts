import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { ecouterProduits } from '@/services/produits';
import type { Produit } from '@/models';

/** Écoute la collection "produits" une seule fois pour toute l'application (temps réel). */
export const useProduitsStore = defineStore('produits', () => {
  const tous = ref<Produit[]>([]);
  const chargement = ref(true);
  const erreur = ref('');
  let arreter: (() => void) | undefined;

  /** Produits visibles par les clientes (les produits masqués sont exclus). */
  const visibles = computed(() => tous.value.filter((p) => p.actif !== false));

  function demarrer() {
    if (arreter) return;
    arreter = ecouterProduits(
      (liste) => {
        tous.value = liste;
        chargement.value = false;
      },
      (e) => {
        erreur.value = e.message;
        chargement.value = false;
      },
    );
  }

  function parId(id: string): Produit | undefined {
    return tous.value.find((p) => p.id === id);
  }

  return { tous, visibles, chargement, erreur, demarrer, parId };
});
