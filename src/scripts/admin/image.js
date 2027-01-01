/**
 * Recadre et allège une photo dans le navigateur avant l'envoi.
 * Redessiner l'image retire aussi ses métadonnées (lieu de prise de vue, appareil…).
 */
export async function cropImage(file, { width, height, quality, top = 0.5 }) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Ce fichier ne peut pas être lu. Utilisez une image JPG, PNG ou WebP.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const scale = Math.max(width / bitmap.width, height / bitmap.height);
  const w = width / scale;
  const h = height / scale;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, (bitmap.width - w) / 2, (bitmap.height - h) * top, w, h, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}
