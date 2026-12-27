-- Rise community. Additive only: new tables, no changes to existing ones.
-- The browser talks to these tables directly, so every rule below is enforced here by RLS and
-- column grants, not just in the UI. Signed-out visitors have no access at all.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.community_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 40),
  is_host boolean not null default false,      -- set by the owner in SQL; never by members
  suspended_at timestamptz,                    -- set by the owner in SQL; stops posting
  created_at timestamptz not null default now()
);
create unique index community_profiles_name_key on public.community_profiles (lower(btrim(display_name)));

create table public.community_posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.community_profiles (user_id) on delete cascade,
  topic text not null default 'Practice' check (topic in ('Practice', 'Question', 'Win', 'Event')),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  hidden_at timestamptz,
  created_at timestamptz not null default now()
);
create index community_posts_created_idx on public.community_posts (created_at desc);
create index community_posts_author_idx on public.community_posts (author_id, created_at desc);

create table public.community_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.community_posts (id) on delete cascade,
  author_id uuid not null references public.community_profiles (user_id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  hidden_at timestamptz,
  created_at timestamptz not null default now()
);
create index community_comments_post_idx on public.community_comments (post_id, created_at);
create index community_comments_author_idx on public.community_comments (author_id, created_at desc);

create table public.community_likes (
  post_id bigint not null references public.community_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);
create index community_likes_user_idx on public.community_likes (user_id);

create table public.community_saves (
  post_id bigint not null references public.community_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index community_saves_user_idx on public.community_saves (user_id);

create table public.community_blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index community_blocks_blocked_idx on public.community_blocks (blocked_id);

create table public.community_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  post_id bigint references public.community_posts (id) on delete cascade,
  comment_id bigint references public.community_comments (id) on delete cascade,
  reason text not null check (reason in ('Unkind or unsafe', 'Spam or selling', 'Medical misinformation', 'Something else')),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, comment_id) = 1),
  unique (reporter_id, post_id),
  unique (reporter_id, comment_id)
);
create index community_reports_post_idx on public.community_reports (post_id);
create index community_reports_comment_idx on public.community_reports (comment_id);

-- Helpers. Security definer so policies can check facts the member can't read directly.
create function private.community_is_host() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.community_profiles where user_id = (select auth.uid()) and is_host);
$$;
create function private.community_can_post() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.community_profiles where user_id = (select auth.uid()) and suspended_at is null);
$$;
create function private.community_is_blocked(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_blocks
    where (blocker_id = (select auth.uid()) and blocked_id = other)
       or (blocker_id = other and blocked_id = (select auth.uid()))
  );
$$;

-- Slows spam: 5 posts or 20 comments per member in 10 minutes.
create function private.community_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare recent int;
begin
  if tg_table_name = 'community_posts' then
    select count(*) into recent from public.community_posts
      where author_id = new.author_id and created_at > now() - interval '10 minutes';
    if recent >= 5 then raise exception 'community_rate_limit'; end if;
  else
    select count(*) into recent from public.community_comments
      where author_id = new.author_id and created_at > now() - interval '10 minutes';
    if recent >= 20 then raise exception 'community_rate_limit'; end if;
  end if;
  return new;
end $$;
create trigger community_posts_rate before insert on public.community_posts
  for each row execute function private.community_rate_limit();
create trigger community_comments_rate before insert on public.community_comments
  for each row execute function private.community_rate_limit();

revoke all on function private.community_is_host(), private.community_can_post(),
  private.community_is_blocked(uuid), private.community_rate_limit() from public;
grant execute on function private.community_is_host(), private.community_can_post(),
  private.community_is_blocked(uuid) to authenticated;

-- Column grants: members can only touch what the app needs them to.
revoke all on public.community_profiles, public.community_posts, public.community_comments,
  public.community_likes, public.community_saves, public.community_blocks, public.community_reports
  from anon, authenticated;
grant select (user_id, display_name, is_host, created_at), insert (user_id, display_name), update (display_name)
  on public.community_profiles to authenticated;
grant select, delete, insert (author_id, topic, body), update (hidden_at) on public.community_posts to authenticated;
grant select, delete, insert (post_id, author_id, body), update (hidden_at) on public.community_comments to authenticated;
grant select, insert, delete on public.community_likes, public.community_saves, public.community_blocks to authenticated;
grant select, insert (reporter_id, post_id, comment_id, reason), update (resolved_at) on public.community_reports to authenticated;

alter table public.community_profiles enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_likes enable row level security;
alter table public.community_saves enable row level security;
alter table public.community_blocks enable row level security;
alter table public.community_reports enable row level security;

create policy "members read profiles" on public.community_profiles for select to authenticated using (true);
create policy "create own profile" on public.community_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "rename self" on public.community_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "read visible posts" on public.community_posts for select to authenticated using (
  author_id = (select auth.uid()) or (select private.community_is_host())
  or (hidden_at is null and not private.community_is_blocked(author_id))
);
create policy "write own posts" on public.community_posts for insert to authenticated with check (
  author_id = (select auth.uid()) and (select private.community_can_post())
  and (topic <> 'Event' or (select private.community_is_host()))
);
create policy "delete own posts or as host" on public.community_posts for delete to authenticated
  using (author_id = (select auth.uid()) or (select private.community_is_host()));
create policy "host hides posts" on public.community_posts for update to authenticated
  using ((select private.community_is_host())) with check ((select private.community_is_host()));

create policy "read visible comments" on public.community_comments for select to authenticated using (
  exists (select 1 from public.community_posts p where p.id = post_id)
  and (author_id = (select auth.uid()) or (select private.community_is_host())
    or (hidden_at is null and not private.community_is_blocked(author_id)))
);
create policy "write own comments" on public.community_comments for insert to authenticated with check (
  author_id = (select auth.uid()) and (select private.community_can_post())
  and exists (select 1 from public.community_posts p where p.id = post_id)
);
create policy "delete own comments or as host" on public.community_comments for delete to authenticated
  using (author_id = (select auth.uid()) or (select private.community_is_host()));
create policy "host hides comments" on public.community_comments for update to authenticated
  using ((select private.community_is_host())) with check ((select private.community_is_host()));

create policy "read likes" on public.community_likes for select to authenticated using (true);
create policy "like as self" on public.community_likes for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (select 1 from public.community_posts p where p.id = post_id));
create policy "unlike as self" on public.community_likes for delete to authenticated using (user_id = (select auth.uid()));

create policy "own saves" on public.community_saves for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own blocks" on public.community_blocks for all to authenticated
  using (blocker_id = (select auth.uid())) with check (blocker_id = (select auth.uid()));

create policy "report as self" on public.community_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "host reads reports" on public.community_reports for select to authenticated
  using ((select private.community_is_host()));
create policy "host resolves reports" on public.community_reports for update to authenticated
  using ((select private.community_is_host())) with check ((select private.community_is_host()));
