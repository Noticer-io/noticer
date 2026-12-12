-- 010: the Silent Failure Report offer. A one time report per client ($149) and a monthly
-- watch per client ($49), both sold through Polar.
--
-- NOT APPLIED YET. Run by hand in the Watch database's SQL editor, after 009, when the offer
-- goes live. Before it is applied, the dashboard treats every free account as "scan only" and
-- the Polar webhook ignores report and watch orders (they stay in Polar and can be replayed).
--
-- Nothing here judges a run. Verdicts and receipts still come only from the claims path.

create table if not exists private.report_orders (
  order_id     text primary key,
  user_id      uuid,
  email        text,
  client       text,
  created_at   timestamptz not null default now(),
  refunded_at  timestamptz
);
create index if not exists report_orders_user_idx on private.report_orders (user_id);
create index if not exists report_orders_email_idx on private.report_orders (email);

create table if not exists private.watch_subscriptions (
  subscription_id  text primary key,
  user_id          uuid not null,
  client           text,
  status           text not null,
  updated_at       timestamptz not null default now()
);
create index if not exists watch_subscriptions_user_idx on private.watch_subscriptions (user_id);

-- A paid report order (Polar order.paid). Matched to the account now, or at sign up by email.
create or replace function public.watch_report_order_add(p_secret text, p_order_id text, p_email text, p_user uuid, p_client text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret('server', p_secret);
  if coalesce(p_order_id, '') = '' then return jsonb_build_object('error', 'no order'); end if;
  insert into private.report_orders (order_id, user_id, email, client)
  values (p_order_id, p_user, lower(trim(p_email)), left(nullif(trim(p_client), ''), 80))
  on conflict (order_id) do nothing;
  return jsonb_build_object('ok', true);
end $$;

-- A refunded report order (Polar order.refunded): the report is no longer unlocked.
create or replace function public.watch_report_order_refund(p_secret text, p_order_id text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret('server', p_secret);
  update private.report_orders o set refunded_at = coalesce(o.refunded_at, now()) where o.order_id = p_order_id;
end $$;

-- A watch subscription changed (Polar subscription.*). Status is Polar's own word.
create or replace function public.watch_watch_sub_set(p_secret text, p_subscription text, p_user uuid, p_client text, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret('server', p_secret);
  insert into private.watch_subscriptions (subscription_id, user_id, client, status)
  values (p_subscription, p_user, left(nullif(trim(p_client), ''), 80), left(p_status, 40))
  on conflict (subscription_id) do update set status = excluded.status, client = coalesce(excluded.client, private.watch_subscriptions.client), updated_at = now();
end $$;

-- What this account has bought: clients with an unlocked report, clients being watched.
-- Orders bought by email before the account existed are claimed here.
create or replace function public.watch_offer_state(p_secret text, p_owner uuid, p_email text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret('server', p_secret);
  update private.report_orders o set user_id = p_owner
  where o.user_id is null and o.email is not null and o.email = lower(trim(p_email));
  return jsonb_build_object(
    'reports', (select coalesce(jsonb_agg(distinct coalesce(o.client, '*')), '[]'::jsonb) from private.report_orders o where o.user_id = p_owner and o.refunded_at is null),
    'watching', (select coalesce(jsonb_agg(distinct coalesce(s.client, '*')), '[]'::jsonb) from private.watch_subscriptions s where s.user_id = p_owner and s.status in ('active', 'trialing'))
  );
end $$;
