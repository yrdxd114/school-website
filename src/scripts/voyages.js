import { loadContent } from '../lib/content.js';
import { albumCover } from '../lib/cover.js';
import { h } from '../lib/dom.js';

const yearsNode = document.querySelector('#annees-voyages');
const shelf = document.querySelector('#carnets');
const journal = document.querySelector('#carnet-ouvert');

const TILTS = [-1.4, 0.9, -0.6, 1.5, -1, 0.7, -1.2, 0.5];
const OFFSETS = [0, 18, 8, 24, 12, 0, 20, 10];

let albums = [];
let year = 'Tous';
let opened = -1;

const allYears = () => [...new Set(albums.map((a) => String(a.year)))].sort().reverse();

function open(index) {
  opened = index;
  renderShelf();
  renderJournal();
}

function book(album, index, rank) {
  return h('button', {
    class: 'book', type: 'button', 'aria-expanded': String(opened === index),
    style: `--tilt:${TILTS[rank % 8]}deg;margin-top:${OFFSETS[rank % 8]}px`, onclick: () => open(index),
  },
    h('span', { class: 'book__cover' }, albumCover(album), h('span', { class: 'book__title' }, h('b', {}, album.title), h('em', {}, album.place))),
    h('span', { class: 'book__info' }, h('b', {}, album.theme), h('span', {}, album.group_name)));
}

function renderShelf() {
  yearsNode.replaceChildren(...['Tous', ...allYears()].map((label) =>
    h('button', { class: 'pill year-pill', type: 'button', 'aria-pressed': String(label === year), onclick: () => { year = label; open(-1); } }, label)));

  const items = allYears().filter((y) => year === 'Tous' || y === year).flatMap((y) => {
    const books = albums.map((album, i) => [album, i]).filter(([album]) => String(album.year) === y);
    return [...books.map(([album, i], rank) => book(album, i, rank)), h('div', { class: 'plank' }, h('span', {}, y))];
  });
  shelf.replaceChildren(...(items.length ? items : [h('p', {}, 'Les premiers carnets arrivent bientôt.')]));
}

function renderJournal() {
  const album = albums[opened];
  if (!album) return journal.replaceChildren();
  const step = (delta) => () => open((opened + delta + albums.length) % albums.length);
  journal.replaceChildren(h('div', { class: 'journal' },
    h('div', { class: 'journal__bar' },
      h('span', { class: 'script', style: '--fs:30px' }, 'Carnet ouvert'),
      h('div', { class: 'row' },
        h('button', { class: 'arrow', type: 'button', 'aria-label': 'Carnet précédent', onclick: step(-1) }, '←'),
        h('button', { class: 'arrow arrow--fill', type: 'button', 'aria-label': 'Carnet suivant', onclick: step(1) }, '→'),
        h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => open(-1) }, 'Fermer'))),
    h('div', { class: 'journal__pages' },
      h('article', { class: 'journal__page journal__left' },
        h('span', { class: 'journal__label' }, `${album.year} / ${album.theme}`),
        h('h3', {}, album.title),
        h('em', {}, album.place),
        h('span', { class: 'journal__rule' }),
        h('p', {}, album.description),
        album.group_name && h('span', { class: 'journal__group' }, album.group_name),
        h('div', { class: 'journal__art' }, albumCover(album)),
        !album.cover && h('small', {}, 'Illustration de destination · pas une photo du voyage')),
      h('article', { class: 'journal__page journal__right' },
        h('div', { class: 'journal__slot journal__slot--main' }, h('b', {}, 'Photographie du voyage à ajouter'), h('span', {}, `Emplacement réservé · ${album.place}`)),
        h('div', { class: 'journal__slot' }, 'Souvenir de groupe à ajouter'),
        h('div', { class: 'journal__slot' }, 'Un moment du voyage à ajouter'),
        h('p', {}, 'Les souvenirs s’écrivent ensemble.')))));
}

try {
  albums = await loadContent('albums');
  renderShelf();
} catch (error) {
  console.error(error);
  shelf.replaceChildren(h('p', {}, 'Les carnets de voyage sont momentanément indisponibles.'));
}
