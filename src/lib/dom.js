// Petits utilitaires d'affichage partagés par toutes les pages.

/**
 * Crée un élément HTML. Le texte passe toujours par des nœuds texte :
 * un contenu saisi dans l'admin ne peut donc pas injecter de code.
 */
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'value') node.value = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== undefined && c !== null && c !== false));
  return node;
}

/** N'accepte que les adresses http(s) et les pages internes ; sinon renvoie ''. */
export function safeUrl(url) {
  const value = String(url ?? '').trim();
  if (/^https?:\/\//i.test(value)) return value;
  return /^\/(?!\/)/.test(value) ? value : '';
}

/** Adresse d'une image : comme `safeUrl`, plus les images intégrées (admin en mode démonstration). */
export function imageUrl(url) {
  return /^data:image\/jpeg;base64,/.test(url ?? '') ? url : safeUrl(url);
}

/** Attributs d'un lien : nouvel onglet pour les sites externes. */
export function linkAttrs(url) {
  return url.startsWith('/') ? { href: url } : { href: url, target: '_blank', rel: 'noopener noreferrer' };
}

let toastTimer;
export function toast(message) {
  document.querySelector('.toast')?.remove();
  const node = h('div', { class: 'toast', role: 'status' }, message);
  document.body.append(node);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), 3200);
}

/**
 * Bloc à onglets : les boutons [data-switch="n"] affichent le panneau [data-panel="n"],
 * les flèches [data-step="-1|1"] passent au précédent / suivant.
 */
export function setupSwitcher(root, onChange) {
  const buttons = [...root.querySelectorAll('[data-switch]')];
  const panels = [...root.querySelectorAll('[data-panel]')];
  let current = Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
  const show = (index) => {
    current = (index + buttons.length) % buttons.length;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)));
    panels.forEach((p) => { p.hidden = Number(p.dataset.panel) !== current; });
    onChange?.(current);
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => show(i)));
  root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => show(current + Number(b.dataset.step))));
  return show;
}
