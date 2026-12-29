-- 090: a purchase remembers the position it was bought for.
--
-- What tied a DCA's purchases to a position was the DCA itself: both carried
-- its `recurring_template_id`. Delete the DCA and the link goes from both
-- (`on delete set null`), so where one category feeds several positions
-- nobody could say any more which one a past purchase was. The position
-- would lose its purchases, and the wealth's past curve would draw today's
-- shares as if they had always been held.
--
-- Written only when a position stands on its own: its DCA is being deleted,
-- or now buys another fund (`@finance/data/recurring-positions`). Null for
-- everything else, which is read by its template or its category as before.
--
-- The key is on the owner and the position together, so a purchase can only
-- point at a position of the same person, without a policy to say so.
-- Removing the position clears the link and leaves the purchase.
--
-- Code reads a missing column as null: until this has run, a position whose
-- DCA goes keeps its figures, only its past purchases are no longer told
-- apart, and a DCA that changes fund takes its position along as before.
--
-- Run after 089. Reverse:
--   alter table public.transactions
--     drop constraint if exists transactions_investment_position_fkey,
--     drop column if exists investment_position_id;
--   alter table public.investment_positions
--     drop constraint if exists investment_positions_owner_key;

alter table public.transactions
  add column if not exists investment_position_id uuid;

comment on column public.transactions.investment_position_id is
  'The position this purchase was made for, once no DCA says so any more. '
  'Null: read from its template, or its category.';

alter table public.transactions
  drop constraint if exists transactions_investment_position_fkey;
alter table public.investment_positions
  drop constraint if exists investment_positions_owner_key;

alter table public.investment_positions
  add constraint investment_positions_owner_key unique (user_id, id);

alter table public.transactions
  add constraint transactions_investment_position_fkey
  foreign key (user_id, investment_position_id)
  references public.investment_positions (user_id, id)
  on delete set null (investment_position_id);

create index if not exists transactions_investment_position_idx
  on public.transactions (user_id, investment_position_id)
  where investment_position_id is not null;

-- PostgREST answers from a cached schema: without this the new column is
-- « not found » until the cache next refreshes.
notify pgrst, 'reload schema';
