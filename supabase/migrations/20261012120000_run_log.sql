-- One row per C, C++ or Java run, used by /api/run to limit runs per user per hour.
-- Only the server (service role) touches this table: RLS is on and there are no policies.
create table public.run_log (
  id         bigint generated always as identity primary key,
  user_id    uuid        not null references auth.users (id) on delete cascade,
  lang       text        not null,
  created_at timestamptz not null default now()
);

create index run_log_user_time on public.run_log (user_id, created_at desc);

alter table public.run_log enable row level security;
revoke all on public.run_log from anon, authenticated;
