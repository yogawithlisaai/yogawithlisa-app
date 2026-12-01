-- Email capture for free-series viewers who never create an account — additive only.

create table public.free_series_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'grounded_mornings',
  created_at timestamptz not null default now()
);

alter table public.free_series_leads enable row level security;

-- No select/insert/update/delete policy for anon/authenticated roles: all access goes through
-- the service-role client (createAdminClient()) from src/app/api/leads/route.ts, same pattern as
-- public.subscriptions writes from the Stripe webhook.
