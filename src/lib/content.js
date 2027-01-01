// Lecture des contenus modifiables (actualités, postes, voyages…) et envoi des formulaires.
//
// - Supabase configuré (.env) : lecture directe de l'API publique de la base.
// - Supabase non configuré : mode démonstration, contenus d'exemple + navigateur.

const url = import.meta.env.PUBLIC_SUPABASE_URL;
const key = import.meta.env.PUBLIC_SUPABASE_KEY;

export const isConfigured = Boolean(url && key);

export const DEMO_PREFIX = 'lb_demo_';
const CACHE_PREFIX = 'lb_cache_';

export async function demoContent(table) {
  const saved = localStorage.getItem(DEMO_PREFIX + table);
  if (saved) return JSON.parse(saved);
  const { default: contents } = await import('../demo/contenus.json');
  return contents[table].map((item, i) => ({ ...item, id: `demo-${i}` }));
}

function request(path, options = {}) {
  return fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: key, 'Content-Type': 'application/json', ...options.headers },
    signal: AbortSignal.timeout(10000),
  });
}

/** Renvoie les lignes d'une table, dans l'ordre d'affichage. */
export async function loadContent(table) {
  if (!import.meta.env.PUBLIC_SUPABASE_URL || !import.meta.env.PUBLIC_SUPABASE_KEY) return demoContent(table);
  try {
    const response = await request(`${table}?select=*&order=position.asc,created_at.asc`);
    if (!response.ok) throw new Error(`Supabase a répondu ${response.status}`);
    const rows = await response.json();
    try { localStorage.setItem(CACHE_PREFIX + table, JSON.stringify(rows)); } catch { /* stockage plein ou bloqué */ }
    return rows;
  } catch (error) {
    // Panne passagère : on montre la dernière version vue par ce visiteur.
    const cached = localStorage.getItem(CACHE_PREFIX + table);
    if (cached) return JSON.parse(cached);
    throw error;
  }
}

async function post(path, body) {
  if (!isConfigured) throw new Error('demo');
  const response = await request(path, { method: 'POST', body: JSON.stringify(body), headers: { Prefer: 'return=minimal' } });
  if (!response.ok) throw new Error(`Supabase a répondu ${response.status}`);
}

export const sendMessage = (message) => post('contact_messages', message);
export const subscribe = (email) => post('rpc/subscribe_newsletter', { address: email });

/** Message d'erreur à afficher quand un envoi échoue. */
export const sendError = (error) =>
  error.message === 'demo'
    ? 'Démonstration : rien n’est envoyé tant que Supabase n’est pas configuré.'
    : 'L’envoi a échoué. Merci de réessayer ou de nous appeler au +974 4496 0300.';
