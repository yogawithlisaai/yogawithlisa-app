-- Saved classes (Classes > Saved). Additive only: one new table, no changes to existing ones.
create table public.class_saves (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  class_id text not null references public.classes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, class_id)
);
create index class_saves_class_idx on public.class_saves (class_id);

alter table public.class_saves enable row level security;

revoke all on public.class_saves from anon, authenticated;
grant select, insert, delete on public.class_saves to authenticated;

create policy "read own class saves" on public.class_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own class saves" on public.class_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "remove own class saves" on public.class_saves
  for delete to authenticated using ((select auth.uid()) = user_id);
