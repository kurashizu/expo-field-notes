\set ON_ERROR_STOP on
\o /dev/null
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

create function public.expect_denied(q text) returns void language plpgsql as $$
begin
  begin
    execute q;
  exception when insufficient_privilege or check_violation then
    return;
  end;
  raise exception 'expected to be denied: %', q;
end $$;

create function public.expect_rows(q text, n int) returns void language plpgsql as $$
declare c int;
begin
  execute q;
  get diagnostics c = row_count;
  if c <> n then raise exception 'expected % rows, got %: %', n, c, q; end if;
end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select expect_rows($$insert into items (title, photo_path)
  values ('a', '00000000-0000-0000-0000-00000000000a/1.jpg')$$, 1);
select expect_rows($$insert into storage.objects (bucket_id, name)
  values ('photos', '00000000-0000-0000-0000-00000000000a/1.jpg')$$, 1);
select expect_rows('select * from items', 1);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select expect_rows('select * from items', 0);
select expect_rows('update items set done = true', 0);
select expect_rows('delete from items', 0);
select expect_rows('select * from storage.objects', 0);
select expect_rows('delete from storage.objects', 0);
select expect_denied($$insert into items (title, user_id)
  values ('x', '00000000-0000-0000-0000-00000000000a')$$);
select expect_denied($$insert into items (title, photo_path)
  values ('x', '00000000-0000-0000-0000-00000000000a/1.jpg')$$);
select expect_denied($$insert into storage.objects (bucket_id, name)
  values ('photos', '00000000-0000-0000-0000-00000000000a/2.jpg')$$);

set role anon;
set request.jwt.claim.sub = '';
select expect_denied('select * from items');
select expect_rows('select * from storage.objects', 0);

reset role;
select expect_rows('select * from items where not done', 1);
\o
select 'RLS tests passed' as result;
