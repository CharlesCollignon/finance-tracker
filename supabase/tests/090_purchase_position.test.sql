-- What migration 090 has to be true for.
--
--   psql "$DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/090_purchase_position.test.sql
--
-- A purchase can be tied to its owner's position and to nobody else's; a DCA
-- deleted leaves the position and the tie; a position removed clears the tie
-- and leaves the purchase.

\set ON_ERROR_STOP on

begin;

insert into auth.users (id, email, created_at, raw_app_meta_data)
values
  ('a9011111-1111-1111-1111-111111111111', 'alice-090@example.test', now(), '{}'),
  ('b9022222-2222-2222-2222-222222222222', 'bob-090@example.test', now(), '{}')
on conflict (id) do nothing;

create or replace function test_assert(ok boolean, what text) returns void
language plpgsql as $$
begin
  if ok is not true then
    raise exception 'FAILED: %', what;
  end if;
  raise notice '  ok  %', what;
end;
$$;

create or replace function test_error(query text) returns text
language plpgsql as $$
begin
  execute query;
  return null;
exception
  when others then
    return sqlstate;
end;
$$;
grant execute on function test_assert(boolean, text), test_error(text) to authenticated, service_role;

-- ------------------------------------------------ as the service role: seed

insert into categories (id, user_id, name, type, counts_toward_summary)
values ('ca900000-0000-0000-0000-000000000001', 'a9011111-1111-1111-1111-111111111111', 'DCA PEA 090', 'investment', false);

insert into recurring_templates (id, user_id, category_id, amount, recurrence, day_of_month)
values ('da900000-0000-0000-0000-000000000001', 'a9011111-1111-1111-1111-111111111111', 'ca900000-0000-0000-0000-000000000001', 100, 'monthly', 5);

insert into investment_positions (id, user_id, wallet, name, recurring_template_id)
values
  ('ea900000-0000-0000-0000-000000000001', 'a9011111-1111-1111-1111-111111111111', 'pea', 'World', 'da900000-0000-0000-0000-000000000001'),
  ('eb900000-0000-0000-0000-000000000002', 'b9022222-2222-2222-2222-222222222222', 'pea', 'Bob''s', null);

insert into transactions (id, user_id, category_id, amount, occurred_on, recurring_template_id)
values ('fa900000-0000-0000-0000-000000000001', 'a9011111-1111-1111-1111-111111111111', 'ca900000-0000-0000-0000-000000000001', 100, '2026-12-05', 'da900000-0000-0000-0000-000000000001');

-- ---------------------------------------------------------------- as Alice

select set_config('request.jwt.claims',
  '{"sub":"a9011111-1111-1111-1111-111111111111","role":"authenticated"}', true);
set local role authenticated;

select test_assert(
  test_error($q$update transactions
    set investment_position_id = 'eb900000-0000-0000-0000-000000000002'
    where id = 'fa900000-0000-0000-0000-000000000001'$q$) = '23503',
  'a purchase cannot be tied to somebody else''s position');

update transactions
   set investment_position_id = 'ea900000-0000-0000-0000-000000000001'
 where id = 'fa900000-0000-0000-0000-000000000001';

select test_assert(
  (select investment_position_id from transactions where id = 'fa900000-0000-0000-0000-000000000001')
    = 'ea900000-0000-0000-0000-000000000001',
  'a purchase is tied to its owner''s position');

delete from recurring_templates where id = 'da900000-0000-0000-0000-000000000001';

select test_assert(
  (select count(*) from investment_positions
    where id = 'ea900000-0000-0000-0000-000000000001' and recurring_template_id is null) = 1,
  'the position outlives its DCA');

select test_assert(
  (select count(*) from transactions
    where id = 'fa900000-0000-0000-0000-000000000001'
      and recurring_template_id is null
      and investment_position_id = 'ea900000-0000-0000-0000-000000000001') = 1,
  'the purchase is still tied to it once the DCA is gone');

delete from investment_positions where id = 'ea900000-0000-0000-0000-000000000001';

select test_assert(
  (select count(*) from transactions
    where id = 'fa900000-0000-0000-0000-000000000001'
      and investment_position_id is null
      and user_id = 'a9011111-1111-1111-1111-111111111111') = 1,
  'a position removed leaves the purchase, untied');

rollback;
