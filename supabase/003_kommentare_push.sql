-- =====================================================================
-- NOSKIP · Update 3: Kommentare und Push-Benachrichtigungen
-- Einmal komplett in den SQL Editor kopieren und auf "Run" klicken.
-- Man kann es gefahrlos nochmal ausführen.
-- =====================================================================

-- ---------- Kommentare unter Check-ins und Skips ----------
create table if not exists public.comments (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles(id) on delete cascade,  -- wem der Post gehört
  date        date not null,                                                   -- welcher Tag (Post)
  author_id   uuid not null references public.profiles(id) on delete cascade,  -- wer kommentiert
  text        text not null,
  created_at  timestamptz not null default now(),
  constraint comments_text_len check (char_length(text) between 1 and 300)
);
create index if not exists comments_post_idx on public.comments (owner_id, date);

revoke all on public.comments from anon;
grant select, insert, delete on public.comments to authenticated;
alter table public.comments enable row level security;

drop policy if exists "comments read"   on public.comments;
drop policy if exists "comments insert" on public.comments;
drop policy if exists "comments delete" on public.comments;
-- lesen: wer den Post sehen darf (Besitzer selbst und seine Freunde)
create policy "comments read" on public.comments for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_friend((select auth.uid()), owner_id));
-- schreiben: nur in eigenem Namen, nur unter eigenen Posts oder Posts von Freunden
create policy "comments insert" on public.comments for insert to authenticated
  with check (author_id = (select auth.uid()) and (owner_id = (select auth.uid()) or public.is_friend((select auth.uid()), owner_id)));
-- löschen: eigene Kommentare, oder alles unter dem eigenen Post
create policy "comments delete" on public.comments for delete to authenticated
  using (author_id = (select auth.uid()) or owner_id = (select auth.uid()));

-- ---------- Push-Abos (ein Eintrag pro Gerät/Browser) ----------
create table if not exists public.push_subs (
  endpoint    text primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subs (user_id);
revoke all on public.push_subs from anon, authenticated;
alter table public.push_subs enable row level security;
-- direkter Zugriff gesperrt, alles läuft über die Funktionen unten

-- merkt sich, wofür schon Push verschickt wurde (keine doppelten Nachrichten)
create table if not exists public.push_sent (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  kind        text not null,
  ref         text not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, kind, ref)
);
revoke all on public.push_sent from anon, authenticated;
alter table public.push_sent enable row level security;

create or replace function public.save_push_sub(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if p_endpoint !~ '^https://' or char_length(p_endpoint) > 1000 then raise exception 'bad endpoint'; end if;
  insert into public.push_subs (endpoint, user_id, p256dh, auth)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
end; $$;

create or replace function public.remove_push_sub(p_endpoint text)
returns void language sql security definer set search_path = '' as $$
  delete from public.push_subs where endpoint = p_endpoint and user_id = auth.uid();
$$;

create or replace function public.has_push_sub(p_endpoint text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.push_subs where endpoint = p_endpoint and user_id = auth.uid());
$$;

-- Geheimer Schlüssel: nur die Edge Function kennt ihn (gleicher Wert wie das Secret PUSH_KEY)
create table if not exists public.app_secrets (name text primary key, value text not null);
revoke all on public.app_secrets from anon, authenticated;
alter table public.app_secrets enable row level security;
-- ↓↓↓ Diesen Wert nicht ändern, er muss zum Secret PUSH_KEY der Edge Function passen ↓↓↓
insert into public.app_secrets (name, value) values ('push_key', '__PUSH_KEY__')
on conflict (name) do update set value = excluded.value;

-- Wer bekommt welche Nachricht? Aufgerufen von der Edge Function im Namen des Nutzers.
-- p_type 'log': p_ref = Datum eines eigenen Check-ins/Skips -> alle Freunde
-- p_type 'comment': p_ref = ID eines eigenen Kommentars -> Besitzer des Posts + andere Kommentierende
drop function if exists public.push_targets(text, text);
create or replace function public.push_targets(p_type text, p_ref text, p_key text)
returns table (endpoint text, p256dh text, auth text, title text, body text, url text)
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  my_name text;
  l public.logs;
  c public.comments;
  msg text;
begin
  if me is null then return; end if;
  if p_key is null or p_key <> (select value from public.app_secrets where name = 'push_key') then raise exception 'forbidden'; end if;
  select coalesce(nullif(p.name, ''), p.username) into my_name from public.profiles p where p.id = me;

  if p_type = 'log' then
    select * into l from public.logs where user_id = me and date = p_ref::date;
    if not found then return; end if;
    -- pro Tag und Status nur einmal
    insert into public.push_sent (user_id, kind, ref) values (me, 'log', p_ref || ':' || l.status) on conflict do nothing;
    if not found then return; end if;
    if l.status = 'done' then
      msg := my_name || ' hat gerade trainiert: ' || coalesce(nullif(l.title, ''), 'Training') || ' 💪';
    else
      msg := my_name || ' hat geskippt: ' || case l.reason
        when 'sick' then 'Krank' when 'injured' then 'Verletzt' when 'work' then 'Arbeit / Schule'
        when 'family' then 'Familie / Privat' when 'travel' then 'Unterwegs' when 'lazy' then 'Keine Lust 👀'
        else 'Sonstiges' end;
    end if;
    return query
      select s.endpoint, s.p256dh, s.auth, 'NOSKIP'::text, msg, './#feed'::text
      from public.push_subs s
      where s.user_id <> me and public.is_friend(me, s.user_id);

  elsif p_type = 'comment' then
    select * into c from public.comments where id = p_ref::uuid and author_id = me;
    if not found then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'comment', p_ref) on conflict do nothing;
    if not found then return; end if;
    msg := my_name || ': ' || left(c.text, 120);
    return query
      select s.endpoint, s.p256dh, s.auth, 'Neuer Kommentar'::text, msg, './#feed'::text
      from public.push_subs s
      where s.user_id <> me
        and (s.user_id = c.owner_id
             or s.user_id in (select x.author_id from public.comments x where x.owner_id = c.owner_id and x.date = c.date))
        and (s.user_id = c.owner_id or public.is_friend(s.user_id, c.owner_id));
  end if;
end; $$;

-- abgelaufene Abos aufräumen (meldet die Edge Function)
drop function if exists public.push_gone(text[]);
create or replace function public.push_gone(p_endpoints text[], p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_key is null or p_key <> (select value from public.app_secrets where name = 'push_key') then raise exception 'forbidden'; end if;
  delete from public.push_subs where endpoint = any(p_endpoints);
end; $$;

revoke all on function public.save_push_sub(text, text, text) from public, anon;
revoke all on function public.remove_push_sub(text) from public, anon;
revoke all on function public.has_push_sub(text) from public, anon;
revoke all on function public.push_targets(text, text, text) from public, anon;
revoke all on function public.push_gone(text[], text) from public, anon;
grant execute on function public.save_push_sub(text, text, text) to authenticated;
grant execute on function public.remove_push_sub(text) to authenticated;
grant execute on function public.has_push_sub(text) to authenticated;
grant execute on function public.push_targets(text, text, text) to authenticated;
grant execute on function public.push_gone(text[], text) to authenticated;

-- Fertig. Wenn unten "Success. No rows returned" steht, hat alles geklappt.
