create table if not exists public.gbi_advent_teams (
  name text primary key,
  constraint valid_team_name check (
    name = btrim(name)
    and char_length(name) between 1 and 80
    and name !~ '[[:cntrl:]]'
    and name ~ '[^[:space:]]'
  )
);

create unique index if not exists gbi_advent_teams_normalized_name
  on public.gbi_advent_teams (lower(name));

alter table public.gbi_advent_teams enable row level security;

revoke all on public.gbi_advent_teams from anon, authenticated;
grant select, insert on public.gbi_advent_teams to anon, authenticated;

drop policy if exists "Read team names" on public.gbi_advent_teams;
create policy "Read team names" on public.gbi_advent_teams
  for select to anon, authenticated using (true);

drop policy if exists "Register team names" on public.gbi_advent_teams;
create policy "Register team names" on public.gbi_advent_teams
  for insert to anon, authenticated with check (true);
