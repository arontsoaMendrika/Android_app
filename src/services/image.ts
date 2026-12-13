/**
 * Réduit une image à `maxSize` pixels maximum (sur le plus grand côté) et la renvoie
 * en JPEG base64 (data URL), prête à être stockée dans le document du produit.
 * Une photo de téléphone pèse plusieurs Mo : un document Firestore est limité à 1 Mo,
 * donc on réduit à environ 50 Ko.
 */
export async function compresserImage(file: File, maxSize = 600, qualite = 0.7): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', qualite);
}
