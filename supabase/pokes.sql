-- Shared Poke counter, one row per month (UTC).
-- Run once in your Supabase project (SQL editor), then set VITE_SUPABASE_URL and
-- VITE_SUPABASE_ANON_KEY (see .env.example). Visitors can read the count and add to it
-- through poke() only, at most 50 per call; they can't edit or delete rows.

create table if not exists public.pokes (
  month text primary key,
  count bigint not null default 0
);

alter table public.pokes enable row level security;

drop policy if exists "Anyone can read pokes" on public.pokes;
create policy "Anyone can read pokes" on public.pokes for select to anon using (true);

create or replace function public.poke(by_count int default 1)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  m text := to_char(now() at time zone 'utc', 'YYYY-MM');
  n int := least(greatest(coalesce(by_count, 1), 1), 50);
  total bigint;
begin
  insert into public.pokes (month, count) values (m, n)
  on conflict (month) do update set count = public.pokes.count + excluded.count
  returning count into total;
  return total;
end;
$$;

revoke all on function public.poke(int) from public;
grant execute on function public.poke(int) to anon;
