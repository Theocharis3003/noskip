-- =====================================================================
-- NOSKIP · Update 2: Konto löschen
-- Einmal in den SQL Editor kopieren und auf "Run" klicken.
-- =====================================================================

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
