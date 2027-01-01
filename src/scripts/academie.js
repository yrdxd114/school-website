import icons from '../data/icones.json';
import { loadContent } from '../lib/content.js';
import { h } from '../lib/dom.js';

const orbit = document.querySelector('#activites');
const orbs = document.querySelector('#icones');
const panel = document.querySelector('#fiche');
const families = [...document.querySelectorAll('.family')];

// Trois teintes par bille : reflet, couleur, ombre.
const PALETTE = [['#FF9A8B', '#B5271F', '#5E0F0B'], ['#9DB9F5', '#2D4A86', '#101F4A'], ['#FFC9C2', '#D95B52', '#7A1D18'], ['#B4C8F7', '#1D3566', '#0A1530']];

function icon(name) {
  const template = document.createElement('template');
  template.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${(icons[name] ?? icons.foot).dessin}</svg>`;
  return template.content;
}

const block = (title, text, modifier = '') => h('div', { class: `sheet__block ${modifier}` }, h('b', {}, title), h('p', {}, text || 'À confirmer'));

function sheet(activity) {
  return h('div', { class: 'sheet' },
    h('span', { class: 'sheet__family' }, activity.category.toUpperCase()),
    h('h2', {}, activity.name),
    h('div', { class: 'sheet__blocks' },
      block('JOURS, HORAIRES ET CLASSES', activity.schedule),
      h('div', { class: 'sheet__pair' }, block('COACHS', activity.coaches), block('LIEU', activity.location)),
      block('TARIF', activity.price, 'sheet__block--price'),
      activity.note && h('div', { class: 'sheet__note' }, activity.note)));
}

function showFamily(activities, family) {
  families.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.family === family)));
  orbit.classList.remove('is-open');
  const shown = activities.filter((a) => a.category === family);
  const buttons = shown.map((activity, i) => {
    const angle = (i / shown.length) * 2 * Math.PI - Math.PI / 2;
    const [a, b, c] = PALETTE[i % PALETTE.length];
    return h('button', {
      class: 'orb', type: 'button', title: activity.name, 'aria-label': activity.name, 'aria-pressed': 'false',
      style: `--cos:${Math.cos(angle).toFixed(4)};--sin:${Math.sin(angle).toFixed(4)}`,
      onclick: (event) => {
        const open = event.currentTarget.getAttribute('aria-pressed') !== 'true';
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(open && button === event.currentTarget)));
        orbit.classList.toggle('is-open', open);
        if (!open) return;
        panel.replaceChildren(sheet(activity));
        panel.scrollTop = 0;
        if (innerWidth <= 900) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
    }, h('span', { class: 'orb__ball', style: `--a:${a};--b:${b};--c:${c};animation-delay:${(i * 0.37).toFixed(2)}s` }, icon(activity.icon)));
  });
  orbs.replaceChildren(...buttons);
}

try {
  const activities = await loadContent('activities');
  families.forEach((button) => {
    button.querySelector('span').textContent = activities.filter((a) => a.category === button.dataset.family).length;
    button.addEventListener('click', () => showFamily(activities, button.dataset.family));
  });
  showFamily(activities, families[0].dataset.family);
} catch (error) {
  console.error(error);
  orbit.replaceChildren(h('p', {}, 'La liste des activités est momentanément indisponible.'));
}
