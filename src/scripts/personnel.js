import { loadContent } from '../lib/content.js';
import { h, imageUrl, safeUrl } from '../lib/dom.js';

/* ---------- Équipe administrative : voir plus / voir moins ---------- */
const more = document.querySelector('#voir-plus');
const members = [...document.querySelectorAll('#administration > *')];
const closedLabel = more.textContent;
more.addEventListener('click', () => {
  const open = more.getAttribute('aria-expanded') !== 'true';
  more.setAttribute('aria-expanded', String(open));
  more.textContent = open ? 'Voir moins' : closedLabel;
  members.forEach((member, i) => { member.hidden = !open && i >= Number(more.dataset.visible); });
});

/* ---------- Roue des disciplines ---------- */
const ring = document.querySelector('#roue');
const hubName = document.querySelector('#roue-nom');
const nameNode = document.querySelector('#discipline-nom');
const countNode = document.querySelector('#discipline-nombre');
const peopleNode = document.querySelector('#professeurs');
const profileNode = document.querySelector('#professeur');

const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function buildWheel(disciplines) {
  const step = 360 / disciplines.length;
  let current = 0;
  let rotation = 0;

  const items = disciplines.map((d, i) =>
    h('button', { class: 'dial__item', type: 'button', style: `--angle:${i * step}deg`, onclick: () => turnTo(i) }, d.short_name || d.name));
  ring.replaceChildren(...items);

  function turnTo(index) {
    // Chemin le plus court, dans un sens ou dans l'autre.
    let delta = (index - current + disciplines.length) % disciplines.length;
    if (delta > disciplines.length / 2) delta -= disciplines.length;
    rotation += delta * step;
    current = index;
    ring.style.transform = `rotate(${-rotation}deg)`;
    items.forEach((item, i) => {
      item.setAttribute('aria-pressed', String(i === current));
      item.style.setProperty('--upright', `${rotation - i * step}deg`);
    });
    showDiscipline(disciplines[current]);
  }
  turnTo(0);
}

function showDiscipline({ name, people }) {
  hubName.textContent = name;
  nameNode.textContent = name;
  countNode.textContent = `· ${people.length} professeur${people.length > 1 ? 's' : ''}`;
  profileNode.replaceChildren();
  const buttons = people.map((person) =>
    h('button', {
      class: `teacher${person.coord ? ' teacher--lead' : ''}`, type: 'button', 'aria-pressed': 'false',
      onclick: (event) => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === event.currentTarget)));
        showPerson(person, name);
      },
    }, person.name || 'Sans nom'));
  peopleNode.replaceChildren(...buttons);
}

function showPerson(person, discipline) {
  const photo = imageUrl(person.photo);
  const linkedin = safeUrl(person.linkedin);
  profileNode.replaceChildren(h('div', { class: 'profile' },
    photo
      ? h('img', { class: 'profile__photo', src: photo, alt: `Photo de ${person.name}` })
      : h('div', { class: 'profile__empty', 'aria-hidden': 'true' }, initials(person.name)),
    h('div', { class: 'profile__text' },
      h('b', {}, person.name),
      h('span', {}, `${person.coord ? 'Coordination de la discipline' : 'Enseignement'} · ${discipline}`),
      linkedin && h('a', { class: 'linkedin', href: linkedin, target: '_blank', rel: 'noopener noreferrer' }, h('i', {}, 'in'), 'Voir sur LinkedIn'))));
}

try {
  const disciplines = await loadContent('disciplines');
  if (disciplines.length) buildWheel(disciplines);
  else document.querySelector('.teachers__body').hidden = true;
} catch (error) {
  console.error(error);
  document.querySelector('.teachers__body').replaceChildren(
    h('p', { class: 'status', style: 'padding:0 var(--gutter)' }, 'La liste des enseignants est momentanément indisponible.'));
}
