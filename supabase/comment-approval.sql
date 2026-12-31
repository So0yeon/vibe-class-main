begin;
alter table public.comments add column if not exists approved boolean not null default false;
drop policy if exists comments_approved_only on public.comments;
create policy comments_approved_only on public.comments as restrictive for select
to anon, authenticated using (approved and not hidden);
revoke insert, update, delete on public.comments from public, anon, authenticated;
grant select, update, delete on public.comments to service_role;
notify pgrst, 'reload schema';

-- schema.sql 실행 후 한 번 적용. 기존 댓글과 신고·숨김 처리는 그대로 둔다.
-- 비밀번호 유무와 관계없이 새 댓글 등록 시 허용된 두 단어만 통과한다.
-- lib/ranking.ts 단어 목록이 바뀌면 이 검사도 함께 갱신한다.
create or replace function public.check_comment_nickname()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.nickname is null or new.nickname !~ '^(졸린|신난|배고픈|용감한|수줍은|반짝이는|포근한|씩씩한|엉뚱한|느긋한|재빠른|말랑한|행복한|똑똑한|동그란|따뜻한) (문어|펭귄|눈사람|고래|북극곰|루돌프|다람쥐|수달|붕어빵|군고구마|코코아|호빵|토끼|고양이|해파리|썰매)$' then
    raise exception 'invalid_comment_nickname';
  end if;
  return new;
end;
$$;

create or replace trigger check_comment_nickname
before insert or update of nickname on public.comments
for each row execute function public.check_comment_nickname();

commit;