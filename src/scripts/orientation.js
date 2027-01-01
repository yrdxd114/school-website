import destinations from '../data/destinations.json';
import { createGlobe } from '../lib/globe.js';

const draw = createGlobe(document.querySelector('#globe'), destinations);
const steps = [...document.querySelectorAll('.world__step')];
const cards = [...document.querySelectorAll('.world__card')];
const chips = [...document.querySelectorAll('.world__chip')];
const tourButton = document.querySelector('#voyage');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let position = 0;
let target = 0;
let frame = 0;
let tour = 0;

function render() {
  draw(position);
  const active = Math.round(position);
  chips.forEach((chip, i) => chip.setAttribute('aria-pressed', String(i === active)));
  cards.forEach((card, i) => card.classList.toggle('is-active', Math.abs(position - i) < 0.6));
}

/** Rejoint la cible en douceur, image par image. */
function animate() {
  const distance = target - position;
  const done = reducedMotion || Math.abs(distance) < 0.003;
  position = done ? target : position + distance * 0.14;
  render();
  frame = done ? 0 : requestAnimationFrame(animate);
}
function goTo(value) {
  target = value;
  if (!frame && target !== position) frame = requestAnimationFrame(animate);
}

/** Position du défilement, exprimée en numéro de carte (avec décimales). */
function followScroll() {
  if (tour) return;
  const middle = Math.min(innerHeight, 900) * 0.5;
  const centers = steps.map((step) => { const r = step.getBoundingClientRect(); return r.top + r.height / 2; });
  const last = centers.length - 1;
  if (middle <= centers[0]) return goTo(0);
  if (middle >= centers[last]) return goTo(last);
  const i = centers.findIndex((center, n) => middle >= center && middle < centers[n + 1]);
  goTo(i + (middle - centers[i]) / (centers[i + 1] - centers[i]));
}

function stopTour() {
  clearInterval(tour);
  tour = 0;
  tourButton.textContent = '▶ Lancer le voyage';
}
tourButton.addEventListener('click', () => {
  if (tour) return stopTour();
  let step = 0;
  position = 0;
  goTo(0);
  render();
  tourButton.textContent = '⏸ Arrêter le voyage';
  tour = setInterval(() => (++step < destinations.length ? goTo(step) : stopTour()), 2600);
});
chips.forEach((chip, i) =>
  chip.addEventListener('click', () => {
    stopTour();
    goTo(i);
    steps[i].scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  }),
);

addEventListener('scroll', followScroll, { passive: true });
addEventListener('resize', followScroll);
render();
followScroll();
