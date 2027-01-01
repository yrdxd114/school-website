-- Base de données du site du Lycée Bonaparte (Supabase).
-- À coller dans Supabase › SQL Editor, puis « Run ». Peut être relancé sans risque :
-- aucune donnée n'est effacée.

-- ============ 1. Administrateurs ============
-- Avoir un compte ne suffit pas : seuls les comptes listés ici peuvent modifier le site.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- ============ 2. Contenus du site ============
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 160),
  openings text not null default '1' check (char_length(openings) <= 20),
  contract text not null default '' check (char_length(contract) <= 60),
  deadline text not null default '' check (char_length(deadline) <= 60),
  description_url text not null default '' check (char_length(description_url) <= 500),
  apply_url text not null default '' check (char_length(apply_url) <= 500)
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 1000),
  body text not null default '' check (char_length(body) <= 10000),
  link text not null default '' check (char_length(link) <= 500),
  link_label text not null default '' check (char_length(link_label) <= 60),
  image text not null default '' check (char_length(image) <= 500)
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 160),
  place text not null default '' check (char_length(place) <= 160),
  group_name text not null default '' check (char_length(group_name) <= 160),
  theme text not null default '' check (char_length(theme) <= 160),
  year text not null check (year ~ '^[0-9]{4}$'),
  description text not null default '' check (char_length(description) <= 3000),
  illustration smallint not null default 0 check (illustration between 0 and 5),
  cover text not null default '' check (char_length(cover) <= 500)
);

create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 160),
  published_on date,
  duration text not null default '' check (char_length(duration) <= 10),
  spotify_url text not null default '' check (char_length(spotify_url) <= 500),
  cover text not null default '' check (char_length(cover) <= 500),
  description text not null default '' check (char_length(description) <= 3000)
);

create table if not exists public.disciplines (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  short_name text not null check (char_length(short_name) between 1 and 20),
  -- Liste de professeurs : [{ "name", "coord", "linkedin", "photo" }]
  people jsonb not null default '[]' check (jsonb_typeof(people) = 'array' and char_length(people::text) <= 100000)
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('Sport', 'Arts', 'Technologie', 'Culture', 'Musique')),
  icon text not null default 'foot' check (char_length(icon) <= 20),
  schedule text not null default '' check (char_length(schedule) <= 3000),
  coaches text not null default '' check (char_length(coaches) <= 500),
  location text not null default '' check (char_length(location) <= 300),
  price text not null default '' check (char_length(price) <= 500),
  note text not null default '' check (char_length(note) <= 1000)
);

-- ============ 3. Envois des visiteurs ============
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 1 and 5000)
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

-- Inscription sans révéler si une adresse est déjà abonnée.
create or replace function public.subscribe_newsletter(address text) returns void
language sql security definer set search_path = ''
as $$
  insert into public.newsletter_subscribers (email) values (lower(trim(address)))
  on conflict (email) do nothing
$$;

-- ============ 4. Droits d'accès ============
revoke all on public.admins, public.jobs, public.news, public.albums, public.episodes, public.disciplines,
  public.activities, public.contact_messages, public.newsletter_subscribers from anon, authenticated;
revoke all on function public.is_admin(), public.subscribe_newsletter(text) from public, anon, authenticated;

grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin(), public.subscribe_newsletter(text) to anon, authenticated;
grant insert (name, email, message) on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages, public.newsletter_subscribers to authenticated;

alter table public.admins enable row level security; -- aucune règle : invisible depuis le site
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Envoi par tous" on public.contact_messages;
create policy "Envoi par tous" on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists "Lecture admin" on public.contact_messages;
create policy "Lecture admin" on public.contact_messages for select to authenticated using ((select public.is_admin()));
drop policy if exists "Suppression admin" on public.contact_messages;
create policy "Suppression admin" on public.contact_messages for delete to authenticated using ((select public.is_admin()));

drop policy if exists "Lecture admin" on public.newsletter_subscribers;
create policy "Lecture admin" on public.newsletter_subscribers for select to authenticated using ((select public.is_admin()));
drop policy if exists "Suppression admin" on public.newsletter_subscribers;
create policy "Suppression admin" on public.newsletter_subscribers for delete to authenticated using ((select public.is_admin()));

-- Contenus : lecture pour tous, modification pour les administrateurs seulement.
do $$
declare
  content_table text;
begin
  foreach content_table in array array['jobs', 'news', 'albums', 'episodes', 'disciplines', 'activities'] loop
    execute format('grant select on public.%I to anon, authenticated', content_table);
    execute format('grant insert, update, delete on public.%I to authenticated', content_table);
    execute format('alter table public.%I enable row level security', content_table);
    execute format('drop policy if exists "Lecture publique" on public.%I', content_table);
    execute format('create policy "Lecture publique" on public.%I for select to anon, authenticated using (true)', content_table);
    execute format('drop policy if exists "Ajout admin" on public.%I', content_table);
    execute format('create policy "Ajout admin" on public.%I for insert to authenticated with check ((select public.is_admin()))', content_table);
    execute format('drop policy if exists "Modification admin" on public.%I', content_table);
    execute format('create policy "Modification admin" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', content_table);
    execute format('drop policy if exists "Suppression admin" on public.%I', content_table);
    execute format('create policy "Suppression admin" on public.%I for delete to authenticated using ((select public.is_admin()))', content_table);
  end loop;
end $$;

-- ============ 5. Photos ============
-- Espace de stockage public en lecture ; 2 Mo par image, JPEG uniquement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 2097152, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Photos : lecture admin" on storage.objects;
create policy "Photos : lecture admin" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "Photos : ajout admin" on storage.objects;
create policy "Photos : ajout admin" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "Photos : suppression admin" on storage.objects;
create policy "Photos : suppression admin" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
