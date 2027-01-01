// Champs du formulaire d'administration. Chaque champ lit et modifie `draft`,
// puis appelle `changed()` pour signaler une modification non enregistrée.

import { illustration } from '../../lib/cover.js';
import { h, imageUrl, toast } from '../../lib/dom.js';
import { cropImage } from './image.js';
import { maxLength } from './resources.js';

const TEACHER_PHOTO = { width: 240, height: 240, quality: 0.78, top: 0.31 };

export function buildField(field, draft, changed) {
  if (Array.isArray(field)) return h('div', { class: 'field-row' }, field.map((f) => buildField(f, draft, changed)));
  return (builders[field.type] ?? inputField)(field, draft, changed);
}

function inputField(field, draft, changed) {
  const attrs = {
    name: field.key, maxlength: maxLength(field), placeholder: field.placeholder, value: draft[field.key] ?? '',
    oninput: (event) => { draft[field.key] = event.target.value; changed(); },
  };
  const control = field.type === 'text' ? h('textarea', { ...attrs, rows: field.rows }) : h('input', { ...attrs, type: field.type === 'date' ? 'date' : 'text' });
  return h('label', { class: 'field', style: field.grow && `flex-grow:${field.grow}` }, field.label, control);
}

/** Affiche un bloc qui se redessine à chaque changement (choix, image, professeurs). */
function redrawable(className, draw) {
  const node = h('div', { class: className });
  const redraw = () => node.replaceChildren(...draw(redraw).flat().filter(Boolean));
  redraw();
  return node;
}

const builders = {
  choice: (field, draft, changed) =>
    redrawable('field', (redraw) => [
      field.label,
      h('div', { class: 'row', style: '--gap:8px' }, field.options.map(([value, label]) =>
        h('button', { class: 'choice', type: 'button', 'aria-pressed': String(draft[field.key] === value), onclick: () => { draft[field.key] = value; changed(); redraw(); } }, label))),
    ]),

  illustration: (field, draft, changed) =>
    redrawable('field field--illustration', (redraw) => [
      field.label,
      h('div', { class: 'row' }, [0, 1, 2, 3, 4, 5].map((n) =>
        h('button', { class: 'art', type: 'button', 'aria-label': `Illustration ${n + 1}`, 'aria-pressed': String(draft[field.key] === n), onclick: () => { draft[field.key] = n; changed(); redraw(); } }, h('span', {}, illustration(n))))),
    ]),

  image: (field, draft, changed) =>
    redrawable(`field-image ${field.wide ? 'field-image--wide' : ''}`, (redraw) => {
      const source = imageUrl(draft[field.key]);
      const set = (value) => { draft[field.key] = value; changed(); redraw(); };
      const preview = source && h('img', { src: source, alt: 'Aperçu de l’image' });
      const picker = filePicker(field.button, `btn ${field.wide ? 'btn--sand' : 'btn--navy'}`, field.crop, set);
      const remove = source && field.removeLabel && h('button', { class: 'btn btn--outline btn--small', type: 'button', onclick: () => set('') }, field.removeLabel);
      return field.wide ? [h('div', { class: 'field-image__frame' }, preview), picker] : [picker, preview, remove];
    }),

  people: (field, draft, changed) =>
    redrawable('people', (redraw) => {
      const update = (action) => { action(); changed(); redraw(); };
      return [
        h('h3', {}, 'Professeurs'),
        draft.people.length ? draft.people.map((person, i) => personRow(person, () => update(() => draft.people.splice(i, 1)), update, changed)) : h('p', {}, 'Aucun professeur dans cette discipline.'),
        h('button', { class: 'btn btn--navy', type: 'button', onclick: () => update(() => draft.people.push({ name: 'Nouveau professeur', coord: false, linkedin: '', photo: '' })) }, '+ Ajouter un professeur'),
      ];
    }),
};

function personRow(person, remove, update, changed) {
  const photo = imageUrl(person.photo);
  const input = (key, label, max, placeholder) =>
    h('input', { value: person[key] ?? '', 'aria-label': label, maxlength: max, placeholder, oninput: (event) => { person[key] = event.target.value; changed(); } });
  return h('div', { class: 'person' },
    photo && h('img', { src: photo, alt: '' }),
    filePicker('Photo', 'choice choice--sand', TEACHER_PHOTO, (value) => update(() => { person.photo = value; })),
    photo && h('button', { class: 'person__clear', type: 'button', 'aria-label': `Retirer la photo de ${person.name}`, onclick: () => update(() => { person.photo = ''; }) }, 'Retirer'),
    input('name', 'Nom du professeur', 100),
    input('linkedin', 'Lien LinkedIn', 500, 'Lien LinkedIn (facultatif)'),
    h('button', { class: 'choice choice--navy', type: 'button', 'aria-pressed': String(Boolean(person.coord)), title: 'Cliquer pour changer', onclick: () => update(() => { person.coord = !person.coord; }) }, person.coord ? 'Coordonnateur' : 'Professeur'),
    h('button', { class: 'choice choice--danger', type: 'button', 'aria-label': `Supprimer ${person.name}`, onclick: remove }, 'Supprimer'));
}

function filePicker(label, className, crop, onImage) {
  return h('label', { class: `${className} file` }, label, h('input', {
    type: 'file', accept: 'image/*',
    onchange: async (event) => {
      const [file] = event.target.files;
      event.target.value = '';
      if (!file) return;
      try { onImage(await cropImage(file, crop)); } catch (error) { toast(error.message); }
    },
  }));
}
