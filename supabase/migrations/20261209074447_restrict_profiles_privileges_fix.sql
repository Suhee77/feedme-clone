-- 프로젝트의 기본 권한이 새 테이블에 anon, authenticated 전체 권한을 주므로 먼저 회수한 뒤
-- 필요한 권한만 다시 준다. 이메일과 시각 컬럼은 사용자가 바꿀 수 없어야 한다.
revoke all on table public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
