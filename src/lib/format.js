// Mise en forme des dates et des durées des épisodes.

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 2026-10-01 » → « 1er octobre 2026 » */
export function formatDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  const month = match && MONTHS[Number(match[2]) - 1];
  if (!month) return 'Date non renseignée';
  const day = Number(match[3]);
  return `${day === 1 ? '1er' : day} ${month} ${match[1]}`;
}

/** « 10:34 » → « 10 min 34 s » */
export function formatDuration(text) {
  const match = /^(\d+)(?::(\d{1,2}))?$/.exec(String(text ?? '').trim());
  if (!match) return 'Durée non renseignée';
  return `${match[1]} min ${(match[2] ?? '0').padStart(2, '0')} s`;
}
