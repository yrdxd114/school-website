import { loadContent } from '../lib/content.js';
import { h, imageUrl, linkAttrs, safeUrl, setupSwitcher } from '../lib/dom.js';

setupSwitcher(document.querySelector('#chronologie'));
setupSwitcher(document.querySelector('#guide-orientation'));

/* ---------- Chiffres clés : une note à la fois, compteur animé ---------- */
const stats = [...document.querySelectorAll('.stat')];
stats.forEach((stat) =>
  stat.addEventListener('click', () => {
    const open = stat.getAttribute('aria-expanded') !== 'true';
    stats.forEach((s) => {
      const on = s === stat && open;
      s.setAttribute('aria-expanded', String(on));
      s.querySelector('.stat__note').hidden = !on;
    });
  }),
);

function animateStats() {
  const counters = stats.map((stat) => {
    const node = stat.querySelector('.stat__value');
    return { node, target: parseInt(node.textContent.replace(/\D/g, ''), 10), suffix: node.textContent.includes('%') ? ' %' : '' };
  });
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min(1, (now - start) / 1800);
    const eased = 1 - (1 - progress) ** 3;
    counters.forEach(({ node, target, suffix }) => { node.textContent = Math.round(target * eased).toLocaleString('fr-FR') + suffix; });
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animateStats();

/* ---------- Spécialités ---------- */
const path = document.querySelector('#specialites');
const pathToggle = path.querySelector('button');
pathToggle.addEventListener('click', () => {
  const open = path.classList.toggle('is-open');
  pathToggle.setAttribute('aria-expanded', String(open));
  path.querySelector('.sign').textContent = open ? '−' : '+';
  path.querySelector('.path__list').hidden = !open;
});

/* ---------- Actualités : titre → description → article ---------- */
function newsCard(news) {
  const link = safeUrl(news.link);
  const sign = h('span', { class: 'sign', 'aria-hidden': 'true' }, '+');
  const hint = h('span', { class: 'news__hint' }, 'Cliquer de nouveau sur le titre pour lire l’article complet');
  const article = h('div', { class: 'news__article', hidden: true },
    h('p', {}, news.body),
    link && h('a', { class: 'btn', ...linkAttrs(link) }, `${news.link_label || 'Lire la suite'} →`));
  const body = h('div', { class: 'news__body', hidden: true }, h('p', {}, news.summary), article, hint);
  const button = h('button', { class: 'news__open', type: 'button', 'aria-expanded': 'false' },
    h('span', { class: 'news__photo' }, imageUrl(news.image) && h('img', { src: imageUrl(news.image), alt: '', loading: 'lazy' })),
    h('span', { class: 'news__head' }, h('b', {}, news.title), sign));

  let level = 0;
  button.addEventListener('click', () => {
    level = (level + 1) % 3;
    body.hidden = level === 0;
    article.hidden = level !== 2;
    hint.hidden = level !== 1;
    sign.textContent = ['+', '→', '−'][level];
    button.setAttribute('aria-expanded', String(level > 0));
  });
  return h('article', { class: 'news__card' }, button, body);
}

const list = document.querySelector('#liste-actualites');
try {
  const news = (await loadContent('news')).slice(0, 6);
  list.replaceChildren(...(news.length ? news.map(newsCard) : [h('p', { class: 'status' }, 'Aucune actualité pour le moment.')]));
} catch (error) {
  console.error(error);
  list.replaceChildren(h('p', { class: 'status' }, 'Les actualités sont momentanément indisponibles.'));
}
list.style.minHeight = '0';
