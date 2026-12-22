-- Einmal im Supabase SQL Editor ausführen (alles markieren, "Run").
-- WICHTIG: In der letzten Zeile das Buch-Passwort ändern, bevor du ausführst.

create extension if not exists pgcrypto;

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  author text not null check (char_length(author) between 1 and 80),
  relation text check (char_length(relation) <= 80),
  chapter text not null check (char_length(chapter) <= 40),
  title text check (char_length(title) <= 120),
  body text check (char_length(body) <= 6000),
  year text check (char_length(year) <= 20),
  place text check (char_length(place) <= 80),
  media jsonb not null default '[]'::jsonb check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 8),
  hidden boolean not null default false,
  contact text check (char_length(contact) <= 120)
);
-- Für bereits angelegte Datenbanken:
alter table public.entries add column if not exists contact text check (char_length(contact) <= 120);

alter table public.entries enable row level security;

-- Rechte ausdrücklich setzen: Gäste dürfen nur eintragen, nicht lesen, ändern oder löschen.
grant usage on schema public to anon, authenticated;
revoke all on public.entries from anon, authenticated;
grant insert on public.entries to anon, authenticated;

drop policy if exists "Gaeste duerfen eintragen" on public.entries;
create policy "Gaeste duerfen eintragen" on public.entries
  for insert to anon, authenticated with check (hidden = false);

-- Niemand kann die Beiträge direkt lesen. Nur die Buch-Ansicht mit Passwort (Funktionen unten).
drop policy if exists "Sichtbare Beitraege lesen" on public.entries;

-- Passwort für die Buch-Ansicht. Niemand außer den Funktionen unten kann es lesen.
create table if not exists public.book_secret (token text not null);
alter table public.book_secret enable row level security;
revoke all on public.book_secret from anon, authenticated;

create or replace function public.book_entries(t text)
returns setof public.entries
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.book_secret s where s.token = t) then
    raise exception 'falsches Passwort';
  end if;
  return query select e.* from public.entries e order by e.created_at;
end $$;

create or replace function public.book_set_hidden(t text, eid uuid, h boolean)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.book_secret s where s.token = t) then
    raise exception 'falsches Passwort';
  end if;
  update public.entries set hidden = h where id = eid;
end $$;

revoke all on function public.book_entries(text) from public;
revoke all on function public.book_set_hidden(text, uuid, boolean) from public;
grant execute on function public.book_entries(text) to anon, authenticated;
grant execute on function public.book_set_hidden(text, uuid, boolean) to anon, authenticated;

-- Speicher für Fotos und Videos: jeder darf hochladen, niemand darf auflisten, löschen oder überschreiben.
-- Einzelne Dateien sind nur über ihre zufällige, nicht erratbare Adresse erreichbar (für Buch und Video-QR-Codes).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('erinnerungen', 'erinnerungen', true, 52428800, array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = true, file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Gaeste duerfen hochladen" on storage.objects;
create policy "Gaeste duerfen hochladen" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'erinnerungen');

-- >>> HIER DEIN BUCH-PASSWORT EINTRAGEN (mindestens 12 Zeichen, keine Leerzeichen) <<<
delete from public.book_secret;
insert into public.book_secret (token) values ('HIER-PASSWORT-AENDERN');
