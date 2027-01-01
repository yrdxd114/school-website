import { setupSwitcher } from '../lib/dom.js';

setupSwitcher(document.querySelector('#choix-club'));

const contests = document.querySelector('#choix-concours');
const card = contests.querySelector('.contests__card');
const tiles = contests.querySelectorAll('.contest-tile');
setupSwitcher(contests, (current) => { card.style.background = tiles[current].style.getPropertyValue('--color'); });

/* ---------- Filtre des installations (renumérotées à chaque choix) ---------- */
const filters = [...document.querySelectorAll('#filtres-lieux button')];
const places = [...document.querySelectorAll('.place')];
filters.forEach((button) =>
  button.addEventListener('click', () => {
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    const category = button.dataset.category;
    let number = 0;
    places.forEach((place) => {
      place.hidden = category !== 'Tout' && place.dataset.category !== category;
      if (!place.hidden) place.querySelector('.place__number').textContent = String(++number).padStart(2, '0');
    });
  }),
);
