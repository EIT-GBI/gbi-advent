begin;

create table if not exists public.gbi_advent_answers (
  submission_id uuid primary key,
  team_name text not null references public.gbi_advent_teams(name),
  clue_day smallint not null check (clue_day between 1 and 31),
  answer text not null check (char_length(answer) between 1 and 300),
  submitted_at timestamptz not null default clock_timestamp()
);

alter table public.gbi_advent_answers
  add column if not exists counts_towards_score boolean
  generated always as (clue_day between 1 and 16) stored;

alter table public.gbi_advent_answers enable row level security;
revoke all on public.gbi_advent_answers from public, anon, authenticated;

create or replace function public.submit_gbi_advent_answer(
  p_submission_id uuid,
  p_team_name text,
  p_day integer,
  p_answer text
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  london_today date := (statement_timestamp() at time zone 'Europe/London')::date;
  entered_team text := btrim(p_team_name);
  entered_answer text := btrim(p_answer);
  registered_team text;
  saved_team text;
begin
  if p_submission_id is null
    or entered_team is null or char_length(entered_team) not between 1 and 80
    or entered_team ~ '[[:cntrl:]]' or entered_team !~ '[^[:space:]]'
    or entered_answer is null or char_length(entered_answer) not between 1 and 300
    or entered_answer !~ '[^[:space:]]'
  then
    raise exception 'Enter a team name and an answer.' using errcode = '22023';
  end if;

  if london_today not between date '2026-12-01' and date '2026-12-31'
    or p_day is distinct from extract(day from london_today)::integer
    or (p_day not between 1 and 16 and p_day <> 24)
  then
    raise exception 'Submissions are open for today''s clue.' using errcode = '22023';
  end if;

  insert into public.gbi_advent_teams (name) values (entered_team) on conflict do nothing;

  select name into strict registered_team
  from public.gbi_advent_teams
  where lower(name) = lower(entered_team);

  insert into public.gbi_advent_answers (submission_id, team_name, clue_day, answer)
  values (p_submission_id, registered_team, p_day, entered_answer)
  on conflict (submission_id) do nothing;

  select team_name into saved_team
  from public.gbi_advent_answers
  where submission_id = p_submission_id
    and team_name = registered_team and clue_day = p_day and answer = entered_answer;

  if saved_team is null then
    raise exception 'This submission ID is already in use.' using errcode = '22023';
  end if;

  return saved_team;
end;
$$;

revoke all on function public.submit_gbi_advent_answer(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.submit_gbi_advent_answer(uuid, text, integer, text) to anon, authenticated;

commit;
