create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  note text check (char_length(note) <= 2000),
  -- A photo must live in the owner's own folder: <user_id>/<file>
  photo_path text check (photo_path is null or starts_with(photo_path, user_id::text || '/')),
  due_at timestamptz,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index items_user_created_idx on public.items (user_id, created_at desc);

alter table public.items enable row level security;

revoke all on public.items from anon;
grant select, insert, update, delete on public.items to authenticated;

create policy "items: owner can select" on public.items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "items: owner can insert" on public.items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "items: owner can update" on public.items
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "items: owner can delete" on public.items
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Private bucket: photos are only reachable through short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

create policy "photos: owner can read" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: owner can upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: owner can delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
