create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  source text not null,
  created_at timestamptz not null default now()
);

alter table public.page_visits enable row level security;
