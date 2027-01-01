// Description de chaque rubrique de l'admin : table, textes et champs du formulaire.
// Pour ajouter un champ : une ligne ici + une colonne dans supabase/schema.sql.

import icons from '../../data/icones.json';
import { familles } from '../../data/academie.json';
import { formatDate } from '../../lib/format.js';

const today = () => new Date().toISOString().slice(0, 10);

export const resources = [
  {
    table: 'jobs', tab: 'Recrutement', heading: () => 'Postes publiés', form: 'Modifier le poste',
    add: '+ Ajouter un poste', remove: 'Supprimer ce poste', empty: 'Aucun poste. Ajoutez-en un pour commencer.',
    page: ['Voir la page publique', '/recrutement/'],
    title: (r) => r.title, detail: (r) => `${r.openings} poste(s) · ${r.contract}`,
    blank: () => ({ title: 'Nouveau poste', openings: '1', contract: 'CDD', deadline: '', description_url: '', apply_url: '' }),
    fields: [
      { key: 'title', label: 'Intitulé du poste', required: true },
      { key: 'openings', label: 'Nombre de postes', max: 20 },
      { key: 'contract', label: 'Type de contrat', max: 60 },
      { key: 'deadline', label: 'Date limite pour postuler', max: 60 },
      { key: 'description_url', label: 'Lien de la fiche de poste', type: 'url' },
      { key: 'apply_url', label: 'Lien pour postuler', type: 'url' },
    ],
  },
  {
    table: 'albums', tab: 'Carnets de voyage', heading: () => 'Carnets de voyage', form: 'Modifier le carnet',
    add: '+ Ajouter un carnet', remove: 'Supprimer ce carnet', empty: 'Aucun carnet. Ajoutez-en un pour commencer.',
    page: ['Voir les voyages scolaires', '/vie-au-lycee/#voyages'],
    title: (r) => r.title, detail: (r) => `${r.year} · ${r.theme}`,
    blank: () => ({ title: 'Nouveau carnet', place: '', group_name: '', theme: '', year: today().slice(0, 4), description: '', illustration: 0, cover: '' }),
    fields: [
      { key: 'title', label: 'Destination (titre)', required: true },
      { key: 'place', label: 'Lieu' },
      { key: 'group_name', label: 'Groupe' },
      { key: 'theme', label: 'Thème du voyage' },
      { key: 'year', label: 'Année', required: true, max: 4, pattern: /^\d{4}$/, hint: 'L’année doit comporter 4 chiffres, par exemple 2026.' },
      { key: 'description', label: 'Description', type: 'text', rows: 4 },
      { key: 'illustration', label: 'Illustration de couverture', type: 'illustration' },
      { key: 'cover', type: 'image', button: '+ Ajouter une illustration de couverture', removeLabel: 'Retirer l’illustration importée', crop: { width: 700, height: 700, quality: 0.8 } },
    ],
  },
  {
    table: 'news', tab: 'Actualités', compact: true, limit: 6, heading: (n) => `Actualités (${n}/6)`,
    limitText: '6 actualités maximum en même temps : supprimez-en une pour en ajouter une nouvelle.',
    add: '+ Ajouter une actualité', remove: 'Supprimer cette actualité', empty: 'Aucune actualité. Ajoutez-en une pour commencer.',
    page: ['Voir l’accueil', '/#nouvelles'],
    title: (r) => r.title,
    blank: () => ({ title: 'Nouvelle actualité', summary: '', body: '', link: '', link_label: 'Lire la suite', image: '/images/eleves-terrain.webp' }),
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'summary', label: 'Description (premier clic)', type: 'text', rows: 3, max: 1000 },
      { key: 'body', label: 'Article complet (second clic)', type: 'text', rows: 7, max: 10000 },
      [
        { key: 'link', label: 'Lien (adresse web, ou page du site : /recrutement/)', type: 'url', placeholder: 'https://…', grow: 2 },
        { key: 'link_label', label: 'Texte du lien', max: 60 },
      ],
      { key: 'image', type: 'image', wide: true, button: 'Changer la vignette', crop: { width: 800, height: 500, quality: 0.8 } },
    ],
  },
  {
    table: 'episodes', tab: 'Club Média', compact: true, heading: (n) => `Club Média (${n} épisodes)`,
    add: '+ Ajouter un épisode', remove: 'Supprimer cet épisode', empty: 'Aucun épisode. Ajoutez-en un pour commencer.', restore: 'Rétablir le catalogue vérifié',
    page: ['Voir la page du club', '/clubs/media/'],
    title: (r) => r.title, detail: (r) => formatDate(r.published_on),
    blank: () => ({ title: 'Nouvel épisode', published_on: today(), duration: '', spotify_url: '', cover: '', description: '' }),
    fields: [
      { key: 'title', label: 'Titre de l’épisode', required: true },
      [
        { key: 'published_on', label: 'Date', type: 'date' },
        { key: 'duration', label: 'Durée (minutes:secondes)', placeholder: '10:34', max: 10, pattern: /^\d+(:\d{1,2})?$/, hint: 'La durée s’écrit minutes:secondes, par exemple 10:34.' },
      ],
      { key: 'spotify_url', label: 'Lien Spotify de l’épisode', type: 'url', placeholder: 'https://open.spotify.com/episode/…', pattern: /episode\/[A-Za-z0-9]{22}/, hint: 'Le lien Spotify doit être celui d’un épisode : https://open.spotify.com/episode/…' },
      { key: 'cover', label: 'Adresse de la pochette (https://…)', type: 'url', placeholder: 'https://…' },
      { key: 'description', label: 'Description (facultatif)', type: 'text', rows: 5 },
    ],
  },
  {
    table: 'disciplines', tab: 'Équipe pédagogique', compact: true, dense: true, keepOne: true, heading: (n) => `Disciplines de la roue (${n})`,
    add: '+ Ajouter une discipline', remove: 'Supprimer cette discipline', empty: 'Aucune discipline. Ajoutez-en une pour commencer.', restore: 'Rétablir l’équipe d’origine',
    page: ['Voir la roue sur la page Personnel', '/personnel/#professeurs'],
    title: (r) => r.name, detail: (r) => `${r.people.length} prof.`,
    blank: () => ({ name: 'Nouvelle discipline', short_name: 'Nouv.', people: [] }),
    fields: [
      [
        { key: 'name', label: 'Nom de la discipline', required: true, max: 80, grow: 2 },
        { key: 'short_name', label: 'Libellé sur la roue', required: true, max: 20 },
      ],
      { key: 'people', type: 'people' },
    ],
  },
  {
    table: 'activities', tab: 'Académie Bonaparte', compact: true, dense: true, keepOne: true, heading: (n) => `Activités de l’Académie (${n})`,
    add: '+ Ajouter une activité', remove: 'Supprimer cette activité', empty: 'Aucune activité. Ajoutez-en une pour commencer.', restore: 'Rétablir la liste d’origine',
    page: ['Voir la page Académie', '/academie/'],
    title: (r) => r.name, detail: (r) => r.category,
    blank: () => ({ name: 'Nouvelle activité', category: familles[0], icon: 'foot', schedule: '', coaches: '', location: '', price: '', note: '' }),
    fields: [
      { key: 'name', label: 'Nom de l’activité', required: true, max: 80 },
      { key: 'category', label: 'Famille', type: 'choice', options: familles.map((f) => [f, f]) },
      { key: 'icon', label: 'Icône', type: 'choice', options: Object.entries(icons).map(([key, icon]) => [key, icon.libelle]) },
      { key: 'schedule', label: 'Jours, horaires et classes (une ligne par créneau)', type: 'text', rows: 7 },
      { key: 'coaches', label: 'Coachs', type: 'text', rows: 2, max: 500 },
      { key: 'location', label: 'Lieu', type: 'text', rows: 1, max: 300 },
      { key: 'price', label: 'Tarif', type: 'text', rows: 2, max: 500 },
      { key: 'note', label: 'Note (facultatif)', type: 'text', rows: 2, max: 1000 },
    ],
  },
];

/** Longueur maximale d'un champ (les mêmes limites existent dans supabase/schema.sql). */
export const maxLength = (field) => field.max ?? { url: 500, text: 3000 }[field.type] ?? 160;
