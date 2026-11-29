-- =====================================================================
-- NOSKIP · Update 4: Antworten auf Kommentare, Kommentar-Likes,
--                    Push für Hypes, Likes und Freundschaftsanfragen
-- Einmal komplett in den SQL Editor kopieren und auf "Run" klicken.
-- Man kann es gefahrlos nochmal ausführen. Setzt Update 3 voraus.
-- =====================================================================

-- ---------- Antworten ----------
-- parent_id: der oberste Kommentar des Threads (nur eine Ebene, wie bei Insta)
-- reply_to:  wem direkt geantwortet wurde (für "@name" und Benachrichtigung)
alter table public.comments add column if not exists parent_id uuid references public.comments(id) on delete cascade;
alter table public.comments add column if not exists reply_to  uuid references public.profiles(id) on delete set null;
create index if not exists comments_parent_idx on public.comments (parent_id);
create index if not exists comments_reply_idx  on public.comments (reply_to);

-- Der Client schickt als parent_id den Kommentar, auf den er antwortet.
-- Hier wird daraus der Thread-Anfang und der Empfänger gemacht und geprüft,
-- dass alles zum selben Beitrag gehört.
create or replace function public.comments_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.comments;
begin
  new.reply_to := null;
  if new.parent_id is not null then
    select * into p from public.comments where id = new.parent_id;
    if not found or p.owner_id <> new.owner_id or p.date <> new.date then
      raise exception 'bad parent';
    end if;
    new.reply_to  := p.author_id;
    new.parent_id := coalesce(p.parent_id, p.id);
  end if;
  new.created_at := now();
  return new;
end; $$;
drop trigger if exists comments_before_insert on public.comments;
create trigger comments_before_insert before insert on public.comments
  for each row execute function public.comments_before_insert();

-- ---------- Likes auf Kommentare ----------
create table if not exists public.comment_likes (
  user_id         uuid not null references public.profiles(id) on delete cascade,
  comment_id      uuid not null references public.comments(id) on delete cascade,
  owner_id        uuid not null references public.profiles(id) on delete cascade,  -- wird automatisch gesetzt
  date            date not null,                                                   -- wird automatisch gesetzt
  comment_author  uuid not null references public.profiles(id) on delete cascade,  -- wird automatisch gesetzt
  created_at      timestamptz not null default now(),
  primary key (user_id, comment_id)
);
create index if not exists comment_likes_owner_idx  on public.comment_likes (owner_id, date);
create index if not exists comment_likes_author_idx on public.comment_likes (comment_author);

create or replace function public.comment_likes_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare c public.comments;
begin
  select * into c from public.comments where id = new.comment_id;
  if not found then raise exception 'no comment'; end if;
  new.owner_id := c.owner_id; new.date := c.date; new.comment_author := c.author_id; new.created_at := now();
  return new;
end; $$;
drop trigger if exists comment_likes_before_insert on public.comment_likes;
create trigger comment_likes_before_insert before insert on public.comment_likes
  for each row execute function public.comment_likes_before_insert();

revoke all on public.comment_likes from anon;
grant select, insert, delete on public.comment_likes to authenticated;
alter table public.comment_likes enable row level security;
drop policy if exists "clikes read"   on public.comment_likes;
drop policy if exists "clikes insert" on public.comment_likes;
drop policy if exists "clikes delete" on public.comment_likes;
-- sehen: wer den Beitrag sehen darf
create policy "clikes read" on public.comment_likes for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_friend((select auth.uid()), owner_id));
-- liken: nur in eigenem Namen und nur, wenn man den Beitrag sehen darf
create policy "clikes insert" on public.comment_likes for insert to authenticated
  with check (user_id = (select auth.uid()) and (owner_id = (select auth.uid()) or public.is_friend((select auth.uid()), owner_id)));
create policy "clikes delete" on public.comment_likes for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- Push: wer bekommt welche Nachricht ----------
-- 'log'     p_ref = Datum eines eigenen Check-ins/Skips   -> alle Freunde
-- 'comment' p_ref = ID eines eigenen Kommentars           -> Besitzer des Beitrags + wem geantwortet wurde
-- 'hype'    p_ref = "<besitzer-id>|<datum>" eigener Hype  -> Besitzer des Beitrags
-- 'clike'   p_ref = ID eines gelikten Kommentars          -> Autor des Kommentars
-- 'follow'  p_ref = ID der Person, die man geaddet hat    -> diese Person (Anfrage oder angenommen)
create or replace function public.push_targets(p_type text, p_ref text, p_key text)
returns table (endpoint text, p256dh text, auth text, title text, body text, url text)
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  my_name text;
  l public.logs;
  c public.comments;
  target uuid;
  d date;
  msg text;
  ttl text;
begin
  if me is null then return; end if;
  if p_key is null or p_key <> (select value from public.app_secrets where name = 'push_key') then raise exception 'forbidden'; end if;
  select coalesce(nullif(p.name, ''), p.username) into my_name from public.profiles p where p.id = me;

  if p_type = 'log' then
    select * into l from public.logs where user_id = me and date = p_ref::date;
    if not found then return; end if;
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
    return query
      select s.endpoint, s.p256dh, s.auth,
             (case when s.user_id = c.reply_to then my_name || ' hat dir geantwortet'
                   else my_name || ' hat deinen Beitrag kommentiert' end)::text,
             left(c.text, 140)::text, './#notif'::text
      from public.push_subs s
      where s.user_id <> me
        and (s.user_id = c.owner_id
             or (s.user_id = c.reply_to and public.is_friend(s.user_id, c.owner_id)));

  elsif p_type = 'hype' then
    begin
      target := split_part(p_ref, '|', 1)::uuid; d := split_part(p_ref, '|', 2)::date;
    exception when others then return; end;
    if not exists (select 1 from public.hypes h where h.user_id = me and h.owner_id = target and h.date = d) then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'hype', p_ref) on conflict do nothing;
    if not found then return; end if;
    return query
      select s.endpoint, s.p256dh, s.auth, 'NOSKIP'::text, (my_name || ' hat deinen Beitrag gehypt 🔥')::text, './#notif'::text
      from public.push_subs s where s.user_id = target and target <> me;

  elsif p_type = 'clike' then
    select x.* into c from public.comments x
      join public.comment_likes k on k.comment_id = x.id and k.user_id = me
      where x.id = p_ref::uuid;
    if not found or c.author_id = me then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'clike', p_ref) on conflict do nothing;
    if not found then return; end if;
    return query
      select s.endpoint, s.p256dh, s.auth, (my_name || ' gefällt dein Kommentar ❤️')::text, left(c.text, 140)::text, './#notif'::text
      from public.push_subs s where s.user_id = c.author_id;

  elsif p_type = 'follow' then
    begin target := p_ref::uuid; exception when others then return; end;
    if not exists (select 1 from public.follows f where f.follower = me and f.followee = target) then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'follow', p_ref) on conflict do nothing;
    if not found then return; end if;
    if exists (select 1 from public.follows f where f.follower = target and f.followee = me) then
      ttl := 'Anfrage angenommen'; msg := my_name || ' hat deine Freundschaftsanfrage angenommen 🤝';
    else
      ttl := 'Neue Freundschaftsanfrage'; msg := my_name || ' will dich adden';
    end if;
    return query
      select s.endpoint, s.p256dh, s.auth, ttl, msg, './#notif'::text
      from public.push_subs s where s.user_id = target;
  end if;
end; $$;

revoke all on function public.push_targets(text, text, text) from public, anon;
grant execute on function public.push_targets(text, text, text) to authenticated;

-- Fertig. Wenn unten "Success. No rows returned" steht, hat alles geklappt.
