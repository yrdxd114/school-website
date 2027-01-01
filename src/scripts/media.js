import { liens } from '../config/site.js';
import { loadContent } from '../lib/content.js';
import { h, safeUrl } from '../lib/dom.js';
import { formatDate, formatDuration } from '../lib/format.js';

const list = document.querySelector('#episodes');
const yearsNode = document.querySelector('#annees');
const search = document.querySelector('#recherche');
const sleeve = document.querySelector('#pochette');

let episodes = [];
let selected = 0;
let year = '';

const setText = (name, text) => document.querySelectorAll(`[data-episode="${name}"]`).forEach((node) => { node.textContent = text; });

/** N'accepte que les liens d'épisodes Spotify ; sinon renvoie vers l'émission. */
function spotifyUrl(url) {
  const id = /episode\/([A-Za-z0-9]{22})/.exec(url ?? '')?.[1];
  return id ? `https://open.spotify.com/episode/${id}` : liens.spotify;
}

function renderCurrent() {
  const episode = episodes[selected];
  setText('title', episode?.title ?? 'Les voix de Bonaparte');
  setText('duration', episode ? formatDuration(episode.duration) : '');
  setText('date', episode ? formatDate(episode.published_on) : '');
  setText('description', episode ? episode.description || 'La présentation de cet épisode est disponible sur Spotify.' : 'Le catalogue est en préparation.');
  document.querySelector('#ecouter').href = spotifyUrl(episode?.spotify_url);
  document.querySelector('#disque').style.transform = `rotate(${selected * 47}deg)`;
  document.querySelector('#face').textContent = `FACE ${String(selected + 1).padStart(2, '0')}`;
  const cover = safeUrl(episode?.cover);
  sleeve.hidden = !cover;
  if (cover) sleeve.src = cover;
}

function track(episode, index) {
  const cover = safeUrl(episode.cover);
  return h('button', {
    class: 'track', type: 'button', 'aria-pressed': String(index === selected),
    onclick: () => { selected = index; renderCurrent(); renderList(); },
  },
    h('span', { class: 'track__number' }, String(index + 1).padStart(2, '0')),
    h('span', { class: 'track__art' }, 'FL', cover && h('img', { src: cover, alt: '', loading: 'lazy' })),
    h('span', {}, h('strong', {}, episode.title), h('small', {}, `${formatDate(episode.published_on)} · ${formatDuration(episode.duration)}`)),
    h('span', { 'aria-hidden': 'true' }, '↗'));
}

function renderList() {
  const years = [...new Set(episodes.map((e) => (e.published_on ?? '').slice(0, 4)).filter(Boolean))];
  yearsNode.replaceChildren(...[['', 'Toutes'], ...years.map((y) => [y, y])].map(([value, label]) =>
    h('button', { type: 'button', 'aria-pressed': String(value === year), onclick: () => { year = value; renderList(); } }, label)));

  const query = search.value.trim().toLowerCase();
  const visible = episodes
    .map((episode, index) => ({ episode, index }))
    .filter(({ episode }) => `${episode.title} ${episode.description ?? ''}`.toLowerCase().includes(query) && (episode.published_on ?? '').startsWith(year));
  document.querySelector('#nombre').textContent = `${visible.length} résultat${visible.length === 1 ? '' : 's'}`;
  list.replaceChildren(...(visible.length
    ? visible.map(({ episode, index }) => track(episode, index))
    : [h('p', { class: 'library__empty' }, 'Aucun épisode ne correspond. Essayez un autre titre ou une autre année.')]));
}

search.addEventListener('input', renderList);

try {
  episodes = (await loadContent('episodes'))
    .filter((e) => e.title?.trim())
    .sort((a, b) => (b.published_on ?? '').localeCompare(a.published_on ?? ''));
  document.querySelector('#note').textContent = `${episodes.length} épisodes vérifiés · sélection accessible. Le catalogue complet reste disponible sur Spotify.`;
  renderCurrent();
  renderList();
} catch (error) {
  console.error(error);
  renderCurrent();
  list.replaceChildren(h('p', { class: 'library__empty' }, 'La liste est momentanément indisponible. Les épisodes restent accessibles sur Spotify.'));
}
