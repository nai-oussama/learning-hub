-- One row per user holding their whole Pathways progress (the same JSON the site keeps in localStorage).
create table public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row level security: each signed-in user can only see and change their own row.
alter table public.progress enable row level security;

create policy "Users read their own progress"
  on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users create their own progress"
  on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update their own progress"
  on public.progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Keep rows to a sane size: progress, notes and saved code shouldn't come near 1 MB.
alter table public.progress
  add constraint progress_data_size check (pg_column_size(data) < 1000000);

-- Explicit API access: signed-in users only (RLS above still limits them to their own row).
revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;
