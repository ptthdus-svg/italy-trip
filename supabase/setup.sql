-- 이탈리아 여행 앱 · 데이터 저장소 설정
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 하면 돼요. 여러 번 실행해도 안전해요.
-- 테이블은 브라우저에서 직접 읽거나 쓸 수 없고, 여행 암호를 확인하는 아래 함수로만 다룰 수 있어요.
-- 맨 아래 한 줄의 '여기에-여행-암호' 를 둘만 아는 암호로 바꾼 뒤 실행하세요. (이 파일에 실제 암호를 저장하거나 커밋하지 마세요)

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.trip_items (
  col text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
create table if not exists public.trip_files (
  id text primary key,
  name text not null,
  mime text not null,
  b64 text not null,
  size int not null,
  created_at timestamptz not null default now()
);
create table if not exists public.trip_auth (
  id int primary key default 1 check (id = 1),
  code_hash text not null
);
create table if not exists public.trip_fails (at timestamptz not null default now());

alter table public.trip_items enable row level security;
alter table public.trip_files enable row level security;
alter table public.trip_auth enable row level security;
alter table public.trip_fails enable row level security;
revoke all on public.trip_items, public.trip_files, public.trip_auth, public.trip_fails from anon, authenticated;

-- 암호 확인 (10분에 30번 넘게 틀리면 잠시 막아요)
create or replace function public.trip_check(p_code text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare ok boolean;
begin
  if (select count(*) from trip_fails where at > now() - interval '10 minutes') >= 30 then return false; end if;
  select code_hash = crypt(coalesce(p_code, ''), code_hash) into ok from trip_auth where id = 1;
  if not coalesce(ok, false) then
    insert into trip_fails default values;
    delete from trip_fails where at < now() - interval '1 day';
    return false;
  end if;
  return true;
end $$;
revoke all on function public.trip_check(text) from public, anon, authenticated;

create or replace function public.trip_ok(p_code text)
returns boolean language sql security definer set search_path = public as $$ select trip_check(p_code) $$;

create or replace function public.trip_all(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not trip_check(p_code) then return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true,
    'items', coalesce((select jsonb_agg(jsonb_build_object('col', col, 'id', id, 'data', data, 'at', updated_at)) from trip_items), '[]'::jsonb),
    'files', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'mime', mime, 'size', size)) from trip_files), '[]'::jsonb));
end $$;

create or replace function public.trip_put(p_code text, p_col text, p_id text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not trip_check(p_code) then return jsonb_build_object('ok', false); end if;
  if p_col not in ('meta', 'packing', 'places', 'plan', 'expenses', 'docs') then raise exception 'bad collection'; end if;
  if char_length(coalesce(p_id, '')) not between 1 and 60 then raise exception 'bad id'; end if;
  if pg_column_size(p_data) > 60000 then raise exception 'too large'; end if;
  insert into trip_items(col, id, data, updated_at) values (p_col, p_id, p_data, now())
    on conflict (col, id) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.trip_del(p_code text, p_col text, p_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not trip_check(p_code) then return jsonb_build_object('ok', false); end if;
  delete from trip_items where col = p_col and id = p_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.trip_file_get(p_code text, p_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r trip_files;
begin
  if not trip_check(p_code) then return jsonb_build_object('ok', false); end if;
  select * into r from trip_files where id = p_id;
  if r.id is null then return jsonb_build_object('ok', false, 'missing', true); end if;
  return jsonb_build_object('ok', true, 'name', r.name, 'mime', r.mime, 'b64', r.b64);
end $$;

create or replace function public.trip_file_put(p_code text, p_id text, p_name text, p_mime text, p_b64 text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not trip_check(p_code) then return jsonb_build_object('ok', false); end if;
  if char_length(coalesce(p_b64, '')) > 14000000 then raise exception '파일이 너무 커요 (10MB 이하)'; end if;
  if (select coalesce(sum(size), 0) from trip_files) > 200000000 then raise exception '저장 공간이 가득 찼어요'; end if;
  insert into trip_files(id, name, mime, b64, size) values (p_id, left(p_name, 200), left(p_mime, 100), p_b64, char_length(p_b64) * 3 / 4)
    on conflict (id) do update set name = excluded.name, mime = excluded.mime, b64 = excluded.b64, size = excluded.size;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.trip_file_del(p_code text, p_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not trip_check(p_code) then return jsonb_build_object('ok', false); end if;
  delete from trip_files where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

grant execute on function public.trip_ok(text), public.trip_all(text), public.trip_put(text, text, text, jsonb),
  public.trip_del(text, text, text), public.trip_file_get(text, text), public.trip_file_put(text, text, text, text, text),
  public.trip_file_del(text, text) to anon, authenticated;

-- ▼ 여행 암호 정하기 (바꾸고 싶을 때도 이 줄만 다시 실행)
insert into public.trip_auth(id, code_hash) values (1, extensions.crypt('여기에-여행-암호', extensions.gen_salt('bf')))
  on conflict (id) do update set code_hash = excluded.code_hash;
