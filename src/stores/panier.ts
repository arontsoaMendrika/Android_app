import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';
import type { LignePanier, Produit } from '@/models';

const CLE = 'lunelle_panier';

function charger(): LignePanier[] {
  try {
    return JSON.parse(localStorage.getItem(CLE) ?? '[]');
  } catch {
    return [];
  }
}

/** Le panier reste dans le téléphone (localStorage) : il survit à la fermeture de l'app. */
export const usePanierStore = defineStore('panier', () => {
  const lignes = ref<LignePanier[]>(charger());

  watch(
    lignes,
    (v) => {
      try {
        localStorage.setItem(CLE, JSON.stringify(v));
      } catch {
        /* stockage indisponible : le panier reste en mémoire */
      }
    },
    { deep: true },
  );

  const nbArticles = computed(() => lignes.value.reduce((t, l) => t + l.quantite, 0));
  const total = computed(() => lignes.value.reduce((t, l) => t + l.prixUnitaire * l.quantite, 0));

  function ajouter(p: Produit, quantite = 1) {
    if (!p.id || p.stock <= 0) return;
    const existante = lignes.value.find((l) => l.produitId === p.id);
    if (existante) {
      existante.quantite = Math.min(p.stock, existante.quantite + quantite);
    } else {
      lignes.value.push({
        produitId: p.id,
        nom: p.nom,
        prixUnitaire: p.prixVente,
        photo: p.photos?.[0],
        quantite: Math.min(p.stock, quantite),
      });
    }
  }

  function changerQuantite(produitId: string, quantite: number) {
    const l = lignes.value.find((x) => x.produitId === produitId);
    if (!l) return;
    if (quantite <= 0) retirer(produitId);
    else l.quantite = quantite;
  }

  function retirer(produitId: string) {
    lignes.value = lignes.value.filter((l) => l.produitId !== produitId);
  }

  function vider() {
    lignes.value = [];
  }

  return { lignes, nbArticles, total, ajouter, changerQuantite, retirer, vider };
});
