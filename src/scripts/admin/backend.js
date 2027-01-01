// Accès aux données de l'admin. Deux versions, mêmes fonctions :
// - Supabase (site configuré) ; - navigateur seul (démonstration).

import { DEMO_PREFIX, demoContent, isConfigured } from '../../lib/content.js';

const BUCKET = 'media';
const PAGE_SIZE = 1000; // nombre de lignes maximal par réponse de Supabase

const originalRows = async (table) => (await import('../../demo/contenus.json')).default[table];

/* ---------- Démonstration ---------- */
const demoBackend = () => {
  const store = (table, rows) => {
    try {
      localStorage.setItem(DEMO_PREFIX + table, JSON.stringify(rows));
    } catch {
      throw new Error('La mémoire de ce navigateur est pleine : retirez une image puis réessayez.');
    }
  };
  const list = async (table) => (table === 'contact_messages' || table === 'newsletter_subscribers' ? [] : demoContent(table));
  return {
    demo: true,
    list,
    async save(table, row, previous) {
      const rows = await list(table);
      const saved = { ...row, id: previous?.id ?? crypto.randomUUID() };
      store(table, previous ? rows.map((r) => (r.id === saved.id ? saved : r)) : [...rows, saved]);
      return saved;
    },
    async remove(table, row) {
      store(table, (await list(table)).filter((r) => r.id !== row.id));
    },
    async restore(table) {
      localStorage.removeItem(DEMO_PREFIX + table);
      return list(table);
    },
    logout: async () => {},
  };
};

/* ---------- Supabase ---------- */
function explain(error) {
  console.error(error);
  if (error.code === 'invalid_credentials') return 'Adresse e-mail ou mot de passe incorrect.';
  if (error.status === 429) return 'Trop de tentatives. Patientez quelques minutes.';
  if (error.code === '23514' || error.code === '22007') return 'Un champ est trop long ou mal rempli : rien n’a été enregistré.';
  if (['42501', 'PGRST116', 'PGRST301', 'PGRST303'].includes(error.code)) return 'Accès refusé : reconnectez-vous, ou vérifiez que ce compte est bien administrateur.';
  return 'La base de données n’a pas répondu comme prévu. Vérifiez votre connexion, puis réessayez.';
}

function unwrap({ data, error }) {
  if (error) throw new Error(explain(error));
  return data;
}

async function supabaseBackend() {
  const { createClient } = await import('@supabase/supabase-js');
  const client = createClient(import.meta.env.PUBLIC_SUPABASE_URL, import.meta.env.PUBLIC_SUPABASE_KEY);
  const files = client.storage.from(BUCKET);

  const isAdmin = async () => unwrap(await client.rpc('is_admin'));

  /** Envoie les nouvelles photos (encore en mémoire) et les remplace par leur adresse publique. */
  async function uploadImages(value) {
    if (Array.isArray(value)) return Promise.all(value.map(uploadImages));
    if (value && typeof value === 'object') {
      return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, item]) => [key, await uploadImages(item)])));
    }
    if (typeof value !== 'string' || !value.startsWith('data:image/')) return value;
    const path = `${crypto.randomUUID()}.jpg`;
    const blob = await (await fetch(value)).blob();
    unwrap(await files.upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
    return files.getPublicUrl(path).data.publicUrl;
  }

  /** Efface du stockage les photos qui ne sont plus utilisées. */
  const filesOf = (rows) => [...JSON.stringify(rows).matchAll(/\/object\/public\/media\/([\w-]+\.jpg)/g)].map((match) => match[1]);
  async function cleanFiles(before, after = []) {
    const kept = new Set(filesOf(after));
    const unused = filesOf(before).filter((path) => !kept.has(path));
    if (!unused.length) return;
    const { error } = await files.remove(unused);
    if (error) console.warn('Photo non effacée du stockage', error);
  }

  return {
    demo: false,

    async session() {
      const { data } = await client.auth.getSession();
      return Boolean(data.session) && isAdmin();
    },
    async login(email, password) {
      unwrap(await client.auth.signInWithPassword({ email, password }));
      if (await isAdmin()) return;
      await client.auth.signOut({ scope: 'local' });
      throw new Error('Ce compte existe, mais il n’est pas administrateur (voir GUIDE.md).');
    },
    logout: () => client.auth.signOut({ scope: 'local' }),

    async list(table) {
      const order = table === 'contact_messages' || table === 'newsletter_subscribers' ? ['created_at'] : ['position', 'created_at'];
      const rows = [];
      for (;;) {
        let query = client.from(table).select('*');
        for (const column of order) query = query.order(column);
        const page = unwrap(await query.order('id').range(rows.length, rows.length + PAGE_SIZE - 1));
        rows.push(...page);
        if (page.length < PAGE_SIZE) return rows;
      }
    },
    async save(table, row, previous) {
      const { id, created_at, ...values } = await uploadImages(row);
      if (values.published_on === '') values.published_on = null;
      const query = previous ? client.from(table).update(values).eq('id', previous.id) : client.from(table).insert(values);
      const saved = unwrap(await query.select().single());
      if (previous) await cleanFiles([previous], [saved]);
      return saved;
    },
    async remove(table, row) {
      unwrap(await client.from(table).delete().eq('id', row.id).select().single());
      await cleanFiles([row]);
    },
    /** Ajoute la liste d'origine avant d'effacer l'ancienne : une coupure ne vide jamais la page. */
    async restore(table, current) {
      const restored = unwrap(await client.from(table).insert(await originalRows(table)).select());
      unwrap(await client.from(table).delete().in('id', current.map((row) => row.id)));
      await cleanFiles(current);
      return restored.sort((a, b) => a.position - b.position);
    },
  };
}

export const openBackend = () => (isConfigured ? supabaseBackend() : demoBackend());
