create table public.runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 120),
  report jsonb,
  shared boolean not null default false,
  created_at timestamptz not null default now()
);

create index runs_user_created on public.runs (user_id, created_at desc);

alter table public.runs enable row level security;

create policy "read own runs" on public.runs for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "create own runs" on public.runs for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "update own runs" on public.runs for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Rows cannot be deleted or back-dated, so the hourly limit cannot be reset.
revoke all on public.runs from anon, authenticated;
grant select on public.runs to authenticated;
grant insert (title) on public.runs to authenticated;
grant update (report, shared) on public.runs to authenticated;

-- A shared report is readable only by someone who knows its id; it cannot be listed.
create function public.shared_run(run_id uuid)
returns table (title text, report jsonb, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.title, r.report, r.created_at from public.runs r
  where r.id = run_id and r.shared and r.report is not null;
$$;
revoke all on function public.shared_run(uuid) from public;
grant execute on function public.shared_run(uuid) to anon, authenticated;
