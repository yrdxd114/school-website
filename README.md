# Site du Lycée Bonaparte de Doha

Site statique [Astro](https://astro.build), JavaScript sans framework, contenus modifiables dans [Supabase](https://supabase.com).
Pour la mise en ligne, suivre [GUIDE.md](GUIDE.md).

| Commande | Effet |
| --- | --- |
| `npm install` | Installe les dépendances (Node 22.12 ou plus) |
| `npm run dev` | Site de développement sur <http://localhost:4321> |
| `npm run build` | Construit le site dans `dist/` |
| `npm run preview` | Affiche le site construit |
| `npm run seed` | Régénère `supabase/seed.sql` depuis `src/demo/contenus.json` |

## Où modifier quoi

| Je veux changer… | Où |
| --- | --- |
| Postes, carnets, actualités, épisodes, professeurs, activités | Page `/admin/` |
| Coordonnées, liens externes, menu, statut officiel | `src/config/site.js` |
| Textes fixes (histoire, clubs, direction, inscriptions, destinations…) | `src/data/*.json` et `src/pages/*.astro` |
| Couleurs et polices | Début de `src/styles/base.css` |
| Images et PDF | `public/images/`, `public/documents/` |
| Champs de l'admin | `src/scripts/admin/resources.js` **et** `supabase/schema.sql` |

## Organisation

```
src/
  pages/       une page par fichier (+ clubs/, admin, 404)
  layouts/     structure commune : en-tête, pied de page, polices
  components/  blocs réutilisés
  styles/      base et mise en page communes, puis une feuille par page
  scripts/     interactions, un fichier par page (+ admin/)
  lib/         fonctions partagées : lecture des contenus, globe, dates
  data/        textes fixes
  demo/        contenus de départ, aussi utilisés sans base de données
supabase/      schéma, droits d'accès et contenus de départ
```

## Sécurité

Les droits sont appliqués par la base (Row Level Security), pas par la page `/admin/` : tout le monde lit les contenus, seuls les comptes de la table `admins` les modifient et lisent les messages. Les textes saisis sont affichés comme du texte, jamais comme du HTML.
