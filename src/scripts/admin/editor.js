// Écran d'une rubrique : la liste à gauche, le formulaire à droite.

import { h, safeUrl, toast } from '../../lib/dom.js';
import { buildField } from './fields.js';

const LEAVE = 'Des modifications ne sont pas enregistrées. Les abandonner ?';

export async function openEditor(root, resource, backend, logout) {
  let rows = await backend.list(resource.table);
  let selected = rows[0]; // ligne enregistrée en cours de modification (undefined : nouvelle ligne)
  let draft = selected && structuredClone(selected);
  let dirty = false;

  const list = h('div', { class: 'panel__list' });
  const card = h('form', { class: `panel__form ${resource.compact ? 'panel__form--compact' : ''} ${resource.dense ? 'panel__form--dense' : ''}`, novalidate: true, onsubmit: save });
  const canLeave = () => !dirty || confirm(LEAVE);

  function select(row) {
    selected = row;
    draft = row && structuredClone(row);
    dirty = false;
    render();
  }

  function create() {
    if (!canLeave()) return;
    selected = undefined;
    draft = resource.blank();
    dirty = true;
    render();
    card.querySelector('input')?.select();
  }

  /** Exécute une action sur la base en bloquant les boutons et en affichant l'erreur éventuelle. */
  async function run(action, success) {
    const buttons = [...root.querySelectorAll('button')].filter((button) => !button.disabled);
    buttons.forEach((button) => { button.disabled = true; });
    try {
      await action();
      toast(success);
    } catch (error) {
      console.error(error);
      showError(error.message);
      buttons.forEach((button) => { button.disabled = false; });
    }
  }

  function save(event) {
    event.preventDefault();
    const problem = findProblem(resource, draft);
    if (problem) return showError(problem);
    run(async () => {
      const position = selected ? draft.position : Math.max(-1, ...rows.map((row) => row.position)) + 1;
      const saved = await backend.save(resource.table, { ...draft, position }, selected);
      rows = selected ? rows.map((row) => (row.id === saved.id ? saved : row)) : [...rows, saved];
      select(saved);
    }, backend.demo ? 'Enregistré dans ce navigateur (démonstration).' : 'Enregistré et publié sur le site.');
  }

  function remove() {
    if (!selected) return confirm('Abandonner cet ajout ?') && select(rows[0]);
    if (!confirm(`Supprimer définitivement « ${resource.title(selected)} » ?`)) return;
    run(async () => {
      await backend.remove(resource.table, selected);
      rows = rows.filter((row) => row !== selected);
      select(rows[0]);
    }, 'Supprimé.');
  }

  function restore() {
    if (!confirm(`${resource.restore} ? Toutes les modifications de cette rubrique seront perdues, sans retour possible.`)) return;
    run(async () => {
      rows = await backend.restore(resource.table, rows);
      select(rows[0]);
    }, 'La liste d’origine est rétablie.');
  }

  function showError(message) {
    const node = card.querySelector('.panel__error');
    if (!node) return toast(message);
    node.textContent = message;
    node.hidden = false;
    node.scrollIntoView({ block: 'nearest' });
  }

  function changed() {
    dirty = true;
    card.querySelector('.panel__unsaved').hidden = false;
  }

  function renderList() {
    const full = rows.length >= (resource.limit ?? Infinity);
    const items = rows.map((row) =>
      h('button', { class: 'item', type: 'button', 'aria-pressed': String(row === selected), onclick: () => row !== selected && canLeave() && select(row) },
        h('b', {}, resource.title(row)), resource.detail && h('span', {}, resource.detail(row))));
    if (draft && !selected) items.push(h('button', { class: 'item', type: 'button', 'aria-pressed': 'true' }, h('b', {}, resource.title(draft)), h('span', {}, 'Non enregistré')));
    list.replaceChildren(
      h('h2', {}, resource.heading(rows.length)),
      h('div', { class: `items ${resource.compact ? 'items--outlined' : ''} ${resource.dense ? 'items--dense' : ''}` }, items),
      h('button', { class: 'btn btn--navy', type: 'button', disabled: full, onclick: create }, resource.add),
      ...(full ? [h('p', { class: 'panel__limit' }, resource.limitText)] : []),
      ...(resource.restore ? [h('button', { class: 'btn btn--outline', type: 'button', onclick: restore }, resource.restore)] : []));
  }

  function renderForm() {
    const [pageLabel, pageUrl] = resource.page;
    const canRemove = draft && !(resource.keepOne && selected && rows.length <= 1);
    card.replaceChildren(
      ...(draft
        ? [resource.form && h('h2', {}, selected ? resource.form : resource.add.replace('+ ', '')), ...resource.fields.map((field) => buildField(field, draft, changed))].filter(Boolean)
        : [h('p', {}, resource.empty)]),
      h('p', { class: 'panel__error', role: 'alert', hidden: true }),
      h('p', { class: 'panel__unsaved', hidden: !dirty }, 'Modifications non enregistrées : elles ne sont pas encore visibles sur le site.'),
      h('div', { class: 'panel__actions' },
        draft && h('button', { class: 'btn' }, 'Enregistrer et publier'),
        h('a', { class: 'btn btn--navy', href: pageUrl, target: '_blank' }, pageLabel),
        canRemove && h('button', { class: 'btn btn--danger', type: 'button', onclick: remove }, selected ? resource.remove : 'Annuler l’ajout'),
        h('button', { class: 'btn btn--outline', type: 'button', onclick: logout }, 'Se déconnecter')));
  }

  function render() {
    renderList();
    renderForm();
  }

  render();
  root.replaceChildren(list, card);
  return { canLeave, isDirty: () => dirty };
}

/** Premier problème trouvé dans le formulaire, ou une chaîne vide. */
function findProblem(resource, draft) {
  for (const field of resource.fields.flat()) {
    const value = String(draft[field.key] ?? '').trim();
    if (field.type === 'people') {
      if (draft.people.some((person) => !person.name.trim())) return 'Chaque professeur doit avoir un nom.';
      const wrong = draft.people.find((person) => person.linkedin?.trim() && !safeUrl(person.linkedin));
      if (wrong) return `Le lien LinkedIn de ${wrong.name} doit commencer par https://`;
    }
    if (field.required && !value) return `Le champ « ${field.label} » est obligatoire.`;
    if (field.type === 'url' && value && !safeUrl(value)) return `« ${field.label} » : l’adresse doit commencer par https:// (ou par / pour une page du site).`;
    if (field.pattern && value && !field.pattern.test(value)) return field.hint;
  }
  return '';
}
