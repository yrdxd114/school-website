// Crée seed.sql (contenus de départ) à partir de src/demo/contenus.json : npm run seed
import { readFile, writeFile } from 'node:fs/promises';

const contents = JSON.parse(await readFile(new URL('../src/demo/contenus.json', import.meta.url), 'utf8'));
const quote = (text) => `'${text.replaceAll("'", "''")}'`;

const parts = Object.entries(contents).map(([table, rows]) => {
  const columns = [...new Set(rows.flatMap(Object.keys))].join(', ');
  const json = `[\n${rows.map((row) => JSON.stringify(row)).join(',\n')}\n]`;
  return `insert into public.${table} (${columns})
select ${columns} from jsonb_populate_recordset(null::public.${table}, ${quote(json)})
where not exists (select 1 from public.${table});
`;
});

await writeFile(
  new URL('./seed.sql', import.meta.url),
  `-- Contenus de départ du site. À lancer une fois, après schema.sql.
-- Une table qui contient déjà des lignes n'est pas modifiée.
-- Fichier généré par « npm run seed » : ne pas le modifier à la main.

${parts.join('\n')}`,
);
console.log('supabase/seed.sql est à jour.');
