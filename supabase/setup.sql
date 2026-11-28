-- =====================================================================
-- NOSKIP · Datenbank-Setup für Supabase
-- Einmal komplett in den SQL Editor kopieren und auf "Run" klicken.
-- Man kann es gefahrlos nochmal ausführen.
-- =====================================================================

-- ---------- Tabellen ----------

-- Öffentliche Spielerkarte: sieht jeder eingeloggte Nutzer (für Suche & Rangliste)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null,
  name        text not null,
  bio         text not null default '',
  avatar_url  text not null default '',
  avatar_hue  int  not null default 0,
  goal        text not null default 'fit',
  goal_text   text not null default '',
  stats       jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9._]{3,20}$'),
  constraint profiles_name_len check (char_length(name) between 1 and 30),
  constraint profiles_bio_len check (char_length(bio) <= 140),
  constraint profiles_goal_text_len check (char_length(goal_text) <= 30)
);
create unique index if not exists profiles_username_key on public.profiles (lower(username));

-- Private Details: Körper, Gewichte, Plan, Verlauf. Nur für dich und deine Freunde.
create table if not exists public.details (
  id          uuid primary key references public.profiles(id) on delete cascade,
  body        jsonb not null default '{}'::jsonb,
  lifts       jsonb not null default '{}'::jsonb,
  run5k       jsonb,
  plan        jsonb not null default '{}'::jsonb,
  plan_name   text  not null default '',
  hist        jsonb not null default '{}'::jsonb,
  weights     jsonb not null default '[]'::jsonb,
  ovr_hist    jsonb not null default '[]'::jsonb,
  baseline    jsonb not null default '{}'::jsonb,
  created     date  not null default current_date,
  updated_at  timestamptz not null default now(),
  constraint details_plan_name_len check (char_length(plan_name) <= 40)
);

-- Wer wen geaddet hat. Freunde = beide Richtungen vorhanden.
create table if not exists public.follows (
  follower    uuid not null references public.profiles(id) on delete cascade,
  followee    uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower, followee),
  constraint follows_not_self check (follower <> followee)
);
create index if not exists follows_followee_idx on public.follows (followee);

-- Ein Eintrag pro Person und Tag: Check-in oder Skip
create table if not exists public.logs (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  date        date not null,
  status      text not null,
  title       text not null default '',
  reason      text,
  note        text not null default '',
  items       jsonb not null default '[]'::jsonb,
  km          numeric,
  min         numeric,
  photo_path  text,
  challenge   text,
  verified    boolean not null default false,
  prs         jsonb not null default '[]'::jsonb,
  ovr         int,
  ovr_before  int,
  created_at  timestamptz not null default now(),
  primary key (user_id, date),
  constraint logs_status check (status in ('done', 'skip')),
  constraint logs_title_len check (char_length(title) <= 40),
  constraint logs_note_len check (char_length(note) <= 300)
);
create index if not exists logs_date_idx on public.logs (date desc);

-- 🔥-Hypes auf Posts von Freunden
create table if not exists public.hypes (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  date        date not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, owner_id, date),
  constraint hypes_not_self check (user_id <> owner_id)
);
create index if not exists hypes_owner_idx on public.hypes (owner_id, date);

-- ---------- Freundschaft prüfen ----------
create or replace function public.is_friend(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.follows where follower = a and followee = b)
     and exists (select 1 from public.follows where follower = b and followee = a);
$$;
revoke all on function public.is_friend(uuid, uuid) from public, anon;
grant execute on function public.is_friend(uuid, uuid) to authenticated;

-- ---------- Zugriff: nur eingeloggte Nutzer, nie anonym ----------
revoke all on public.profiles, public.details, public.follows, public.logs, public.hypes from anon;
grant select, insert, update, delete on public.profiles, public.details, public.follows, public.logs, public.hypes to authenticated;

alter table public.profiles enable row level security;
alter table public.details  enable row level security;
alter table public.follows  enable row level security;
alter table public.logs     enable row level security;
alter table public.hypes    enable row level security;

-- profiles: alle Eingeloggten lesen, jeder schreibt nur sein eigenes
drop policy if exists "profiles read"   on public.profiles;
drop policy if exists "profiles insert" on public.profiles;
drop policy if exists "profiles update" on public.profiles;
drop policy if exists "profiles delete" on public.profiles;
create policy "profiles read"   on public.profiles for select to authenticated using (true);
create policy "profiles insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles delete" on public.profiles for delete to authenticated using (id = (select auth.uid()));

-- details: du selbst und deine Freunde lesen, nur du schreibst
drop policy if exists "details read"   on public.details;
drop policy if exists "details insert" on public.details;
drop policy if exists "details update" on public.details;
drop policy if exists "details delete" on public.details;
create policy "details read"   on public.details for select to authenticated using (id = (select auth.uid()) or public.is_friend((select auth.uid()), id));
create policy "details insert" on public.details for insert to authenticated with check (id = (select auth.uid()));
create policy "details update" on public.details for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "details delete" on public.details for delete to authenticated using (id = (select auth.uid()));

-- follows: du siehst nur Beziehungen, an denen du beteiligt bist.
-- Adden geht nur in deinem Namen; löschen darfst du beide Richtungen (Anfrage ablehnen, Freund entfernen).
drop policy if exists "follows read"   on public.follows;
drop policy if exists "follows insert" on public.follows;
drop policy if exists "follows delete" on public.follows;
create policy "follows read"   on public.follows for select to authenticated using ((select auth.uid()) in (follower, followee));
create policy "follows insert" on public.follows for insert to authenticated with check (follower = (select auth.uid()));
create policy "follows delete" on public.follows for delete to authenticated using ((select auth.uid()) in (follower, followee));

-- logs: du selbst und deine Freunde lesen, nur du schreibst
drop policy if exists "logs read"   on public.logs;
drop policy if exists "logs insert" on public.logs;
drop policy if exists "logs update" on public.logs;
drop policy if exists "logs delete" on public.logs;
create policy "logs read"   on public.logs for select to authenticated using (user_id = (select auth.uid()) or public.is_friend((select auth.uid()), user_id));
create policy "logs insert" on public.logs for insert to authenticated with check (user_id = (select auth.uid()));
create policy "logs update" on public.logs for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "logs delete" on public.logs for delete to authenticated using (user_id = (select auth.uid()));

-- hypes: sichtbar für Beteiligte und Freunde des Posters; hypen nur bei Freunden
drop policy if exists "hypes read"   on public.hypes;
drop policy if exists "hypes insert" on public.hypes;
drop policy if exists "hypes delete" on public.hypes;
create policy "hypes read"   on public.hypes for select to authenticated using (user_id = (select auth.uid()) or owner_id = (select auth.uid()) or public.is_friend((select auth.uid()), owner_id));
create policy "hypes insert" on public.hypes for insert to authenticated with check (user_id = (select auth.uid()) and public.is_friend((select auth.uid()), owner_id));
create policy "hypes delete" on public.hypes for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- Fotos ----------
-- avatars: Profilbilder, öffentlich lesbar. proofs: Beweisfotos, nur für dich und Freunde.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg', 'image/png', 'image/webp']),
       ('proofs',  'proofs',  false, 2097152, array['image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars upload own" on storage.objects;
drop policy if exists "avatars delete own" on storage.objects;
drop policy if exists "proofs upload own"  on storage.objects;
drop policy if exists "proofs read"        on storage.objects;
drop policy if exists "proofs delete own"  on storage.objects;
create policy "avatars upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "proofs upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "proofs read" on storage.objects for select to authenticated
  using (bucket_id = 'proofs' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.is_friend((select auth.uid()), ((storage.foldername(name))[1])::uuid)
  ));
create policy "proofs delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- Konto löschen ----------
-- Löscht das eigene Konto. Profil, Pläne, Check-ins, Hypes und Freundschaften
-- verschwinden automatisch mit (on delete cascade).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Damit die App beim Löschen die eigenen Profilbilder findet
drop policy if exists "avatars read own" on storage.objects;
create policy "avatars read own" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Fertig. Wenn unten "Success. No rows returned" steht, hat alles geklappt.
