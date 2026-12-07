-- ============================================================
-- Orvix 1 -- per-warehouse prices (patch whp1)
-- Run once in Supabase -> SQL Editor (whole file at once).
-- ASCII only: no Arabic characters in this file.
-- Empty price OR zero = fall back to the product base price.
-- ============================================================
begin;

-- ------------------------------------------------------------
-- 1) prices per product per warehouse
-- ------------------------------------------------------------
create table if not exists public.warehouse_prices (
  product_id      bigint not null references public.products(id) on delete cascade,
  warehouse_id    uuid   not null references public.warehouses(id) on delete cascade,
  piece_price     numeric,
  carton_price    numeric,
  wholesale_price numeric,
  updated_at      timestamptz not null default now(),
  primary key (product_id, warehouse_id)
);

alter table public.warehouse_prices enable row level security;
revoke all on public.warehouse_prices from public, anon, authenticated;
grant select on public.warehouse_prices to authenticated;

drop policy if exists wp_read on public.warehouse_prices;
create policy wp_read on public.warehouse_prices for select to authenticated using (true);

-- ------------------------------------------------------------
-- 2) effective price view
--    nullif(x,0) makes a stored zero behave exactly like empty,
--    so nobody can ever sell at zero by accident.
-- ------------------------------------------------------------
create or replace view public.product_price_eff as
select p.id  as product_id,
       w.id  as warehouse_id,
       coalesce(nullif(wp.piece_price, 0),     nullif(p.piece_price, 0), 0)  as piece_price,
       coalesce(nullif(wp.carton_price, 0),    nullif(p.carton_price, 0), 0) as carton_price,
       coalesce(nullif(wp.wholesale_price, 0), nullif(wp.carton_price, 0),
                nullif(p.carton_price, 0), 0)                                 as wholesale_price,
       (wp.product_id is not null)                                            as has_own_row
  from public.products p
  cross join public.warehouses w
  left join public.warehouse_prices wp
         on wp.product_id = p.id and wp.warehouse_id = w.id
 where w.active;

-- ------------------------------------------------------------
-- 3) read: one product, one row per active warehouse
-- ------------------------------------------------------------
create or replace function public.product_prices(p_pid bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $fn$
declare r jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'warehouse_id', e.warehouse_id,
           'name', w.name,
           'code', w.code,
           'is_default', w.is_default,
           'piece_price', e.piece_price,
           'carton_price', e.carton_price,
           'wholesale_price', e.wholesale_price,
           'own', e.has_own_row)
         order by w.is_default desc, w.name), '[]'::jsonb)
    into r
    from public.product_price_eff e
    join public.warehouses w on w.id = e.warehouse_id
   where e.product_id = p_pid;
  return r;
end $fn$;

-- ------------------------------------------------------------
-- 4) write: save all warehouse rows for one product
--    p_rows = [{"warehouse_id":"uuid","piece_price":12.5,
--               "carton_price":100,"wholesale_price":95}, ...]
--    null / 0 / missing = no own price -> fallback
-- ------------------------------------------------------------
create or replace function public.admin_save_product_prices(p_pid bigint, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare it jsonb; v_wh uuid; v_p numeric; v_c numeric; v_w numeric; n int := 0;
begin
  perform public._require_perm('products');
  if not exists (select 1 from public.products where id = p_pid) then
    raise exception 'unknown product';
  end if;
  if jsonb_typeof(p_rows) <> 'array' then raise exception 'bad rows'; end if;
  for it in select * from jsonb_array_elements(p_rows) loop
    v_wh := nullif(it->>'warehouse_id','')::uuid;
    if v_wh is null then raise exception 'warehouse_required'; end if;
    if not exists (select 1 from public.warehouses where id = v_wh) then
      raise exception 'unknown warehouse';
    end if;
    v_p := nullif(it->>'piece_price','')::numeric;
    v_c := nullif(it->>'carton_price','')::numeric;
    v_w := nullif(it->>'wholesale_price','')::numeric;
    if v_p = 0 then v_p := null; end if;
    if v_c = 0 then v_c := null; end if;
    if v_w = 0 then v_w := null; end if;
    if v_p < 0 or v_c < 0 or v_w < 0 then raise exception 'bad price'; end if;
    if v_p is null and v_c is null and v_w is null then
      delete from public.warehouse_prices where product_id = p_pid and warehouse_id = v_wh;
    else
      insert into public.warehouse_prices (product_id, warehouse_id, piece_price, carton_price, wholesale_price, updated_at)
      values (p_pid, v_wh, v_p, v_c, v_w, now())
      on conflict (product_id, warehouse_id) do update
        set piece_price = excluded.piece_price,
            carton_price = excluded.carton_price,
            wholesale_price = excluded.wholesale_price,
            updated_at = now();
    end if;
    n := n + 1;
  end loop;
  return jsonb_build_object('product_id', p_pid, 'rows', n);
end $fn$;

-- ------------------------------------------------------------
-- 5) one call the sale screen can use for a single line
-- ------------------------------------------------------------
create or replace function public.wh_price(p_pid bigint, p_wh uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $fn$
declare r record;
begin
  select * into r from public.product_price_eff where product_id = p_pid and warehouse_id = p_wh;
  if not found then
    select * into r from public.product_price_eff
     where product_id = p_pid
       and warehouse_id = (select id from public.warehouses where is_default limit 1);
  end if;
  if not found then return jsonb_build_object('piece_price',0,'carton_price',0,'wholesale_price',0); end if;
  return jsonb_build_object(
    'piece_price', r.piece_price,
    'carton_price', r.carton_price,
    'wholesale_price', r.wholesale_price);
end $fn$;

revoke all on function public.product_prices(bigint) from public, anon;
revoke all on function public.admin_save_product_prices(bigint,jsonb) from public, anon;
revoke all on function public.wh_price(bigint,uuid) from public, anon;
grant execute on function public.product_prices(bigint) to authenticated;
grant execute on function public.admin_save_product_prices(bigint,jsonb) to authenticated;
grant execute on function public.wh_price(bigint,uuid) to authenticated;

notify pgrst, 'reload schema';

-- check: every product x active warehouse must return a row
select count(*) as price_rows from public.product_price_eff;

commit;

-- ============================================================
-- ROLLBACK (only if needed)
-- ============================================================
/*
begin;
drop function if exists public.wh_price(bigint,uuid);
drop function if exists public.admin_save_product_prices(bigint,jsonb);
drop function if exists public.product_prices(bigint);
drop view if exists public.product_price_eff;
drop table if exists public.warehouse_prices;
notify pgrst, 'reload schema';
commit;
*/
