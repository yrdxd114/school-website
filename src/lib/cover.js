import { h, imageUrl } from './dom.js';

/** Couverture d'un carnet : image importée, sinon l'une des six illustrations de la planche. */
export function albumCover(album) {
  const custom = imageUrl(album.cover);
  if (custom) return h('img', { class: 'cover', src: custom, alt: '' });
  return illustration(album.illustration);
}

export function illustration(number) {
  return h('img', { class: 'cover cover--sheet', src: '/images/illustrations-voyages.jpg', alt: '', style: `--x:${number % 3};--y:${Math.floor(number / 3)}` });
}
