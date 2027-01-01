import { loadContent } from '../lib/content.js';
import { h, linkAttrs, safeUrl } from '../lib/dom.js';

function jobRow(job) {
  const sheet = safeUrl(job.description_url);
  const apply = safeUrl(job.apply_url) || `/contact/?poste=${encodeURIComponent(job.title)}`;
  return h('div', { class: 'job' },
    h('b', { class: 'job__title' }, job.title),
    h('span', { class: 'job__count', 'data-label': 'POSTES' }, job.openings),
    h('span', { 'data-label': 'CONTRAT' }, h('span', { class: 'job__contract' }, job.contract)),
    h('span', { 'data-label': 'DATE LIMITE' }, job.deadline || 'Non précisée'),
    sheet ? h('a', { class: 'job__sheet', ...linkAttrs(sheet) }, 'Fiche de poste') : h('span', { class: 'job__sheet' }, 'Fiche à venir'),
    h('a', { class: 'job__apply', ...linkAttrs(apply) }, 'Postuler'));
}

const list = document.querySelector('#liste-postes');
const notice = (text) => h('div', { class: 'jobs__empty' }, text);
try {
  const jobs = await loadContent('jobs');
  list.replaceChildren(...(jobs.length ? jobs.map(jobRow) : [notice('Aucun poste n’est ouvert pour le moment.')]));
} catch (error) {
  console.error(error);
  list.replaceChildren(notice('La liste des postes est momentanément indisponible.'));
}
