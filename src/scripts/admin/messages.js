// Onglet « Messages » : formulaire de contact et abonnés à la lettre d'information.

import { h, toast } from '../../lib/dom.js';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

export async function openMessages(root, backend, logout) {
  let [messages, subscribers] = await Promise.all([backend.list('contact_messages'), backend.list('newsletter_subscribers')]);
  messages.reverse(); // les plus récents en premier

  async function remove(table, row, question) {
    if (!confirm(question)) return;
    try {
      await backend.remove(table, row);
      messages = messages.filter((item) => item !== row);
      subscribers = subscribers.filter((item) => item !== row);
      render();
      toast('Supprimé.');
    } catch (error) {
      console.error(error);
      toast(error.message);
    }
  }

  async function copyAddresses() {
    try {
      await navigator.clipboard.writeText(subscribers.map((s) => s.email).join('; '));
      toast('Adresses copiées. Collez-les en copie cachée (Cci) de votre e-mail.');
    } catch {
      toast('La copie a été refusée par le navigateur.');
    }
  }

  const message = (row) => h('article', { class: 'message' },
    h('div', { class: 'message__head' }, h('b', {}, row.name), h('span', {}, dateFormat.format(new Date(row.created_at)))),
    h('a', { href: `mailto:${encodeURIComponent(row.email)}` }, row.email),
    h('p', {}, row.message),
    h('button', { class: 'choice choice--danger', type: 'button', onclick: () => remove('contact_messages', row, `Supprimer définitivement le message de ${row.name} ?`) }, 'Supprimer'));

  const subscriber = (row) => h('li', {}, h('span', {}, row.email),
    h('button', { class: 'person__clear', type: 'button', 'aria-label': `Désabonner ${row.email}`, onclick: () => remove('newsletter_subscribers', row, `Désabonner ${row.email} ?`) }, 'Désabonner'));

  function render() {
    root.replaceChildren(
      h('div', { class: 'panel__list' },
        h('h2', {}, `Lettre d’information (${subscribers.length})`),
        subscribers.length ? h('ul', { class: 'subscribers' }, subscribers.map(subscriber)) : h('p', {}, 'Aucun abonné pour le moment.'),
        subscribers.length > 0 && h('button', { class: 'btn btn--navy', type: 'button', onclick: copyAddresses }, 'Copier les adresses')),
      h('div', { class: 'panel__form panel__form--compact' },
        h('h2', {}, `Messages reçus (${messages.length})`),
        messages.length ? messages.map(message) : h('p', {}, backend.demo ? 'En démonstration, le formulaire de contact n’envoie rien. Les messages arriveront ici une fois la base configurée.' : 'Aucun message pour le moment.'),
        h('div', { class: 'panel__actions' }, h('button', { class: 'btn btn--outline', type: 'button', onclick: logout }, 'Se déconnecter'))));
  }

  render();
  return { canLeave: () => true, isDirty: () => false };
}
