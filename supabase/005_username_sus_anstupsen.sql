-- =====================================================================
-- NOSKIP · Update 5: Username-Filter, Sus-Knopf mit Nachweis, Anstupsen
-- Setzt Update 3 und 4 voraus. Gefahrlos mehrfach ausführbar.
-- =====================================================================

-- ---------- Username-Filter ----------
-- Vereinheitlicht Schreibweisen: n3g3r -> neger, h.u.r.e -> hure, baaastard -> bastard
create or replace function public.norm_name(t text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(
    translate(replace(lower(coalesce(t, '')), 'ß', 'ss'),
      'äöüàáâèéêìíîòóôùúû0134578@$!', 'aouaaaeeeiiiooouuuoieastbasi'),
    '[^a-z]', '', 'g'), '(.)\1+', '\1', 'g')
$$;

-- true = Name ist nicht erlaubt
create or replace function public.name_blocked(t text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  n text := public.norm_name(t);
  tok text;
  -- irgendwo im Namen verboten
  bad text[] := array['nigger','nigga','niger','neger','negar','nigah','hurensohn','hurenson','hurenkind','hure','fotze','fotz',
    'bastard','basstard','wichser','wixer','wichs','arschloch','arschgesicht','misgeburt','mongo','spast','schwuchtel','kanake','kanacke',
    'zigeuner','judensau','hitler','nazi','sieghei','fick','fuck','motherfucker','cunt','whore','slut','bitch','faggot','retard',
    'orospu','orospucocugu','siktir','yarak','yarrak','amina','aminakoyim','aminakoyum','sharmuta','sharmota','kahba','kelb','pussy','penis','vagina'];
  -- nur als ganzes Wort verboten (zu kurz für "irgendwo")
  word text[] := array['amk','fag','kus','kuss','pic','sau','opfer','nutte'];
  -- reserviert
  res text[] := array['admin','administrator','noskip','noskipteam','support','moderator','mod','oficial','official','ofiziel','team','system'];
  x text;
begin
  if n = any (select public.norm_name(r) from unnest(res) r) then return true; end if;
  foreach x in array bad loop
    if position(public.norm_name(x) in n) > 0 then return true; end if;
  end loop;
  foreach tok in array regexp_split_to_array(lower(coalesce(t, '')), '[^a-z0-9äöüß]+') loop
    if tok <> '' and public.norm_name(tok) = any (select public.norm_name(w) from unnest(word) w) then return true; end if;
  end loop;
  return false;
end; $$;

create or replace function public.profiles_name_check() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.username is distinct from old.username then
    if public.name_blocked(new.username) then raise exception 'name_blocked' using errcode = 'P0001', hint = 'username'; end if;
  end if;
  if tg_op = 'INSERT' or new.name is distinct from old.name then
    if public.name_blocked(new.name) then raise exception 'name_blocked' using errcode = 'P0001', hint = 'name'; end if;
  end if;
  return new;
end; $$;
drop trigger if exists profiles_name_check on public.profiles;
create trigger profiles_name_check before insert or update on public.profiles
  for each row execute function public.profiles_name_check();

-- ---------- Nachweis-Foto zu einem Training ----------
alter table public.logs add column if not exists proof_path text;
alter table public.logs add column if not exists proof_at   timestamptz;

-- ---------- Sus: Freunde zweifeln ein Training an ----------
-- Abstimmen geht nur bei Freunden, nur bei Trainings (nicht Skips) und nur bis 2 Tage danach.
create table if not exists public.sus (
  voter_id   uuid not null references public.profiles(id) on delete cascade,
  owner_id   uuid not null references public.profiles(id) on delete cascade,
  date       date not null,
  created_at timestamptz not null default now(),
  primary key (voter_id, owner_id, date)
);
create index if not exists sus_owner_idx on public.sus (owner_id, date);
create or replace function public.sus_before_insert() returns trigger
language plpgsql set search_path = '' as $$
begin new.created_at := now(); return new; end; $$;
drop trigger if exists sus_before_insert on public.sus;
create trigger sus_before_insert before insert on public.sus for each row execute function public.sus_before_insert();

revoke all on public.sus from anon;
grant select, insert, delete on public.sus to authenticated;
alter table public.sus enable row level security;
drop policy if exists "sus read"   on public.sus;
drop policy if exists "sus insert" on public.sus;
drop policy if exists "sus delete" on public.sus;
create policy "sus read" on public.sus for select to authenticated
  using (owner_id = (select auth.uid()) or voter_id = (select auth.uid()) or public.is_friend((select auth.uid()), owner_id));
create policy "sus insert" on public.sus for insert to authenticated
  with check (voter_id = (select auth.uid()) and owner_id <> (select auth.uid())
    and public.is_friend((select auth.uid()), owner_id)
    and date >= current_date - 2
    and exists (select 1 from public.logs l where l.user_id = owner_id and l.date = sus.date and l.status = 'done'));
create policy "sus delete" on public.sus for delete to authenticated
  using (voter_id = (select auth.uid()));

-- ---------- Anstupsen ----------
create table if not exists public.nudges (
  from_id    uuid not null references public.profiles(id) on delete cascade,
  to_id      uuid not null references public.profiles(id) on delete cascade,
  date       date not null,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id, date)
);
create index if not exists nudges_to_idx on public.nudges (to_id, date);
drop trigger if exists nudges_before_insert on public.nudges;
create trigger nudges_before_insert before insert on public.nudges for each row execute function public.sus_before_insert();
revoke all on public.nudges from anon;
grant select, insert on public.nudges to authenticated;
alter table public.nudges enable row level security;
drop policy if exists "nudges read"   on public.nudges;
drop policy if exists "nudges insert" on public.nudges;
create policy "nudges read" on public.nudges for select to authenticated
  using ((select auth.uid()) in (from_id, to_id));
create policy "nudges insert" on public.nudges for insert to authenticated
  with check (from_id = (select auth.uid()) and to_id <> (select auth.uid())
    and public.is_friend((select auth.uid()), to_id)
    and date between current_date - 1 and current_date + 1);

-- ---------- Push: alle Typen (ersetzt die Version aus Update 4) ----------
-- neu: 'sus' p_ref = "<besitzer-id>|<datum>", 'proof' p_ref = Datum des eigenen Trainings, 'nudge' p_ref = ID des Freundes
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
  elsif p_type = 'sus' then
    begin target := split_part(p_ref, '|', 1)::uuid; d := split_part(p_ref, '|', 2)::date;
    exception when others then return; end;
    if not exists (select 1 from public.sus v where v.voter_id = me and v.owner_id = target and v.date = d) then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'sus', p_ref) on conflict do nothing;
    if not found then return; end if;
    return query
      select s.endpoint, s.p256dh, s.auth, (my_name || ' findet dein Training sus 🤨')::text,
             'Ab 2 Stimmen werden die XP eingefroren. Lade einen Nachweis hoch.'::text, './#notif'::text
      from public.push_subs s where s.user_id = target and target <> me;

  elsif p_type = 'proof' then
    begin d := p_ref::date; exception when others then return; end;
    if not exists (select 1 from public.logs x where x.user_id = me and x.date = d and x.proof_path is not null) then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'proof', p_ref) on conflict do nothing;
    if not found then return; end if;
    return query
      select s.endpoint, s.p256dh, s.auth, (my_name || ' hat einen Nachweis hochgeladen')::text,
             'Schau ihn dir an und nimm dein Sus zurück, wenn es passt.'::text, './#notif'::text
      from public.push_subs s join public.sus v on v.voter_id = s.user_id and v.owner_id = me and v.date = d;

  elsif p_type = 'nudge' then
    begin target := p_ref::uuid; exception when others then return; end;
    if not exists (select 1 from public.nudges n where n.from_id = me and n.to_id = target and n.created_at > now() - interval '1 day') then return; end if;
    insert into public.push_sent (user_id, kind, ref) values (me, 'nudge', p_ref || '|' || to_char(now(), 'YYYY-MM-DD')) on conflict do nothing;
    if not found then return; end if;
    return query
      select s.endpoint, s.p256dh, s.auth, (my_name || ' stupst dich an 👉')::text, 'Heute steht Training an. Kein Skip!'::text, './#feed'::text
      from public.push_subs s where s.user_id = target and target <> me;
  end if;
end; $$;

revoke all on function public.push_targets(text, text, text) from public, anon;
grant execute on function public.push_targets(text, text, text) to authenticated;

-- Fertig. Wenn unten "Success. No rows returned" steht, hat alles geklappt.
