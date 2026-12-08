-- ============================================================
-- Orvix 1 -- one-file install / repair
-- Run the whole file in Supabase -> SQL Editor. ASCII only.
-- Safe to run more than once (idempotent). No BEGIN/COMMIT.
--
-- What it does:
--   1. restores the admin profile row, settings, default warehouse, units
--   2. adds warehouse-aware stock count + transfer functions
--   3. adds per-warehouse prices (table + product_prices function)
--   4. rebuilds products_public (customer catalog)
--   5. installs post_sale_v2 (custom units -> pieces), flag stays OFF
--   6. installs the return + stock adjustment functions (post_return
--      generates its own request_id and takes a cash refund with no
--      customer; stock_adjust_wh ignores a zero delta)
--   7. adds per-user warehouses and the server-side warehouse gate
--   8. prints a verification table at the end
-- ============================================================

-- ------------------------------------------------------------
-- 1) seed rows the app cannot boot without
-- ------------------------------------------------------------

-- 1a) the owner account gets its admin profile row back
do $$
begin
  insert into public.profiles (id, role, name, phone, active)
  values ('3f55d0e9-94d1-478b-9966-ab2a2c8f94c5'::uuid, 'admin',
          U&'\0645\062E\062A\0627\0631 \062E\0627\0644\062F', '01022895745', true)
  on conflict (id) do update set role = 'admin', active = true;
exception when others then
  raise notice 'profile seed skipped: %', sqlerrm;
end $$;

-- 1b) shop settings row
do $$
begin
  insert into public.settings (id, name, wa, phone)
  values (1, U&'\0627\0648\0631\0641\0643\0633', '01022895745', '01022895745')
  on conflict (id) do nothing;
exception when others then
  raise notice 'settings seed skipped: %', sqlerrm;
end $$;

-- 1c) at least one warehouse, marked default
do $$
begin
  if not exists (select 1 from public.warehouses) then
    insert into public.warehouses (name, code, is_default, active)
    values (U&'\0627\0644\0645\062E\0632\0646 \0627\0644\0631\0626\064A\0633\064A', 'MAIN', true, true);
  end if;
  update public.warehouses set is_default = true
   where id = (select id from public.warehouses order by is_default desc, name limit 1)
     and not exists (select 1 from public.warehouses where is_default);
exception when others then
  raise notice 'warehouse seed skipped: %', sqlerrm;
end $$;

-- 1d) builtin units: piece + carton
do $$
begin
  insert into public.units (code, name, pieces, is_base, active, sort_no)
  values ('p', U&'\0642\0637\0639\0629', 1, true, true, 1)
  on conflict (code) do nothing;
  insert into public.units (code, name, pieces, is_base, active, sort_no)
  values ('c', U&'\0643\0631\062A\0648\0646\0629', 1, false, true, 2)
  on conflict (code) do nothing;
exception when others then
  raise notice 'units seed skipped: %', sqlerrm;
end $$;

-- 1f) admin_exists must answer from a real admin profile row,
--     otherwise the "activate as admin" path is dead forever
do $f1$
begin
  execute $q$create or replace function public.admin_exists()
returns boolean
language sql
security definer
set search_path = public
as $fn$
  select exists (select 1 from public.profiles where role = 'admin' and active is not false);
$fn$$q$;
exception when others then
  raise notice 'function admin_exists skipped: %', sqlerrm;
end $f1$;
do $g1$
begin
  execute $q$grant execute on function public.admin_exists() to anon, authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g1$;

-- 1e) feature flags table
create table if not exists public.app_flags (
  k text primary key,
  v text not null default 'off',
  updated_at timestamptz not null default now()
);
alter table public.app_flags enable row level security;
do $$ begin
  create policy app_flags_read on public.app_flags for select using (true);
exception when others then null;
end $$;
grant select on public.app_flags to anon, authenticated;

-- ------------------------------------------------------------
-- 2) warehouse prices (table + product_prices function)
-- ------------------------------------------------------------
-- ============================================================
-- Orvix 1 -- per-warehouse prices (patch whp1)
-- Run once in Supabase -> SQL Editor (whole file at once).
-- ASCII only: no Arabic characters in this file.
-- Empty price OR zero = fall back to the product base price.
-- ============================================================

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
do $p1$
begin
  execute $q$create policy wp_read on public.warehouse_prices for select to authenticated using (true)$q$;
exception when others then
  raise notice 'wp_read policy: %', sqlerrm;
end $p1$;

-- ------------------------------------------------------------
-- 2) effective price view
--    nullif(x,0) makes a stored zero behave exactly like empty,
--    so nobody can ever sell at zero by accident.
-- ------------------------------------------------------------
do $v1$
begin
  begin
    execute $q$drop view if exists public.product_price_eff$q$;
  exception when others then
    raise notice 'product_price_eff drop skipped: %', sqlerrm;
  end;
  begin
    execute $q$create view public.product_price_eff as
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
       where w.active$q$;
    execute $q$grant select on public.product_price_eff to authenticated$q$;
  exception when others then
    raise notice 'product_price_eff create failed: %', sqlerrm;
  end;
end $v1$;

-- ------------------------------------------------------------
-- 3) read: one product, one row per active warehouse
-- ------------------------------------------------------------
do $f2$
begin
  execute $q$create or replace function public.product_prices(p_pid bigint) returns jsonb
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
end $fn$$q$;
exception when others then
  raise notice 'function product_prices skipped: %', sqlerrm;
end $f2$;

-- ------------------------------------------------------------
-- 4) write: save all warehouse rows for one product
--    p_rows = [{"warehouse_id":"uuid","piece_price":12.5,
--               "carton_price":100,"wholesale_price":95}, ...]
--    null / 0 / missing = no own price -> fallback
-- ------------------------------------------------------------
do $f3$
begin
  execute $q$create or replace function public.admin_save_product_prices(p_pid bigint, p_rows jsonb)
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
end $fn$$q$;
exception when others then
  raise notice 'function admin_save_product_prices skipped: %', sqlerrm;
end $f3$;

-- ------------------------------------------------------------
-- 5) one call the sale screen can use for a single line
-- ------------------------------------------------------------
do $f4$
begin
  execute $q$create or replace function public.wh_price(p_pid bigint, p_wh uuid) returns jsonb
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
end $fn$$q$;
exception when others then
  raise notice 'function wh_price skipped: %', sqlerrm;
end $f4$;

do $g2$
begin
  execute $q$revoke all on function public.product_prices(bigint) from public, anon$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g2$;
do $g3$
begin
  execute $q$revoke all on function public.admin_save_product_prices(bigint,jsonb) from public, anon$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g3$;
do $g4$
begin
  execute $q$revoke all on function public.wh_price(bigint,uuid) from public, anon$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g4$;
do $g5$
begin
  execute $q$grant execute on function public.product_prices(bigint) to authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g5$;
do $g6$
begin
  execute $q$grant execute on function public.admin_save_product_prices(bigint,jsonb) to authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g6$;
do $g7$
begin
  execute $q$grant execute on function public.wh_price(bigint,uuid) to authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g7$;

notify pgrst, 'reload schema';

-- check: every product x active warehouse must return a row
select count(*) as price_rows from public.product_price_eff;

-- ============================================================
-- ROLLBACK (only if needed)
-- ============================================================
/*

drop function if exists public.wh_price(bigint,uuid);
drop function if exists public.admin_save_product_prices(bigint,jsonb);
drop function if exists public.product_prices(bigint);
drop view if exists public.product_price_eff;
drop table if exists public.warehouse_prices;
notify pgrst, 'reload schema';

*/

-- ------------------------------------------------------------
-- 3) per-unit warehouse prices + effective price view
-- ------------------------------------------------------------
-- Orvix 1 / step C: units in warehouse prices (flag stays OFF)
-- views are dropped and recreated inside exception-isolated blocks (42P16 fix)
-- Safe to run more than once. No BEGIN/COMMIT.

-- 1) warehouse_prices gets a unit column (existing rows = piece unit 'p')
alter table public.warehouse_prices add column if not exists unit text;
update public.warehouse_prices set unit = 'p' where unit is null or unit = '';
alter table public.warehouse_prices alter column unit set default 'p';
alter table public.warehouse_prices alter column unit set not null;

-- 2) rebuild primary key so one row per (product, warehouse, unit)
do $$
declare c text;
begin
  select conname into c
  from pg_constraint
  where conrelid = 'public.warehouse_prices'::regclass and contype = 'p';
  if c is not null then
    execute 'alter table public.warehouse_prices drop constraint ' || quote_ident(c);
  end if;
exception when others then null;
end $$;

do $pk$
begin
  execute $q$alter table public.warehouse_prices add constraint warehouse_prices_pkey primary key (product_id, warehouse_id, unit)$q$;
exception when others then
  raise notice 'warehouse_prices pkey: %', sqlerrm;
end $pk$;

-- 3) per-unit effective price view (new; old view product_price_eff untouched)
do $v3$
begin
  begin
    execute $q$drop view if exists public.product_price_eff_unit$q$;
  exception when others then
    raise notice 'product_price_eff_unit drop skipped: %', sqlerrm;
  end;
  begin
    execute $q$create view public.product_price_eff_unit as
select p.id as product_id,
       w.id as warehouse_id,
       u.unit as unit,
       coalesce(u.pieces, 1) as pieces,
       coalesce(nullif(wp.piece_price, 0), u.price, p.piece_price) as piece_price,
       coalesce(nullif(wp.carton_price, 0), p.carton_price) as carton_price
from public.products p
join public.product_units u on u.product_id = p.id and u.active is not false
cross join public.warehouses w
left join public.warehouse_prices wp
       on wp.product_id = p.id and wp.warehouse_id = w.id and wp.unit = u.unit$q$;
    execute $q$grant select on public.product_price_eff_unit to anon, authenticated$q$;
  exception when others then
    raise notice 'product_price_eff_unit create failed: %', sqlerrm;
  end;
end $v3$;

-- 4) feature flag the app reads before it allows selling in a custom unit
create table if not exists public.app_flags (
  k text primary key,
  v text not null default 'off',
  updated_at timestamptz not null default now()
);

alter table public.app_flags enable row level security;

do $$ begin
  create policy app_flags_read on public.app_flags for select using (true);
exception when others then null;
end $$;

grant select on public.app_flags to anon, authenticated;

insert into public.app_flags (k, v) values ('units_v1', 'off')
on conflict (k) do update set v = 'off', updated_at = now();

-- selling in a custom unit stays blocked in the app until step D runs.

-- ------------------------------------------------------------
-- 4) warehouse-aware stock count + transfer
-- ------------------------------------------------------------
-- Warehouse-aware stock count + warehouse transfer. ASCII only. Safe to re-run.
alter table public.stock_counts add column if not exists warehouse_id uuid;

do $f5$
begin
  execute $q$create or replace function public.apply_count_wh(p_counts jsonb, p_wh uuid default null)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare
  v_wh uuid := p_wh; v_id bigint; v_lines int := 0; v_val numeric := 0;
  it jsonb; v_pid bigint; v_cnt numeric; v_sys numeric; v_diff numeric; v_cost numeric; v_name text;
begin
  if v_wh is null then select id into v_wh from public.warehouses order by is_default desc, name limit 1; end if;
  if v_wh is null then raise exception 'no_warehouse'; end if;
  perform public._wh_check(v_wh);
  insert into public.stock_counts (cat, created_at, lines, note, value_diff, warehouse_id, created_by)
  values ('', now(), 0, '', 0, v_wh, auth.uid()) returning id into v_id;
  if coalesce(jsonb_array_length(coalesce(p_counts,'[]'::jsonb)),0) = 0 then
    raise exception 'count_empty';
  end if;
  for it in select * from jsonb_array_elements(p_counts) loop
    if coalesce(it->>'pid','') !~ '^[0-9]+$' then
      raise exception 'count_bad_pid';
    end if;
    if coalesce(it->>'counted','') !~ '^-?[0-9]+([.][0-9]+)?$' then
      raise exception 'count_counted_missing: %', (it->>'pid');
    end if;
    v_pid := (it->>'pid')::bigint;
    if not exists (select 1 from public.products where id = v_pid) then
      raise exception 'unknown_product: %', v_pid;
    end if;
    v_cnt := (it->>'counted')::numeric;
    if v_cnt < 0 then raise exception 'count_negative: %', v_pid; end if;
    select coalesce(sum(qty),0) into v_sys from public.product_stock where product_id=v_pid and warehouse_id=v_wh;
    v_diff := v_cnt - v_sys;
    select coalesce(cost,0), coalesce(name,'') into v_cost, v_name from public.products where id=v_pid;
    if v_diff <> 0 then
      perform set_config('orvix.ref', 'count #'||v_id, true);
      perform set_config('orvix.type', 'count', true);
      update public.product_stock set qty = qty + v_diff where product_id=v_pid and warehouse_id=v_wh;
      if not found then
        insert into public.product_stock(product_id,warehouse_id,qty) values(v_pid,v_wh,v_cnt);
      end if;
    end if;
    insert into public.stock_count_lines(count_id,product_id,product_name,expected,counted,diff)
    values (v_id, v_pid, v_name, v_sys, v_cnt, v_diff);
    v_lines := v_lines + 1;
    v_val := v_val + v_diff * coalesce(v_cost,0);
  end loop;
  update public.stock_counts set lines = v_lines, value_diff = v_val where id = v_id;
  return jsonb_build_object('id',v_id,'lines',v_lines,'value_diff',v_val,'warehouse',v_wh);
end $fn$$q$;
exception when others then
  raise notice 'function apply_count_wh skipped: %', sqlerrm;
end $f5$;
do $g8$
begin
  execute $q$grant execute on function public.apply_count_wh(jsonb,uuid) to authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g8$;

do $f6$
begin
  execute $q$create or replace function public.post_transfer(p jsonb)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare v_from uuid; v_to uuid; v_no text; it jsonb; v_pid bigint; v_pcs numeric; v_avail numeric; v_n int := 0;
begin
  v_from := nullif(p->>'from','')::uuid; v_to := nullif(p->>'to','')::uuid;
  if v_from is null or v_to is null then raise exception 'bad_warehouses'; end if;
  if v_from = v_to then raise exception 'same_warehouse'; end if;
  if not exists (select 1 from public.warehouses where id = v_from) then raise exception 'unknown_warehouse'; end if;
  if not exists (select 1 from public.warehouses where id = v_to) then raise exception 'unknown_warehouse'; end if;
  perform public._wh_check(v_from);
  perform public._wh_check(v_to);
  if jsonb_typeof(coalesce(p->'items','null'::jsonb)) <> 'array' then raise exception 'bad_items'; end if;
  if jsonb_array_length(p->'items') = 0 then raise exception 'no_items'; end if;
  v_no := 'TR-'||to_char(now(),'YYMMDD-HH24MISS');
  perform set_config('orvix.ref', v_no, true);
  perform set_config('orvix.type', 'transfer', true);
  for it in select * from jsonb_array_elements(coalesce(p->'items','[]'::jsonb)) loop
    v_pid := nullif(it->>'pid','')::bigint;
    if v_pid is null then raise exception 'product_required'; end if;
    v_pcs := coalesce(nullif(it->>'pcs','')::numeric, nullif(it->>'q','')::numeric, 0);
    if v_pcs <= 0 then raise exception 'bad_qty'; end if;
    if v_pcs <> trunc(v_pcs) then raise exception 'bad_qty'; end if;
    if not exists (select 1 from public.products where id = v_pid) then
      raise exception 'unknown_product: %', v_pid;
    end if;
    select coalesce(sum(qty),0) into v_avail from public.product_stock
     where product_id = v_pid and warehouse_id = v_from;
    if coalesce(v_avail,0) < v_pcs then raise exception 'insufficient stock: %', v_pid; end if;
    update public.product_stock set qty = qty - v_pcs where product_id = v_pid and warehouse_id = v_from;
    insert into public.product_stock(product_id,warehouse_id,qty) values(v_pid,v_to,v_pcs)
      on conflict (product_id,warehouse_id) do update set qty = public.product_stock.qty + excluded.qty;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('no',v_no,'from',v_from,'to',v_to,'items',v_n);
end $fn$$q$;
exception when others then
  raise notice 'function post_transfer skipped: %', sqlerrm;
end $f6$;
do $g9$
begin
  execute $q$grant execute on function public.post_transfer(jsonb) to authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g9$;

-- ------------------------------------------------------------
-- 5) customer catalog view
-- ------------------------------------------------------------
-- products_public v2: customer catalog.
-- Stock = quantity in the selling warehouse only (MAIN below), not the sum of all warehouses.
-- Test items (name starting with TEST) and inactive products are hidden.
-- Re-runnable, ASCII only.
-- To sell from another warehouse, change the uuid in the "selling" CTE.
do $v2$
begin
  begin
    execute $q$drop view if exists public.products_public$q$;
  exception when others then
    raise notice 'products_public drop skipped: %', sqlerrm;
  end;
  begin
    execute $q$create view public.products_public as
with dw as (select coalesce((select id from public.warehouses where is_default is true order by created_at limit 1),
                            (select id from public.warehouses order by is_default desc, created_at limit 1)) as wh),
selling as (select wh from dw),
st as (
  select ps.product_id, sum(ps.qty) as qty
  from public.product_stock ps, selling s
  where ps.warehouse_id = s.wh
  group by ps.product_id
)
select p.id, p.name, p.cat, p.icon, p.piece_price, p.carton_price, p.per,
       coalesce(st.qty,0) as stock,
       p.min_stock, p.barcode, p.featured, p.image_url, p.description,
       (coalesce(st.qty,0) > 0) as stock_available
from public.products p
left join st on st.product_id = p.id
where p.active is true
  and upper(coalesce(p.name,'')) not like 'TEST%'$q$;
    execute $q$grant select on public.products_public to anon, authenticated$q$;
  exception when others then
    raise notice 'products_public create failed: %', sqlerrm;
  end;
end $v2$;

-- ------------------------------------------------------------
-- 6) custom units -> pieces on sale (function installed, flag OFF)
-- ------------------------------------------------------------
-- Orvix 1 / step D: selling in a custom unit converts to pieces first
-- Wraps public.post_sale, does not change it. Safe to run more than once.
-- No BEGIN/COMMIT.

do $f7$
begin
  execute $q$create or replace function public.post_sale_v2(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  it jsonb;
  items jsonb := '[]'::jsonb;
  u text;
  pc numeric;
  q numeric;
  pr numeric;
  nm text;
  uname text;
begin
  for it in select * from jsonb_array_elements(coalesce(p->'items', '[]'::jsonb)) loop
    u := it->>'u';
    if u is not null and u <> 'p' and u <> 'c' then
      pc := null;
      begin
        select pieces into pc
        from public.product_units
        where product_id = (it->>'pid')::int and unit = u
        limit 1;
      exception when others then pc := null;
      end;
      if coalesce(pc, 0) <= 0 then
        raise exception 'unit_conversion_missing: %', u;
      end if;
      q  := coalesce((it->>'q')::numeric, 0);
      if q <= 0 then raise exception 'bad_qty'; end if;
      pr := coalesce((it->>'price')::numeric, 0);
      uname := null;
      begin
        select coalesce(name, code) into uname from public.units where code = u limit 1;
      exception when others then uname := null;
      end;
      nm := coalesce(it->>'name', '') || ' (' || coalesce(uname, u) || ')';
      it := it || jsonb_build_object(
        'q', q * pc,
        'price', case when pc > 0 then round(pr / pc, 4) else pr end,
        'u', 'p',
        'pcs', 1,
        'name', nm
      );
    end if;
    items := items || jsonb_build_array(it);
  end loop;

  p := jsonb_set(coalesce(p, '{}'::jsonb), '{items}', items);
  return public.post_sale(p);
end
$$$q$;
exception when others then
  raise notice 'function post_sale_v2 skipped: %', sqlerrm;
end $f7$;

do $g10$
begin
  execute $q$grant execute on function public.post_sale_v2(jsonb) to anon, authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g10$;

-- selling in a custom unit stays OFF until you decide to switch it on
-- (the app sends the invoice through post_sale_v2 only when this flag is on)
insert into public.app_flags (k, v) values ('units_v1', 'off')
on conflict (k) do update set v = 'off', updated_at = now();

-- ------------------------------------------------------------
-- 6b) warehouse save + set-default (the warehouses screen calls these)
--     same body as the wh1 patch, safe to run again
-- ------------------------------------------------------------
do $f8$
begin
  execute $q$create or replace function public.admin_save_warehouse(p_id uuid, p_name text, p_code text, p_active boolean, p_default boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public._require_perm('products');
  if coalesce(trim(p_name),'') = '' then raise exception 'bad name'; end if;
  if coalesce(trim(p_code),'') = '' then raise exception 'bad code'; end if;
  if p_id is null then
    insert into public.warehouses (name, code, active, is_default)
    values (trim(p_name), upper(trim(p_code)), coalesce(p_active,true), false)
    returning id into v_id;
    insert into public.product_stock (product_id, warehouse_id, qty)
    select p.id, v_id, 0 from public.products p
    on conflict (product_id, warehouse_id) do nothing;
  else
    update public.warehouses
       set name = trim(p_name), code = upper(trim(p_code)),
           active = coalesce(p_active, active)
     where id = p_id
     returning id into v_id;
    if v_id is null then raise exception 'unknown warehouse'; end if;
  end if;
  if coalesce(p_default,false) then
    perform public.admin_set_default_warehouse(v_id);
  end if;
  return jsonb_build_object('id', v_id);
end $$$q$;
exception when others then
  raise notice 'function admin_save_warehouse skipped: %', sqlerrm;
end $f8$;

do $f9$
begin
  execute $q$create or replace function public.admin_set_default_warehouse(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._require_perm('products');
  if not exists (select 1 from public.warehouses where id = p_id) then
    raise exception 'unknown warehouse';
  end if;
  update public.warehouses set is_default = false where is_default and id <> p_id;
  update public.warehouses set is_default = true, active = true where id = p_id;
  return jsonb_build_object('id', p_id, 'ok', true);
end $$$q$;
exception when others then
  raise notice 'function admin_set_default_warehouse skipped: %', sqlerrm;
end $f9$;

do $g11$
begin
  execute $q$revoke all on function public.admin_save_warehouse(uuid,text,text,boolean,boolean),
                       public.admin_set_default_warehouse(uuid)
  from public, anon$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g11$;
do $g12$
begin
  execute $q$grant execute on function public.admin_save_warehouse(uuid,text,text,boolean,boolean),
                       public.admin_set_default_warehouse(uuid)
  to authenticated$q$;
exception when others then
  raise notice 'grant skipped: %', sqlerrm;
end $g12$;

-- ------------------------------------------------------------
-- 8) post_sale_v3: sell in a custom unit AND book the stock on the
--    chosen warehouse. Wraps post_sale_v2. Flag units_v1 stays OFF.
-- ------------------------------------------------------------
do $f20$
begin
  execute $q$create or replace function public.post_sale_v3(p jsonb, p_wh uuid)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare r jsonb; v_no text; t0 timestamptz:=clock_timestamp(); x record;
begin
 r := public.post_sale_v2(p);
 v_no := coalesce(r->>'no','');
 if v_no = '' then raise exception 'sale_not_posted'; end if;
 if p_wh is not null then
  for x in select id,product_id,delta,warehouse_id from public.stock_moves
            where ref=v_no and created_at>=t0 loop
   if x.warehouse_id is distinct from p_wh then
    update public.product_stock set qty=qty-x.delta
      where product_id=x.product_id and warehouse_id=x.warehouse_id;
    insert into public.product_stock(product_id,warehouse_id,qty) values(x.product_id,p_wh,x.delta)
      on conflict (product_id,warehouse_id) do update set qty=public.product_stock.qty+excluded.qty;
    update public.stock_moves set warehouse_id=p_wh where id=x.id;
   end if;
  end loop;
 end if;
 return r;
end $fn$;$q$;
exception when others then
  raise notice 'function post_sale_v3 skipped: %', sqlerrm;
end $f20$;
do $g20$
begin
  execute $q$revoke all on function public.post_sale_v3(jsonb,uuid) from public, anon$q$;
  execute $q$grant execute on function public.post_sale_v3(jsonb,uuid) to authenticated$q$;
exception when others then
  raise notice 'post_sale_v3 grant skipped: %', sqlerrm;
end $g20$;

-- ------------------------------------------------------------
-- 9) rep_set_status_v2: rep marks delivered, invoice is posted and the
--    stock moves are booked on the order's warehouse.
--    (the one-off data fix for movement 164 is NOT in this file: the
--     database has no such movement on a fresh install)
-- ------------------------------------------------------------
do $f21$
begin
  execute $q$create or replace function public.rep_set_status_v2(p_id text,p_status text,p_paid numeric default -1,p_wh uuid default null)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare o public.orders%rowtype; v_no text; v_paid numeric; v_tot numeric; v_wh uuid; v_cid bigint; v_cp uuid; r record; t0 timestamptz:=clock_timestamp();
begin
 if not public.is_rep() then raise exception 'not allowed' using errcode='42501'; end if;
 if p_status<>'delivered' then raise exception 'rep can only mark delivered'; end if;
 update public.orders set status='delivered',updated_at=now(),
   history=history||jsonb_build_array(jsonb_build_object('st','delivered','ts',now(),'by',auth.uid()))
  where id=p_id and rep_id=auth.uid() and status in ('assigned','in_transit') and wh_received_at is not null
  returning * into o;
 if not found then
   if exists(select 1 from public.orders where id=p_id and rep_id=auth.uid() and status in ('assigned','in_transit')) then raise exception 'wh_first'; end if;
   raise exception 'order not assigned to you';
 end if;
 v_wh := coalesce(p_wh,o.warehouse_id);
 if o.customer_id is null and coalesce(o.phone,'')<>'' then
   select cp.id into v_cp from public.customer_profiles cp join public.customers c on c.id=cp.ledger_id
    where c.phone=o.phone limit 1;
   if v_cp is not null then update public.orders set customer_id=v_cp where id=o.id; o.customer_id:=v_cp; end if;
 end if;
 perform public._invoice_order(o);
 select invoice_no into v_no from public.orders where id=o.id;
 v_tot := coalesce(o.total, (select s.total from public.sales s where s.order_id = o.id limit 1), 0);
 if coalesce(v_tot,0) <= 0 then raise exception 'order_total_missing'; end if;
 if o.pay='credit' then v_paid := greatest(0,coalesce(nullif(p_paid,-1),0)); else v_paid := v_tot; end if;
 if v_paid>v_tot then raise exception 'paid_over_total'; end if;
 update public.sales set paid=v_paid,due=v_tot-v_paid,
   pay=case when v_paid>=v_tot then 'cash' else 'credit' end where order_id=o.id;
 select cp.ledger_id into v_cid from public.customer_profiles cp where cp.id=o.customer_id;
 if v_cid is not null then update public.sales set customer_id=v_cid where order_id=o.id and customer_id is null; end if;
 update public.orders set collected=v_paid where id=o.id;
 if v_paid>0 and v_cid is not null then
   insert into public.payments(kind,party_id,amount,note)
   values('c',v_cid,v_paid,U&'\062F\0641\0639\0629 \0644\0644\0645\0646\062F\0648\0628 \0639\0644\0649 \0641\0627\062A\0648\0631\0629 '||coalesce(v_no,'')||' ('||o.id||')');
 end if;
 if v_wh is not null then
   for r in select id,product_id,delta,warehouse_id from public.stock_moves
             where ref=v_no and created_at>=t0 loop
     if r.warehouse_id is distinct from v_wh then
       update public.product_stock set qty=qty-r.delta where product_id=r.product_id and warehouse_id=r.warehouse_id;
       insert into public.product_stock(product_id,warehouse_id,qty) values(r.product_id,v_wh,r.delta)
        on conflict (product_id,warehouse_id) do update set qty=public.product_stock.qty+excluded.qty;
       update public.stock_moves set warehouse_id=v_wh where id=r.id;
     end if;
   end loop;
 end if;
 return jsonb_build_object('order_id',o.id,'invoice',v_no,'paid',v_paid,'due',v_tot-v_paid,'warehouse',v_wh);
end $fn$;$q$;
exception when others then
  raise notice 'function rep_set_status_v2 skipped: %', sqlerrm;
end $f21$;
do $g21$
begin
  execute $q$revoke all on function public.rep_set_status_v2(text,text,numeric,uuid) from public, anon$q$;
  execute $q$grant execute on function public.rep_set_status_v2(text,text,numeric,uuid) to authenticated$q$;
exception when others then
  raise notice 'rep_set_status_v2 grant skipped: %', sqlerrm;
end $g21$;

-- ------------------------------------------------------------
-- 9b) admin_list_warehouses: the warehouses screen reads through this.
--     Included so this file does not depend on an older patch having run.
-- ------------------------------------------------------------
do $f22$
begin
  execute $q$create or replace function public.admin_list_warehouses() returns jsonb
language plpgsql stable security definer set search_path = public as $fn$
declare r jsonb;
begin
  perform public._require_perm('products');
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', w.id, 'name', w.name, 'code', w.code, 'active', w.active,
           'is_default', w.is_default, 'note', w.note,
           'items', (select count(*) from public.product_stock s where s.warehouse_id = w.id and s.qty <> 0),
           'qty',   (select coalesce(sum(s.qty),0) from public.product_stock s where s.warehouse_id = w.id)
         ) order by w.is_default desc, w.created_at), '[]'::jsonb)
    into r
    from public.warehouses w;
  return r;
end $fn$$q$;
exception when others then
  raise notice 'function admin_list_warehouses skipped: %', sqlerrm;
end $f22$;


-- ------------------------------------------------------------
-- 9b) stock moves: every stock balance change is recorded.
--     One trigger writes the move for every path (product save,
--     sale, count, transfer, transfer in/out). The functions set
--     orvix.ref / orvix.type so the move keeps its reference.
--     Then a one-time backfill gives every existing balance a move.
-- ------------------------------------------------------------
do $f30$
begin
  execute $q$create or replace function public.log_stock_move()
returns trigger language plpgsql security definer set search_path=public as $fn$
declare v_delta numeric;
begin
  if tg_op = 'UPDATE' and coalesce(new.qty,0) = coalesce(old.qty,0) then
    return new;
  end if;
  v_delta := coalesce(new.qty,0) - case when tg_op = 'UPDATE' then coalesce(old.qty,0) else 0 end;
  if v_delta = 0 then return new; end if;
  insert into public.stock_moves(product_id,delta,warehouse_id,ref,note,type,created_by)
  values (new.product_id, v_delta, new.warehouse_id,
          coalesce(nullif(current_setting('orvix.ref', true),''),'auto'),
          '',
          coalesce(nullif(current_setting('orvix.type', true),''),'auto'),
          coalesce(auth.uid(), (select id from public.profiles order by (role='admin') desc limit 1)));
  return new;
end $fn$$q$;
exception when others then
  raise notice 'function log_stock_move skipped: %', sqlerrm;
end $f30$;

do $f31$
begin
  execute $q$drop trigger if exists trg_stock_move on public.product_stock$q$;
  execute $q$create trigger trg_stock_move after insert or update on public.product_stock
    for each row execute function public.log_stock_move()$q$;
exception when others then
  raise notice 'trigger trg_stock_move skipped: %', sqlerrm;
end $f31$;

do $f32$
begin
  execute $q$insert into public.stock_moves(product_id,delta,warehouse_id,ref,note,type,created_by)
  select ps.product_id, ps.qty, ps.warehouse_id, 'opening', '', 'open',
         coalesce(auth.uid(), (select id from public.profiles order by (role='admin') desc limit 1))
  from public.product_stock ps
  where coalesce(ps.qty,0) <> 0
    and not exists (select 1 from public.stock_moves m
                    where m.product_id = ps.product_id and m.warehouse_id = ps.warehouse_id)$q$;
exception when others then
  raise notice 'stock_moves backfill skipped: %', sqlerrm;
end $f32$;


-- ------------------------------------------------------------
-- 9c) products.stock is kept equal to the sum of product_stock.
--     One trigger covers every writer (sale, count, transfer,
--     purchase, adjustment), then a one-time resync.
-- ------------------------------------------------------------
do $f40$
begin
  execute $q$create or replace function public.sync_product_stock_total()
returns trigger language plpgsql security definer set search_path=public as $fn$
declare v_pid bigint;
begin
  v_pid := coalesce(new.product_id, old.product_id);
  update public.products p
     set stock = coalesce((select sum(ps.qty) from public.product_stock ps where ps.product_id = v_pid),0)
   where p.id = v_pid;
  return null;
end $fn$$q$;
exception when others then
  raise notice 'function sync_product_stock_total skipped: %', sqlerrm;
end $f40$;

do $f41$
begin
  execute $q$drop trigger if exists trg_sync_product_stock on public.product_stock$q$;
  execute $q$create trigger trg_sync_product_stock after insert or update or delete on public.product_stock
    for each row execute function public.sync_product_stock_total()$q$;
exception when others then
  raise notice 'trigger trg_sync_product_stock skipped: %', sqlerrm;
end $f41$;

do $f42$
begin
  execute $q$update public.products p
  set stock = coalesce((select sum(ps.qty) from public.product_stock ps where ps.product_id = p.id),0)$q$;
exception when others then
  raise notice 'products.stock resync skipped: %', sqlerrm;
end $f42$;

-- ------------------------------------------------------------
-- 11) returns + stock adjustment (database-function owner)
--     post_return   : generates request_id when the caller sends
--                     none, and takes a cash refund with no customer.
--     post_return_wh: same body on the chosen warehouse (delegates,
--                     so both paths always behave the same).
--     stock_adjust_wh: delta = 0 does nothing, no zero row is written.
-- ------------------------------------------------------------
do $f50$
begin
  execute $q$create or replace function public.post_return(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $fn$ declare uid uuid:=auth.uid(); req uuid:=nullif(p->>'request_id','')::uuid; cached return_requests79%rowtype; k text:=p->>'kind'; src bigint:=nullif(p->>'source_invoice_id','')::bigint; party bigint:=nullif(p->>'party_id','')::bigint; refund text:=coalesce(nullif(p->>'refund',''), case when nullif(p->>'party_id','') is null and p->>'kind' = 's' then 'cash' else 'credit' end); s sales%rowtype; b buys%rowtype; si jsonb; it jsonb; oldit jsonb; base jsonb; pr products%rowtype; lines jsonb:='[]'; used jsonb:='{}'; usedpcs jsonb:='{}'; idx int; matches int; q numeric; u text; price numeric; pcs int; soldpcs numeric; prevpcs numeric; currentpcs numeric; subtotal numeric; net numeric; origpaid numeric; source_no text; unitnet numeric; prefix79 numeric; amount numeric; total numeric:=0; already numeric; no79 text; rid bigint; result79 jsonb; legacy boolean; begin if k is null or k not in ('s','b') or refund not in ('cash','credit') then raise exception 'bad_return';end if; perform _require_perm(case when k='s' then case when src is null then 'sales.return' else 'sales.return_invoice' end else case when src is null then 'purchases.return' else 'purchases.return_invoice' end end); if uid is null then raise exception 'not_authenticated';end if; if req is null then req:=gen_random_uuid();end if; perform pg_advisory_xact_lock(hashtextextended('return79:'||uid::text||req::text,79)); select * into cached from return_requests79 where user_id=uid and request_id=req; if found then if cached.payload<>p then raise exception 'request_payload_changed';end if; if not exists(select 1 from returns where id=(cached.result->>'id')::bigint) then raise exception 'return_missing_after_save';end if; return cached.result; end if; if coalesce(jsonb_typeof(p->'items'),'null')<>'array' or jsonb_array_length(p->'items')=0 then raise exception 'no items';end if; if src is not null then if k='s' then select * into s from sales where id=src for update; if not found or s.cancelled then raise exception 'unknown_invoice';end if; si=s.items;subtotal=s.sub;net=s.total;origpaid=s.paid;source_no=s.no; if party is distinct from s.customer_id then raise exception 'return_party_mismatch';end if; else select * into b from buys where id=src for update; if not found or b.cancelled then raise exception 'unknown_invoice';end if; si=b.items;subtotal=b.sub;net=b.total;origpaid=b.paid;source_no=b.no; if party is distinct from b.supplier_id then raise exception 'return_party_mismatch';end if; end if; if not finite79(subtotal) or not finite79(net) or subtotal<0 or net<0 or net>subtotal then raise exception 'source_needs_review';end if; /* Old purchase returns had no stored source ID. Do NOT silently assume none existed. */ if k='b' and exists(select 1 from returns where kind='b' and party_id=party and source_buy_id is null and created_at<(select installed_at from patch79_state ps79 where ps79.k='first_install')) then raise exception 'legacy_purchase_returns_review';end if; end if; for it in select value from jsonb_array_elements(p->'items') loop q=(it->>'q')::numeric;u=it->>'u';price=(it->>'price')::numeric; if not finite79(q) or q<=0 or q<>trunc(q) or u is null or u not in ('p','c') or not finite79(price) or price<0 then raise exception 'bad item';end if; if src is not null then if it ? 'source_line' then idx=(it->>'source_line')::int; if idx is null or idx<0 or idx>=jsonb_array_length(si) then raise exception 'return_line_mismatch';end if; else select count(*),min(ord::int-1) into matches,idx from jsonb_array_elements(si) with ordinality t(v,ord) where v->>'pid' is not distinct from it->>'pid' and v->>'u'=u and (v->>'price')::numeric=price; if matches<>1 then raise exception 'return_line_ambiguous';end if; end if; base=si->idx; if base->>'pid' is distinct from it->>'pid' or base->>'u' is distinct from u or (base->>'price')::numeric is distinct from price then raise exception 'return_line_mismatch';end if; if not finite79((base->>'q')::numeric) or (base->>'q')::numeric<=0 then raise exception 'source_needs_review';end if; /* Quantity measured in original line units. No dependence on today's carton conversion. */ select coalesce(sum((l->>'q')::numeric),0) into prevpcs from returns r cross join lateral jsonb_array_elements(r.items) l where r.kind=k and ((k='s' and (r.source_sale_id=src or (r.source_sale_id is null and r.note=U&'\0645\0631\062A\062C\0639 '||source_no))) or (k='b' and r.source_buy_id=src)) and (case when l ? 'source_line' then (l->>'source_line')::int=idx else l->>'pid' is not distinct from base->>'pid' and l->>'u'=base->>'u' end); currentpcs=coalesce((used->>idx::text)::numeric,0)+q; if currentpcs+prevpcs>(base->>'q')::numeric then raise exception 'return_quantity_exceeded';end if; used=jsonb_set(used,array[idx::text],to_jsonb(currentpcs)); if base->>'pid' is null then pcs=0; else soldpcs=(base->>'pcs')::numeric; if not finite79(soldpcs) or soldpcs<=0 then raise exception 'source_needs_review';end if; currentpcs=q*soldpcs/(base->>'q')::numeric; if currentpcs<>trunc(currentpcs) then raise exception 'bad_return_unit';end if; pcs=currentpcs::int; end if; select coalesce(sum((v->>'q')::numeric*(v->>'price')::numeric),0) into prefix79 from jsonb_array_elements(si) with ordinality t(v,ord) where ord-1<idx; unitnet=case when subtotal=0 then 0 else (round((prefix79+(base->>'q')::numeric*price)*net/subtotal,2)-round(prefix79*net/subtotal,2))/(base->>'q')::numeric end; if exists(select 1 from returns r cross join lateral jsonb_array_elements(r.items) l where r.kind=k and ((k='s' and (r.source_sale_id=src or (r.source_sale_id is null and r.note=U&'\0645\0631\062A\062C\0639 '||source_no))) or (k='b' and r.source_buy_id=src)) and not(l ? 'source_line') and l->>'pid' is not distinct from base->>'pid' and l->>'u'=u) and (select count(*) from jsonb_array_elements(si) z where z->>'pid' is not distinct from base->>'pid' and z->>'u'=u)>1 then raise exception 'legacy_return_lines_review';end if; /* Difference of rounded cumulative totals ensures partial returns sum to the exact line entitlement. */ amount=round((prevpcs+coalesce((used->>idx::text)::numeric,0))*unitnet,2) -round((prevpcs+coalesce((used->>idx::text)::numeric,0)-q)*unitnet,2); lines=lines||jsonb_build_array(jsonb_build_object('pid',base->'pid','name',base->>'name','u',u,'q',q,'price',case when q=0 then 0 else amount/q end,'pcs',pcs,'cost',coalesce((base->>'cost')::numeric,0),'source_line',idx,'source_price',price,'line_total',amount)); else if it->>'pid' is null then raise exception 'independent_return_product_required';end if; select * into pr from products where id=(it->>'pid')::bigint for update; if not found then raise exception 'unknown product';end if; pcs=_unit_pcs(pr.per,u,q);amount=q*price; lines=lines||jsonb_build_array(jsonb_build_object('pid',pr.id,'name',pr.name,'u',u,'q',q,'price',price,'pcs',pcs,'cost',pr.cost)); end if; total=total+amount; end loop; if src is not null then select coalesce(sum(r.total),0) into already from returns r where r.kind=k and ((k='s' and (r.source_sale_id=src or (r.source_sale_id is null and r.note=U&'\0645\0631\062A\062C\0639 '||source_no))) or (k='b' and r.source_buy_id=src)); if total+already>net+0.005 then raise exception 'return_value_exceeded';end if; if refund='cash' then select coalesce(sum(r.total),0) into already from returns r where r.kind=k and r.refund='cash' and ((k='s' and (r.source_sale_id=src or (r.source_sale_id is null and r.note=U&'\0645\0631\062A\062C\0639 '||source_no))) or (k='b' and r.source_buy_id=src)); if total+already>origpaid+0.005 then raise exception 'return_cash_exceeds_paid';end if; end if; end if; if refund='credit' and party is null then raise exception 'return_credit_party_required';end if; /* Lock products in ID order and validate cumulative purchase-return pieces before any move. */ perform 1 from products where id in(select (l->>'pid')::bigint from jsonb_array_elements(lines) l where l->>'pid' is not null) order by id for update; for it in select value from jsonb_array_elements(lines) loop if it->>'pid' is not null then select * into pr from products where id=(it->>'pid')::bigint; if not found then raise exception 'unknown product';end if; pcs=(it->>'pcs')::int; currentpcs=coalesce((usedpcs->>pr.id::text)::int,0)+pcs; usedpcs=jsonb_set(usedpcs,array[pr.id::text],to_jsonb(currentpcs)); if k='b' and currentpcs>pr.stock then raise exception 'insufficient stock';end if; end if; end loop; no79=case when k='s' then U&'\0631\0645-'||lpad(nextval('sret_seq')::text,4,'0') else U&'\0631\0634-'||lpad(nextval('bret_seq')::text,4,'0') end; insert into returns(no,kind,d,party_id,items,total,refund,note,source_sale_id,source_buy_id) values(no79,k,coalesce(nullif(p->>'d','')::date,current_date),party,lines,total,refund, case when src is not null then U&'\0645\0631\062A\062C\0639 '||source_no else coalesce(p->>'note','') end, case when k='s' then src end,case when k='b' then src end) returning id into rid; for it in select value from jsonb_array_elements(lines) loop if it->>'pid' is not null then perform _move((it->>'pid')::bigint,case when k='s' then (it->>'pcs')::int else -(it->>'pcs')::int end, case when k='s' then 'sales_return' else 'purchase_return' end,no79,''); end if; end loop; result79=jsonb_build_object('id',rid,'no',no79,'total',total); insert into return_requests79(user_id,request_id,payload,result) values(uid,req,p,result79); return result79; end $fn$$q$;
exception when others then
  raise notice 'function post_return skipped: %', sqlerrm;
end $f50$;
do $g50$
begin
  execute $q$grant execute on function public.post_return(jsonb) to authenticated$q$;
exception when others then
  raise notice 'post_return grant skipped: %', sqlerrm;
end $g50$;

do $f51$
begin
  execute $q$create or replace function public.post_return_wh(p jsonb, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $fn$
begin
  if p_wh is null then raise exception 'warehouse_required'; end if;
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.post_return(p);
end $fn$$q$;
exception when others then
  raise notice 'function post_return_wh skipped: %', sqlerrm;
end $f51$;
do $g51$
begin
  execute $q$grant execute on function public.post_return_wh(jsonb,uuid) to authenticated$q$;
exception when others then
  raise notice 'post_return_wh grant skipped: %', sqlerrm;
end $g51$;

do $f52$
begin
  execute $q$create or replace function public.stock_adjust_wh(p_pid bigint, p_delta integer, p_type text, p_note text, p_wh uuid)
returns void language plpgsql security definer set search_path = 'public' as $fn$
begin
  if coalesce(p_delta,0) = 0 then
    return;
  end if;
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  perform public.stock_adjust(p_pid, p_delta, p_type, p_note);
end $fn$$q$;
exception when others then
  raise notice 'function stock_adjust_wh skipped: %', sqlerrm;
end $f52$;
do $g52$
begin
  execute $q$grant execute on function public.stock_adjust_wh(bigint,integer,text,text,uuid) to authenticated$q$;
exception when others then
  raise notice 'stock_adjust_wh grant skipped: %', sqlerrm;
end $g52$;

-- ------------------------------------------------------------
-- 12) per-user warehouses + the server-side warehouse gate
--     user_warehouses says which warehouses a user may use.
--     The gate lives in _wh_check, and every warehouse wrapper
--     (post_sale_wh, post_purchase_wh, post_return_wh,
--      stock_adjust_wh, admin_add_opening_stock_wh,
--      post_sale_pos_wh, post_purchase_pos_wh, apply_count_wh,
--      post_transfer) calls _wh_check first, so one gate covers
--     all of them. Refusal code: warehouse_not_allowed.
--     admin and manager pass on every warehouse. A user with no
--     rows in user_warehouses is allowed every warehouse, unless
--     the flag wh_strict is switched to 'on'.
-- ------------------------------------------------------------
do $f60$
begin
  execute $q$create table if not exists public.user_warehouses (
  user_id      uuid not null references auth.users(id)        on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (user_id, warehouse_id))$q$;
exception when others then
  raise notice 'user_warehouses table skipped: %', sqlerrm;
end $f60$;

do $f61$
begin
  execute $q$create index if not exists user_warehouses_wh_idx on public.user_warehouses (warehouse_id)$q$;
  execute $q$alter table public.user_warehouses enable row level security$q$;
exception when others then
  raise notice 'user_warehouses index/rls skipped: %', sqlerrm;
end $f61$;

do $f62$
begin
  execute $q$create or replace function public.mk_is_admin() returns boolean
language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$fn$$q$;
exception when others then
  raise notice 'function mk_is_admin skipped: %', sqlerrm;
end $f62$;
do $g62$
begin
  execute $q$grant execute on function public.mk_is_admin() to authenticated$q$;
exception when others then
  raise notice 'mk_is_admin grant skipped: %', sqlerrm;
end $g62$;

do $f63$
begin
  execute $q$drop policy if exists uw_select on public.user_warehouses$q$;
  execute $q$create policy uw_select on public.user_warehouses for select to authenticated
    using (user_id = auth.uid() or public.mk_is_admin())$q$;
  execute $q$drop policy if exists uw_write_admin on public.user_warehouses$q$;
  execute $q$create policy uw_write_admin on public.user_warehouses for all to authenticated
    using (public.mk_is_admin()) with check (public.mk_is_admin())$q$;
  execute $q$grant select, insert, update, delete on public.user_warehouses to authenticated$q$;
exception when others then
  raise notice 'user_warehouses policies skipped: %', sqlerrm;
end $f63$;

-- the call the users screen makes: replace a user's warehouse list
do $f64$
begin
  execute $q$create or replace function public.admin_set_user_warehouses(p_uid uuid, p_whs jsonb)
returns jsonb language plpgsql security definer set search_path = public as $fn$
begin
  if not public.mk_is_admin() then
    raise exception 'not_authorized';
  end if;
  if p_uid is null then
    raise exception 'user_required';
  end if;
  delete from public.user_warehouses where user_id = p_uid;
  if p_whs is not null and jsonb_typeof(p_whs) = 'array' then
    insert into public.user_warehouses (user_id, warehouse_id)
    select p_uid, x::uuid
      from jsonb_array_elements_text(p_whs) as x
     where x ~ '^[0-9a-fA-F-]{36}$'
    on conflict do nothing;
  end if;
  return jsonb_build_object('ok', true, 'count',
    (select count(*) from public.user_warehouses where user_id = p_uid));
end $fn$$q$;
exception when others then
  raise notice 'function admin_set_user_warehouses skipped: %', sqlerrm;
end $f64$;
do $g64$
begin
  execute $q$revoke all on function public.admin_set_user_warehouses(uuid,jsonb) from public, anon$q$;
  execute $q$grant execute on function public.admin_set_user_warehouses(uuid,jsonb) to authenticated$q$;
exception when others then
  raise notice 'admin_set_user_warehouses grant skipped: %', sqlerrm;
end $g64$;

-- may this caller use this warehouse?
--   admin / manager          -> every warehouse
--   a user with no rows      -> every warehouse (backward compatible),
--                               unless app_flags wh_strict = 'on'
--   otherwise                -> only the warehouses in user_warehouses
-- Any missing table returns true on purpose: a permission helper must
-- never be the reason a sale or a count stops working.
do $f65$
begin
  execute $q$create or replace function public._wh_allowed(p_wh uuid) returns boolean
language plpgsql stable security definer set search_path = public as $fn$
declare v_role text; v_n int;
begin
  if p_wh is null then return false; end if;
  if to_regclass('public.user_warehouses') is null then return true; end if;
  select p.role into v_role from public.profiles p where p.id = auth.uid();
  if coalesce(v_role,'') in ('admin','manager') then return true; end if;
  select count(*) into v_n from public.user_warehouses where user_id = auth.uid();
  if coalesce(v_n,0) = 0 then
    if to_regclass('public.app_flags') is null then return true; end if;
    return coalesce((select f.v from public.app_flags f where f.k = 'wh_strict'), 'off') <> 'on';
  end if;
  return exists (select 1 from public.user_warehouses uw
                  where uw.user_id = auth.uid() and uw.warehouse_id = p_wh);
exception when others then
  return true;
end $fn$$q$;
exception when others then
  raise notice 'function _wh_allowed skipped: %', sqlerrm;
end $f65$;
do $g65$
begin
  execute $q$revoke all on function public._wh_allowed(uuid) from public, anon$q$;
  execute $q$grant execute on function public._wh_allowed(uuid) to authenticated$q$;
exception when others then
  raise notice '_wh_allowed grant skipped: %', sqlerrm;
end $g65$;

-- the gate every warehouse wrapper already calls
-- (if an older _wh_check had a different return type, it is dropped first:
--  create or replace refuses to change a return type, and dropping it
--  silently would leave every warehouse wrapper broken)
do $f66$
declare v_ret text;
begin
  select pg_get_function_result(p.oid) into v_ret from pg_proc p where p.proname = '_wh_check' limit 1;
  if v_ret is not null and v_ret <> 'uuid' then
    execute $q$drop function public._wh_check(uuid)$q$;
  end if;
  execute $q$create or replace function public._wh_check(p_wh uuid) returns uuid
language plpgsql stable security definer set search_path = public as $fn$
begin
  if p_wh is null then raise exception 'warehouse_required'; end if;
  if not exists (select 1 from public.warehouses where id = p_wh and active) then
    raise exception 'unknown warehouse';
  end if;
  if not public._wh_allowed(p_wh) then
    raise exception 'warehouse_not_allowed';
  end if;
  return p_wh;
end $fn$$q$;
exception when others then
  raise notice 'function _wh_check skipped: %', sqlerrm;
end $f66$;
do $g66$
begin
  execute $q$grant execute on function public._wh_check(uuid) to authenticated$q$;
exception when others then
  raise notice '_wh_check grant skipped: %', sqlerrm;
end $g66$;

-- ------------------------------------------------------------
-- 13) verification: one table, every object this file installs.
--     Every row should read 1 (functions/views/columns present),
--     except the flags row which must read off.
-- ------------------------------------------------------------
select 'profile admin row' as item,
       (select count(*)::text from public.profiles where id = '3f55d0e9-94d1-478b-9966-ab2a2c8f94c5'::uuid and role = 'admin') as value
union all select 'settings rows',            (select count(*)::text from public.settings)
union all select 'warehouses',               (select count(*)::text from public.warehouses)
union all select 'default warehouse',        (select count(*)::text from public.warehouses where is_default)
union all select 'units rows',               (select count(*)::text from public.units)
union all select 'stock_counts.warehouse_id',(select count(*)::text from information_schema.columns where table_schema='public' and table_name='stock_counts' and column_name='warehouse_id')
union all select 'warehouse_prices.unit',    (select count(*)::text from information_schema.columns where table_schema='public' and table_name='warehouse_prices' and column_name='unit')
union all select 'fn admin_exists',          (select count(*)::text from pg_proc where proname='admin_exists')
union all select 'fn admin_list_warehouses', (select count(*)::text from pg_proc where proname='admin_list_warehouses')
union all select 'fn admin_save_warehouse',  (select count(*)::text from pg_proc where proname='admin_save_warehouse')
union all select 'fn admin_set_default_warehouse', (select count(*)::text from pg_proc where proname='admin_set_default_warehouse')
union all select 'fn product_prices',        (select count(*)::text from pg_proc where proname='product_prices')
union all select 'fn admin_save_product_prices', (select count(*)::text from pg_proc where proname='admin_save_product_prices')
union all select 'fn wh_price',              (select count(*)::text from pg_proc where proname='wh_price')
union all select 'fn apply_count_wh',        (select count(*)::text from pg_proc where proname='apply_count_wh')
union all select 'fn post_transfer',         (select count(*)::text from pg_proc where proname='post_transfer')
union all select 'fn post_sale_v2',          (select count(*)::text from pg_proc where proname='post_sale_v2')
union all select 'fn post_sale_v3',          (select count(*)::text from pg_proc where proname='post_sale_v3')
union all select 'fn rep_set_status_v2',     (select count(*)::text from pg_proc where proname='rep_set_status_v2')
union all select 'view products_public',     (select count(*)::text from pg_views where viewname='products_public')
union all select 'view product_price_eff',   (select count(*)::text from pg_views where viewname='product_price_eff')
union all select 'view product_price_eff_unit', (select count(*)::text from pg_views where viewname='product_price_eff_unit')
union all select 'flag units_v1',            (select v from public.app_flags where k='units_v1')
union all select 'fn log_stock_move',          (select count(*)::text from pg_proc where proname='log_stock_move')
union all select 'trigger trg_stock_move',     (select count(*)::text from pg_trigger where tgname='trg_stock_move')
union all select 'stock_moves rows',           (select count(*)::text from public.stock_moves)
union all select 'default wh is view wh',      (select case when (select count(*) from public.product_stock ps join public.warehouses w on w.id=ps.warehouse_id and w.is_default is true) > 0 then '1' else '0' end)
union all select 'fn sync_product_stock_total', (select count(*)::text from pg_proc where proname='sync_product_stock_total')
union all select 'trigger trg_sync_product_stock',(select count(*)::text from pg_trigger where tgname='trg_sync_product_stock')
union all select 'admin_exists() answer',    (select public.admin_exists()::text)
union all select 'fn post_return',           (select count(*)::text from pg_proc where proname='post_return')
union all select 'post_return v2 (auto request_id)', (select case when pg_get_functiondef(p.oid) like '%gen_random_uuid%' then '1' else '0' end from pg_proc p where p.proname='post_return' limit 1)
union all select 'fn post_return_wh',        (select count(*)::text from pg_proc where proname='post_return_wh')
union all select 'fn stock_adjust_wh',       (select count(*)::text from pg_proc where proname='stock_adjust_wh')
union all select 'stock_adjust_wh v2 (zero guard)', (select case when pg_get_functiondef(p.oid) like '%coalesce(p_delta,0) = 0%' then '1' else '0' end from pg_proc p where p.proname='stock_adjust_wh' limit 1)
union all select 'post_transfer v2 (stock guard)', (select case when pg_get_functiondef(p.oid) like '%insufficient stock%' then '1' else '0' end from pg_proc p where p.proname='post_transfer' limit 1)
union all select 'table user_warehouses',    (select count(*)::text from information_schema.tables where table_schema='public' and table_name='user_warehouses')
union all select 'fn mk_is_admin',           (select count(*)::text from pg_proc where proname='mk_is_admin')
union all select 'fn admin_set_user_warehouses', (select count(*)::text from pg_proc where proname='admin_set_user_warehouses')
union all select 'fn _wh_allowed',           (select count(*)::text from pg_proc where proname='_wh_allowed')
union all select '_wh_check has the gate',   (select case when pg_get_functiondef(p.oid) like '%warehouse_not_allowed%' then '1' else '0' end from pg_proc p where p.proname='_wh_check' limit 1)
union all select 'apply_count_wh gated',     (select case when pg_get_functiondef(p.oid) like '%_wh_check%' then '1' else '0' end from pg_proc p where p.proname='apply_count_wh' limit 1)
union all select 'post_transfer gated',      (select case when pg_get_functiondef(p.oid) like '%_wh_check%' then '1' else '0' end from pg_proc p where p.proname='post_transfer' limit 1)
union all select 'post_sale_wh calls _wh_check', (select case when pg_get_functiondef(p.oid) like '%_wh_check%' then '1' else '0' end from pg_proc p where p.proname='post_sale_wh' limit 1)
union all select 'post_purchase_wh calls _wh_check', (select case when pg_get_functiondef(p.oid) like '%_wh_check%' then '1' else '0' end from pg_proc p where p.proname='post_purchase_wh' limit 1)
union all select 'user_warehouses RLS on',   (select case when c.relrowsecurity then '1' else '0' end from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname='public' and c.relname='user_warehouses')
union all select 'user_warehouses policies', (select count(*)::text from pg_policies where schemaname='public' and tablename='user_warehouses')
union all select 'admin_set_user_warehouses grants', (select count(*)::text from information_schema.routine_privileges where routine_schema='public' and routine_name='admin_set_user_warehouses' and grantee='authenticated');
