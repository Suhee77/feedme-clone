-- 가입한 사용자마다 프로필 한 줄을 둔다. 본인만 읽고, 표시 이름만 고칠 수 있다.
create table public.profiles (
  id uuid not null references auth.users on delete cascade,
  email text not null,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  primary key (id)
);

alter table public.profiles enable row level security;

-- 로그인한 사용자에게만 열고, 수정은 display_name 컬럼으로 한정한다.
-- 행 추가는 아래 트리거만 하므로 insert 권한은 주지 않는다.
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "profiles_select_own" on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- updated_at은 애플리케이션이 아니라 데이터베이스가 갱신한다.
create function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_profile_updated_at();

-- 사용자가 만들어질 때 프로필을 만들고 이메일을 한 번만 복사한다.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 마이그레이션 이전에 가입한 사용자가 있으면 프로필을 채운다.
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;
