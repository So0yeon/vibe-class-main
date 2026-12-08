-- Vibe Class 미니게임 주간 랭킹
-- Supabase SQL Editor에서 그대로 실행하세요. (재실행해도 안전하도록 idempotent하게 작성)
--
-- 읽기·쓰기 모두 서버(/api/ranking, 관리자 페이지)에서 service_role 키로만 한다.
-- 브라우저에 공개된 anon 키로는 점수를 넣거나 볼 수 없다.

create table if not exists public.game_scores (
  id bigint generated always as identity primary key,
  game text not null,
  week date not null, -- 그 주 월요일 (한국 시간)
  player_id uuid not null, -- 브라우저마다 무작위로 만든 값 (일주일 쿠키)
  nickname text not null,
  score integer not null check (score > 0),
  updated_at timestamptz not null default now(),
  constraint game_scores_nickname_len check (char_length(nickname) between 1 and 20),
  unique (game, week, player_id, nickname)
);

create index if not exists game_scores_rank_idx
  on public.game_scores (game, week, score desc, updated_at);

alter table public.game_scores enable row level security;
revoke all on public.game_scores from anon, authenticated;
grant select, insert, update, delete on public.game_scores to service_role;

-- 기록 등록. 같은 기기·같은 닉네임은 한 줄만 두고 더 높은 점수로 갱신한다.
create or replace function public.submit_game_score(
  p_game text,
  p_week date,
  p_player_id uuid,
  p_nickname text,
  p_score integer
)
returns table (id bigint, rank integer)
language plpgsql
set search_path = public
as $$
#variable_conflict use_column
declare
  v_row public.game_scores;
begin
  -- 한 기기에서 한 주에 쓸 수 있는 닉네임은 게임마다 5개
  if not exists (
    select 1 from public.game_scores s
    where s.game = p_game and s.week = p_week
      and s.player_id = p_player_id and s.nickname = p_nickname
  ) and (
    select count(*) from public.game_scores s
    where s.game = p_game and s.week = p_week and s.player_id = p_player_id
  ) >= 5 then
    raise exception 'too_many_nicknames';
  end if;

  -- 도배 방지: 게임마다 1분에 120건까지 (한 반이 한꺼번에 올려도 넉넉하다)
  if (
    select count(*) from public.game_scores s
    where s.game = p_game and s.week = p_week
      and s.updated_at > now() - interval '1 minute'
  ) >= 120 then
    raise exception 'too_busy';
  end if;

  -- 4주 지난 기록은 지워서 용량이 계속 늘지 않게 한다
  delete from public.game_scores s where s.week < p_week - 28;

  insert into public.game_scores as g (game, week, player_id, nickname, score)
  values (p_game, p_week, p_player_id, p_nickname, p_score)
  on conflict (game, week, player_id, nickname) do update
    set updated_at = case when excluded.score > g.score then now() else g.updated_at end,
        score = greatest(g.score, excluded.score)
  returning g.* into v_row;

  return query
  select v_row.id, (count(*) + 1)::integer
  from public.game_scores s
  where s.game = p_game and s.week = p_week
    and (s.score > v_row.score
      or (s.score = v_row.score and (s.updated_at, s.id) < (v_row.updated_at, v_row.id)));
end;
$$;

create or replace function public.get_game_ranking(
  p_game text,
  p_week date,
  p_limit integer default 10
)
returns table (id bigint, nickname text, score integer)
language sql
stable
set search_path = public
as $$
  select s.id, s.nickname, s.score
  from public.game_scores s
  where s.game = p_game and s.week = p_week
  order by s.score desc, s.updated_at, s.id
  limit p_limit;
$$;

revoke all on function public.submit_game_score(text, date, uuid, text, integer)
  from public, anon, authenticated;
revoke all on function public.get_game_ranking(text, date, integer)
  from public, anon, authenticated;
grant execute on function public.submit_game_score(text, date, uuid, text, integer)
  to service_role;
grant execute on function public.get_game_ranking(text, date, integer)
  to service_role;
