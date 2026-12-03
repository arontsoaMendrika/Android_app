import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { WHATSAPP } from '@/config/lunelle';

/**
 * Ouvre un lien hors de l'application.
 *
 * Pourquoi ce détour : dans l'application Android, la page vit dans une WebView
 * où `window.open(url, '_system')` est souvent ignoré. Le plugin Browser de
 * Capacitor passe la main au système (onglet Chrome, qui redirige vers
 * l'application WhatsApp). Dans le navigateur (npm run dev), on garde
 * `window.open`.
 */
export async function ouvrirLien(url: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Browser.open({ url });
      return;
    } catch {
      /* plugin indisponible : on tente quand même le navigateur */
    }
  }
  window.open(url, '_blank');
}

/** Lien « cliquer pour écrire à Lunelle », avec un message déjà rempli. */
export function lienWhatsapp(message: string): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

/** Ouvre WhatsApp sur la conversation avec Lunelle, message déjà rempli. */
export function ouvrirWhatsapp(message: string): Promise<void> {
  return ouvrirLien(lienWhatsapp(message));
}
