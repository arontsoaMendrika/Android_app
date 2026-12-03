/*
 * ⚠️ TODO (tâche 5.4) : REMPLACER LES VALEURS CI-DESSOUS PAR LES VRAIS NUMÉROS.
 *
 * Ce sont des numéros d'exemple : tant qu'ils sont là, le bouton WhatsApp
 * écrit à un inconnu et les clientes envoient leur argent dans le vide.
 * À faire avant toute démonstration et avant l'APK final.
 */

/**
 * Numéro WhatsApp de Lunelle, au format international, SANS le « + », sans
 * espaces et sans le 0 initial (Madagascar = 261).
 * Exemple : le 034 12 345 67 s'écrit 261341234567.
 * Utilisé par src/utils/lien.ts (bouton « Poser une question », preuve de
 * paiement, « Contacter Lunelle » dans Mes commandes).
 */
export const WHATSAPP = '261340000000';

/**
 * Numéros affichés à la cliente qui choisit de payer par Mobile Money
 * (écran Finaliser la commande). Format local lisible, tel qu'elle le
 * recopiera dans son application de transfert.
 * Retirer les opérateurs que Lunelle n'utilise pas.
 */
export const MOBILE_MONEY: Record<string, string> = {
  MVola: '034 00 000 00',
  'Orange Money': '032 00 000 00',
  'Airtel Money': '033 00 000 00',
};
