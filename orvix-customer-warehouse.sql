-- ============================================================
-- Orvix 1 -- customer warehouse, one file
-- Run the whole file once in Supabase -> SQL Editor.
-- ASCII only. Safe to run more than once. No BEGIN/COMMIT.
--
-- 1) customers.warehouse_id  (empty = the shop default)
-- 2) _customer_wh()          the warehouse of the signed-in customer
-- 3) product_price_eff       one row per product per warehouse, base
--                            unit only (unit = 'p'), so a product can
--                            never be listed twice in the app
-- 4) products_public         stock AND price from that warehouse
-- 5) cust_wh_order           a customer order belongs to it
-- 6) admin_set_customer_warehouse()  the one call the screen makes
-- 7) place_order_core80      price from product_price_eff of that
--                            warehouse, quantity checked on its
--                            product_stock, no line booked at zero
-- 8) profiles.allow_credit + profiles.price_mode + admin_set_user_flags
-- 9) sales guards: no backdated sale and no credit sale for a
--    user who is not allowed, on every path that writes a sale
-- 10) _invoice_order: the delivery invoice and its stock moves are
--    booked on the order's warehouse, never on the default
-- 11) draft_discards: a log of invoices thrown away before saving,
--    with a per-user filter and a user pick list for the screen
--
-- Untouched: place_order (stub), place_order80, customer_edit_order,
-- customer_cancel_order, customer_balances.
-- ============================================================

-- ------------------------------------------------------------
-- 1) customers.warehouse_id
--    Empty (null) means: use the default warehouse, so every
--    customer that has no assignment keeps working as today.
-- ------------------------------------------------------------
do $c1$
begin
  execute $q$alter table public.customers
    add column if not exists warehouse_id uuid
    references public.warehouses(id) on delete set null$q$;
exception when others then
  raise notice 'customers.warehouse_id skipped: %', sqlerrm;
end $c1$;

-- ------------------------------------------------------------
-- 2) who is the signed-in customer, and which warehouse is his
--    the app account is customer_profiles.id = auth.uid()
--    and customer_profiles.ledger_id = customers.id
--    order: linked ledger row -> same phone -> shop default
-- ------------------------------------------------------------
do $c2$
begin
  execute $q$create or replace function public._customer_wh() returns uuid
language plpgsql stable security definer set search_path = public as $fn$
declare v_wh uuid; v_uid uuid; v_phone text;
begin
  v_uid := auth.uid();
  if v_uid is not null then
    select c.warehouse_id into v_wh
      from public.customer_profiles cp
      join public.customers c on c.id = cp.ledger_id
      join public.warehouses w on w.id = c.warehouse_id and w.active
     where cp.id = v_uid
     limit 1;
    if v_wh is not null then return v_wh; end if;
    select cp.phone into v_phone from public.customer_profiles cp where cp.id = v_uid;
    if coalesce(trim(v_phone),'') <> '' then
      select c.warehouse_id into v_wh
        from public.customers c
        join public.warehouses w on w.id = c.warehouse_id and w.active
       where c.phone = trim(v_phone)
       order by c.id
       limit 1;
      if v_wh is not null then return v_wh; end if;
    end if;
  end if;
  select id into v_wh from public.warehouses where is_default is true order by created_at limit 1;
  if v_wh is not null then return v_wh; end if;
  select id into v_wh from public.warehouses order by is_default desc, created_at limit 1;
  return v_wh;
end $fn$$q$;
exception when others then
  raise notice 'function _customer_wh skipped: %', sqlerrm;
end $c2$;
do $c3$
begin
  execute $q$grant execute on function public._customer_wh() to anon, authenticated$q$;
exception when others then
  raise notice '_customer_wh grant skipped: %', sqlerrm;
end $c3$;

-- ------------------------------------------------------------
-- 3) product_price_eff: one row per product per warehouse, taken
--    from the base unit row only (unit = 'p'). Without that filter
--    a product priced in two units shows up twice in products_public.
--    A stored 0 behaves like empty, so nobody sells at zero.
-- ------------------------------------------------------------
do $p1$
declare v_sql text; v_unit text;
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'warehouse_prices'
                and column_name = 'unit') then
    v_unit := ' and wp.unit = ''p'' ';
  else
    v_unit := ' ';
  end if;
  v_sql :=
   'create or replace view public.product_price_eff as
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
             on wp.product_id = p.id and wp.warehouse_id = w.id' || v_unit || '
     where w.active';
  execute v_sql;
  begin
    execute 'grant select on public.product_price_eff to authenticated';
  exception when others then
    raise notice 'product_price_eff grant skipped: %', sqlerrm;
  end;
exception when others then
  raise notice 'product_price_eff create skipped: %', sqlerrm;
end $p1$;

-- ------------------------------------------------------------
-- 4) products_public: same columns, same order, same names.
--    Only the values change:
--      stock          = quantity in the customer's warehouse
--      stock_available= that quantity > 0
--      piece_price    = that warehouse's price, else the product price
--      carton_price   = that warehouse's price, else the product price
--    product_price_eff already falls back to the product price when
--    the warehouse has no own price, so nobody sells at zero.
-- ------------------------------------------------------------
do $c4$
begin
  begin
    execute $q$drop view if exists public.products_public$q$;
  exception when others then
    raise notice 'products_public drop skipped: %', sqlerrm;
  end;
  begin
    execute $q$create view public.products_public as
with selling as (select public._customer_wh() as wh),
st as (
  select ps.product_id, sum(ps.qty) as qty
  from public.product_stock ps, selling s
  where ps.warehouse_id = s.wh
  group by ps.product_id
),
pr as (
  select e.product_id, e.piece_price, e.carton_price
  from public.product_price_eff e, selling s
  where e.warehouse_id = s.wh
)
select p.id, p.name, p.cat, p.icon,
       coalesce(pr.piece_price, p.piece_price) as piece_price,
       coalesce(pr.carton_price, p.carton_price) as carton_price,
       p.per,
       coalesce(st.qty,0) as stock,
       p.min_stock, p.barcode, p.featured, p.image_url, p.description,
       (coalesce(st.qty,0) > 0) as stock_available
from public.products p
left join st on st.product_id = p.id
left join pr on pr.product_id = p.id
where p.active is true
  and upper(coalesce(p.name,'')) not like 'TEST%'$q$;
    execute $q$grant select on public.products_public to anon, authenticated$q$;
  exception when others then
    raise notice 'products_public create failed: %', sqlerrm;
  end;
end $c4$;

-- ------------------------------------------------------------
-- 5) a customer order belongs to the customer's warehouse
--     orders.customer_id is the app account (customer_profiles.id),
--     so the warehouse comes from that account's ledger row.
--     Runs before wh_stamp_orders (name sorts first), which would
--     otherwise stamp the shop default on every order.
-- ------------------------------------------------------------
do $c8$
begin
  execute $q$create or replace function public._cust_wh_order() returns trigger
language plpgsql security definer set search_path = public as $fn$
declare v_wh uuid;
begin
  if new.warehouse_id is not null then
    return new;
  end if;
  if new.customer_id is not null then
    select c.warehouse_id into v_wh
      from public.customer_profiles cp
      join public.customers c on c.id = cp.ledger_id
      join public.warehouses w on w.id = c.warehouse_id and w.active
     where cp.id = new.customer_id
     limit 1;
  end if;
  if v_wh is null and coalesce(trim(new.phone),'') <> '' then
    select c.warehouse_id into v_wh
      from public.customers c
      join public.warehouses w on w.id = c.warehouse_id and w.active
     where c.phone = trim(new.phone)
     order by c.id
     limit 1;
  end if;
  if v_wh is null then
    v_wh := public._customer_wh();
  end if;
  new.warehouse_id := v_wh;
  return new;
end $fn$$q$;
exception when others then
  raise notice 'function _cust_wh_order skipped: %', sqlerrm;
end $c8$;

do $c9$
begin
  execute $q$drop trigger if exists cust_wh_order on public.orders$q$;
  execute $q$create trigger cust_wh_order before insert on public.orders
    for each row execute function public._cust_wh_order()$q$;
exception when others then
  raise notice 'trigger cust_wh_order skipped: %', sqlerrm;
end $c9$;

-- ------------------------------------------------------------
-- 6) the admin call: set (or clear) a customer's warehouse
--    p_wh = null  -> back to the default warehouse
-- ------------------------------------------------------------
do $c5$
begin
  execute $q$create or replace function public.mk_is_admin() returns boolean
language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$fn$$q$;
exception when others then
  raise notice 'function mk_is_admin skipped: %', sqlerrm;
end $c5$;

do $c6$
begin
  execute $q$create or replace function public.admin_set_customer_warehouse(p_cid bigint, p_wh uuid)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare v_name text;
begin
  if not public.mk_is_admin() then
    raise exception 'not_authorized';
  end if;
  if p_cid is null then
    raise exception 'customer_required';
  end if;
  if not exists (select 1 from public.customers where id = p_cid) then
    raise exception 'unknown_customer';
  end if;
  if p_wh is not null then
    select name into v_name from public.warehouses where id = p_wh and active;
    if v_name is null then
      raise exception 'unknown warehouse';
    end if;
  end if;
  update public.customers set warehouse_id = p_wh where id = p_cid;
  return jsonb_build_object('ok', true, 'customer_id', p_cid,
    'warehouse_id', p_wh, 'warehouse_name', v_name);
end $fn$$q$;
exception when others then
  raise notice 'function admin_set_customer_warehouse skipped: %', sqlerrm;
end $c6$;
do $c7$
begin
  execute $q$revoke all on function public.admin_set_customer_warehouse(bigint,uuid) from public, anon$q$;
  execute $q$grant execute on function public.admin_set_customer_warehouse(bigint,uuid) to authenticated$q$;
exception when others then
  raise notice 'admin_set_customer_warehouse grant skipped: %', sqlerrm;
end $c7$;

notify pgrst, 'reload schema';

-- ------------------------------------------------------------
-- 7) place_order_core80 knows the warehouse
--    Same chain as cust_wh_order, so the price and the stock check
--    hit the warehouse the order is saved on. Offers, coupons, the
--    delivery fee and the credit limit are exactly as they were.
--    If the warehouse tables/columns are missing it falls back to
--    products.stock and the product price, so orders never stop.
-- ------------------------------------------------------------
do $c1$
begin
  execute $q$
create or replace function public.place_order_core80(p_name text, p_phone text, p_addr text, p_pay text, p_items jsonb, p_coupon text default null::text, p_note text default null::text, p_pay_method text default 'cash'::text, p_pay_to text default null::text, p_pay_proof text default null::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  it jsonb; pr public.products%rowtype; v_items jsonb := '[]'; v_total numeric := 0;
  v_pcs int; v_price numeric; v_q int; v_u text; o public.orders%rowtype;
  v_used jsonb := '{}'; v_lim numeric; v_led bigint; v_allowed boolean; v_disc numeric := 0; v_cp public.coupons%rowtype;
  ofr public.offers%rowtype; v_set public.settings%rowtype; v_pm text; v_fee numeric := 0;
  v_wh uuid; v_avail numeric; v_pp numeric; v_pc numeric;
  v_eff_ok boolean := true; v_ps_ok boolean := true;
begin
  select * into v_set from public.settings where id = 1;
  if coalesce(v_set.maint,false) then raise exception 'maintenance'; end if;
  if not coalesce(v_set.orders_open,true) then raise exception 'orders_closed'; end if;
  if coalesce(trim(p_name),'') = '' or length(p_name) > 80 then raise exception 'bad_name'; end if;
  if coalesce(trim(p_phone),'') = '' or length(p_phone) > 20 then raise exception 'bad_phone'; end if;
  if length(coalesce(p_addr,'')) > 300 then raise exception 'bad_addr'; end if;
  if p_pay not in ('cash','credit') then raise exception 'bad_pay'; end if;
  v_pm := coalesce(nullif(trim(p_pay_method),''),'cash');
  if v_pm not in ('cash','vf','ip') then raise exception 'bad_pay_method'; end if;
  if p_pay = 'credit' and v_pm <> 'cash' then raise exception 'bad_pay_method'; end if;
  if v_pm = 'vf' then
    if not coalesce(v_set.pay_vf,false) then raise exception 'pay_method_off'; end if;
    if jsonb_array_length(coalesce(v_set.pay_vf_numbers,'[]'::jsonb)) > 0 then
      if coalesce(trim(p_pay_to),'') = '' or not coalesce(v_set.pay_vf_numbers,'[]'::jsonb) @> to_jsonb(trim(p_pay_to)) then raise exception 'bad_pay_to'; end if;
      if coalesce(trim(p_pay_proof),'') = '' then raise exception 'proof_required'; end if;
    end if;
  end if;
  if v_pm = 'ip' then
    if not coalesce(v_set.pay_ip,false) then raise exception 'pay_method_off'; end if;
    if jsonb_array_length(coalesce(v_set.pay_ip_accounts,'[]'::jsonb) || coalesce(v_set.pay_ip_numbers,'[]'::jsonb)) > 0 then
      if coalesce(trim(p_pay_to),'') = '' or not (coalesce(v_set.pay_ip_accounts,'[]'::jsonb) || coalesce(v_set.pay_ip_numbers,'[]'::jsonb)) @> to_jsonb(trim(p_pay_to)) then raise exception 'bad_pay_to'; end if;
      if coalesce(trim(p_pay_proof),'') = '' then raise exception 'proof_required'; end if;
    end if;
  end if;
  if exists (select 1 from public.customer_profiles where id = auth.uid() and blocked) then raise exception 'account_blocked'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 60 then raise exception 'bad_items'; end if;

  -- ----------------------------------------------------------
  -- the warehouse this order works on
  -- same chain as the cust_wh_order trigger, so the price and
  -- the stock check hit the warehouse the order will be saved on
  -- ----------------------------------------------------------
  begin
    select c.warehouse_id into v_wh
      from public.customer_profiles cp
      join public.customers c on c.id = cp.ledger_id
      join public.warehouses w on w.id = c.warehouse_id and w.active
     where cp.id = auth.uid()
     limit 1;
  exception when undefined_column or undefined_table then
    v_wh := null;
  end;
  if v_wh is null and coalesce(trim(p_phone),'') <> '' then
    begin
      select c.warehouse_id into v_wh
        from public.customers c
        join public.warehouses w on w.id = c.warehouse_id and w.active
       where c.phone = trim(p_phone)
       order by c.id
       limit 1;
    exception when undefined_column or undefined_table then
      v_wh := null;
    end;
  end if;
  if v_wh is null then
    begin
      select id into v_wh from public.warehouses where is_default is true order by created_at limit 1;
      if v_wh is null then
        select id into v_wh from public.warehouses order by is_default desc, created_at limit 1;
      end if;
    exception when undefined_table then
      v_wh := null;
    end;
  end if;
  begin
    perform 1 from public.product_price_eff limit 1;
  exception when undefined_table then
    v_eff_ok := false;
  end;
  begin
    perform 1 from public.product_stock limit 1;
  exception when undefined_table then
    v_ps_ok := false;
  end;

  for it in select * from jsonb_array_elements(p_items) loop
    v_q := (it->>'q')::int; v_u := it->>'u';
    if v_q is null or v_q < 1 or v_q > 1000 or v_u not in ('c','p') then raise exception 'bad_item'; end if;
    select * into pr from public.products where id = (it->>'pid')::bigint and active;
    if not found then raise exception 'unknown_product'; end if;
    v_pcs := public._unit_pcs(pr.per, v_u, v_q);
    v_used := jsonb_set(v_used, array[pr.id::text], to_jsonb(coalesce((v_used->>pr.id::text)::int,0) + v_pcs));
    -- available quantity is the customer warehouse's row, not the shop total
    if v_ps_ok and v_wh is not null then
      select coalesce(sum(ps.qty),0) into v_avail
        from public.product_stock ps
       where ps.product_id = pr.id and ps.warehouse_id = v_wh;
    else
      v_avail := pr.stock;
    end if;
    if (v_used->>pr.id::text)::int > v_avail then raise exception 'out_of_stock:%', pr.name; end if;
    -- the price of the customer warehouse; product_price_eff already
    -- falls back to the product price when the warehouse has no own price
    v_pp := null; v_pc := null;
    if v_eff_ok and v_wh is not null then
      select e.piece_price, e.carton_price into v_pp, v_pc
        from public.product_price_eff e
       where e.product_id = pr.id and e.warehouse_id = v_wh
       limit 1;
    end if;
    if v_u = 'c' then
      v_price := coalesce(nullif(v_pc,0), nullif(pr.carton_price,0));
    else
      v_price := coalesce(nullif(v_pp,0), nullif(pr.piece_price,0));
    end if;
    if it ? 'oid' and jsonb_typeof(it->'oid') = 'number' then
      select * into ofr from public.offers
       where id = (it->>'oid')::bigint and active and product_id = pr.id
         and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now())
         and (total_qty is null or sold_qty < total_qty);
      if not found then raise exception 'offer_expired'; end if;
      if v_u = 'c' then
        if ofr.price_c is null then raise exception 'offer_unit'; end if;
        v_price := ofr.price_c;
      else
        if ofr.price is null then raise exception 'offer_unit'; end if;
        v_price := ofr.price;
      end if;
    else
      -- an active offer is the only price: it attaches even when the
      -- customer picked the product from the normal catalog
      select * into ofr from public.offers
       where product_id = pr.id and active
         and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now())
         and (total_qty is null or sold_qty < total_qty)
         and (case when v_u = 'c' then price_c is not null else price is not null end)
       order by id desc limit 1;
      if found then
        v_price := case when v_u = 'c' then ofr.price_c else ofr.price end;
      end if;
    end if;
    if ofr.id is not null then
      if ofr.max_qty is not null and v_q > ofr.max_qty then raise exception 'offer_max:%', ofr.max_qty; end if;
      update public.offers set sold_qty = sold_qty + v_q where id = ofr.id;
    end if;
    if v_price is null or v_price <= 0 then raise exception 'no_price:%', pr.name; end if;
    v_total := v_total + v_price * v_q;
    v_items := v_items || jsonb_build_array(jsonb_build_object('pid', pr.id, 'name', pr.name, 'u', v_u, 'q', v_q, 'price', v_price));
  end loop;

  if coalesce(trim(p_coupon),'') <> '' then
    select * into v_cp from public.coupons where upper(code) = upper(trim(p_coupon)) and active and (expires_at is null or expires_at > now()) and (max_uses is null or used_count < max_uses) for update;
    if not found then raise exception 'bad_coupon'; end if;
    if v_total < v_cp.min_order then raise exception 'coupon_min_order'; end if;
    if v_cp.once_per_customer and exists (select 1 from public.orders where customer_id = auth.uid() and upper(coupon) = upper(v_cp.code) and status <> 'cancelled') then raise exception 'coupon_used'; end if;
    v_disc := least(v_total, case when v_cp.kind = 'pct' then round(v_total * v_cp.value / 100, 2) else v_cp.value end);
    v_total := v_total - v_disc;
    update public.coupons set used_count = used_count + 1 where id = v_cp.id;
  end if;
  -- min order and delivery fee (from settings)
  if coalesce(v_set.min_order,0) > 0 and v_total < v_set.min_order then
    raise exception 'min_order:%', v_set.min_order;
  end if;
  if coalesce(v_set.fee_below,0) > 0 and coalesce(v_set.fee_amount,0) > 0 and v_total < v_set.fee_below then
    v_fee := v_set.fee_amount;
    v_total := v_total + v_fee;
  end if;
  if p_pay = 'credit' then
    if not coalesce(v_set.credit_enabled,true) then raise exception 'credit_disabled'; end if;
    select cp.credit_limit, cp.ledger_id, cp.credit_allowed into v_lim, v_led, v_allowed from public.customer_profiles cp where cp.id = auth.uid();
    if not coalesce(v_allowed,false) or coalesce(v_lim,0) <= 0 then raise exception 'credit_not_allowed'; end if;
    if coalesce(public.customer_balance(v_led),0) + v_total > v_lim then raise exception 'credit_limit_exceeded'; end if;
  end if;
  insert into public.orders (name, phone, addr, pay, items, total, history, customer_id, discount, coupon, note, pay_method, pay_to, pay_proof, delivery_fee)
  values (trim(p_name), trim(p_phone), trim(coalesce(p_addr,'')), p_pay, v_items, v_total,
          jsonb_build_array(jsonb_build_object('st','new','ts', now())),
          (select id from public.customer_profiles where id = auth.uid()), v_disc, coalesce(v_cp.code,''), left(coalesce(p_note,''), 300),
          v_pm, left(coalesce(trim(p_pay_to),''), 120), left(coalesce(trim(p_pay_proof),''), 400), v_fee)
  returning * into o;
  return jsonb_build_object('id', o.id, 'token', o.token, 'total', o.total, 'discount', v_disc, 'fee', v_fee);
end $function$
$q$;
exception when others then
  raise notice 'function place_order_core80 skipped: %', sqlerrm;
end $c1$;

notify pgrst, 'reload schema';

-- ------------------------------------------------------------
-- 8) per-user sale rights
--    allow_credit = may this user sell on credit at all
--                   (false = no, and that is the default)
--    price_mode   = what the sale screen shows: both / wholesale /
--                   retail. Display only, it changes no price.
-- ------------------------------------------------------------
do $u0$
declare v_first boolean := false;
begin
  if not exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'profiles'
                    and column_name = 'allow_credit') then
    v_first := true;
  end if;
  execute 'alter table public.profiles add column if not exists allow_credit boolean not null default false';
  execute 'alter table public.profiles add column if not exists price_mode text not null default ''both''';
  if v_first then
    -- the owner and the managers can sell on credit from the first run.
    -- Everybody else is opened by hand and a new user starts closed, so
    -- this runs once (when the column is created) and never again, and it
    -- never undoes a later decision to close someone.
    update public.profiles set allow_credit = true where role in ('admin','manager');
  end if;
exception when others then
  raise notice 'profiles flag columns skipped: %', sqlerrm;
end $u0$;

do $u1$
begin
  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.profiles'::regclass
                    and conname = 'profiles_price_mode_chk') then
    alter table public.profiles
      add constraint profiles_price_mode_chk check (price_mode in ('both','wholesale','retail'));
  end if;
exception when others then
  raise notice 'profiles price_mode check skipped: %', sqlerrm;
end $u1$;

do $u2$
begin
  execute $q$create or replace function public.admin_set_user_flags(p_uid uuid, p_allow_credit boolean, p_price_mode text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare v_mode text; v_credit boolean;
begin
  if not public.mk_is_admin() then
    raise exception 'not_authorized';
  end if;
  if p_uid is null or not exists (select 1 from public.profiles where id = p_uid) then
    raise exception 'unknown_user';
  end if;
  v_mode := trim(coalesce(p_price_mode,''));
  if v_mode not in ('both','wholesale','retail') then
    raise exception 'bad_price_mode';
  end if;
  v_credit := coalesce(p_allow_credit, false);
  update public.profiles set allow_credit = v_credit, price_mode = v_mode where id = p_uid;
  return jsonb_build_object('ok', true, 'allow_credit', v_credit, 'price_mode', v_mode);
end $fn$$q$;
exception when others then
  raise notice 'function admin_set_user_flags skipped: %', sqlerrm;
end $u2$;

do $u3$
begin
  execute $q$revoke all on function public.admin_set_user_flags(uuid,boolean,text) from public, anon$q$;
  execute $q$grant execute on function public.admin_set_user_flags(uuid,boolean,text) to authenticated$q$;
exception when others then
  raise notice 'admin_set_user_flags grant skipped: %', sqlerrm;
end $u3$;

-- ------------------------------------------------------------
-- 9) the two guards on a new sale row
--    a) a user who is not an admin cannot record a sale dated
--       before today -> date_not_past
--    b) a user who is not an admin and has allow_credit = false
--       cannot record a credit sale -> credit_not_allowed_user
--    They sit on the sales table, so they hold for every path
--    that writes a sale: post_sale, post_sale_wh, post_sale_pos,
--    post_sale_pos_wh, post_sale_v2, post_sale_v3.
--    A sale created from an order (order_id not null) is the
--    system posting an already approved order, so it is skipped.
--    With no signed-in user (SQL editor, migrations) both pass.
-- ------------------------------------------------------------
do $s1$
begin
  if not exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'sales'
                    and column_name = 'd') then
    raise notice 'sales.d not found: the backdated-sale guard was not installed';
  else
    execute $q$create or replace function public._sales_guard_date() returns trigger
language plpgsql security definer set search_path = public as $fn$
begin
  if auth.uid() is null then return new; end if;
  if new.order_id is not null then return new; end if;
  if coalesce(public.mk_is_admin(), false) then return new; end if;
  if new.d is not null and new.d < current_date then
    raise exception 'date_not_past';
  end if;
  return new;
end $fn$$q$;
    execute $q$drop trigger if exists sales_guard_date on public.sales$q$;
    execute $q$create trigger sales_guard_date before insert on public.sales
      for each row execute function public._sales_guard_date()$q$;
  end if;
exception when others then
  raise notice 'sales date guard skipped: %', sqlerrm;
end $s1$;

do $s2$
begin
  if not exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'sales'
                    and column_name = 'pay') then
    raise notice 'sales.pay not found: the credit guard was not installed';
  else
    execute $q$create or replace function public._sales_guard_credit() returns trigger
language plpgsql security definer set search_path = public as $fn$
declare v_ok boolean;
begin
  if auth.uid() is null then return new; end if;
  if new.order_id is not null then return new; end if;
  if coalesce(public.mk_is_admin(), false) then return new; end if;
  if lower(coalesce(new.pay,'')) = 'credit' then
    select coalesce(p.allow_credit, false) into v_ok from public.profiles p where p.id = auth.uid();
    if not coalesce(v_ok, false) then
      raise exception 'credit_not_allowed_user';
    end if;
  end if;
  return new;
end $fn$$q$;
    execute $q$drop trigger if exists sales_guard_credit on public.sales$q$;
    execute $q$create trigger sales_guard_credit before insert on public.sales
      for each row execute function public._sales_guard_credit()$q$;
  end if;
exception when others then
  raise notice 'sales credit guard skipped: %', sqlerrm;
end $s2$;

notify pgrst, 'reload schema';

-- ------------------------------------------------------------
-- 10) _invoice_order books the invoice on the order's warehouse
--     This is the delivery path: rep_set_status (the 3-argument one
--     the published build calls) and rep_set_status_v2 both call
--     this function, so fixing it here fixes both.
--       - the sales row gets warehouse_id = the order's warehouse
--       - every stock move is booked there with _move_wh
--       - if the sales row still ends up on another warehouse the
--         delivery stops with sale_warehouse_mismatch instead of
--         quietly taking stock from the wrong place
-- ------------------------------------------------------------
do $i1$
begin
  execute $q$create or replace function public._invoice_order(o orders)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare it jsonb; pr public.products%rowtype; lines jsonb := '[]'; sub numeric := 0; v_no text; lid bigint; pcs int; pay text := o.pay; v_ch text := 'cash';
        v_wh uuid; v_got uuid;
begin
  if o.invoice_no is not null then return; end if;
  if coalesce(o.pay_method,'cash') in ('vf','ip') and coalesce(o.pay_confirmed,false) then v_ch := o.pay_method; end if;
  if o.customer_id is not null then
    select ledger_id into lid from public.customer_profiles where id = o.customer_id;
    if lid is null then
      insert into public.customers (name, phone, addr) values (o.name, o.phone, o.addr) returning id into lid;
      update public.customer_profiles set ledger_id = lid where id = o.customer_id;
    end if;
  else pay := 'cash'; end if;
  if lid is not null then
   perform 1 from customers where id=lid for update;
   if pay='credit' and exists(select 1 from customers where id=lid and credit_limit>0 and _cust_bal(lid,date '2999-12-31')+o.total>credit_limit) then raise exception 'credit_limit_exceeded';end if;
  end if;
  for it in select * from jsonb_array_elements(o.items) loop
    select * into pr from public.products where id = (it->>'pid')::bigint;
    pcs := public._unit_pcs(coalesce(pr.per,1), it->>'u', (it->>'q')::numeric);
    sub := sub + (it->>'q')::numeric * (it->>'price')::numeric;
    lines := lines || jsonb_build_array(jsonb_build_object('pid', it->'pid', 'name', it->>'name', 'u', it->>'u', 'q', (it->>'q')::numeric, 'price', (it->>'price')::numeric, 'pcs', pcs, 'cost', coalesce(pr.cost,0)));
  end loop;
  -- the delivery fee is a line on the invoice (no stock, no cost)
  if coalesce(o.delivery_fee,0) > 0 then
    sub := sub + o.delivery_fee;
    lines := lines || jsonb_build_array(jsonb_build_object('pid', null, 'name', U&'\D83D\DE9A \0631\0633\0648\0645 \062A\0648\0635\064A\0644', 'u', 'p', 'q', 1, 'price', o.delivery_fee, 'pcs', 0, 'cost', 0));
  end if;
  -- the whole invoice belongs to the order's warehouse: the sale row is
  -- stamped with it and every stock move is booked on it, so nothing
  -- lands on the default warehouse any more
  v_wh := coalesce(o.warehouse_id, public._wh_default());
  v_no := U&'\0645-' || lpad(nextval('public.sale_seq')::text, 4, '0');
  insert into public.sales (no, customer_id, items, sub, disc, total, pay, paid, note, order_id, channel, warehouse_id)
  values (v_no, lid, lines, sub, coalesce(o.discount,0), sub - coalesce(o.discount,0), pay,
          case when pay = 'cash' then sub - coalesce(o.discount,0) else 0 end,
          U&'\0645\0646 \0627\0644\0637\0644\0628 ' || o.id, o.id, v_ch, v_wh);
  select warehouse_id into v_got from public.sales where no = v_no;
  if v_wh is not null and v_got is distinct from v_wh then
    raise exception 'sale_warehouse_mismatch: % <> %', coalesce(v_got::text,'null'), v_wh::text;
  end if;
  for it in select * from jsonb_array_elements(lines) loop
    if (it->>'pid') is not null then
      if v_wh is not null then
        perform public._move_wh((it->>'pid')::bigint, -(it->>'pcs')::int, 'sale', v_no, '', v_wh);
      else
        perform public._move((it->>'pid')::bigint, -(it->>'pcs')::int, 'sale', v_no, '');
      end if;
    end if;
  end loop;
  update public.orders set invoice_no = v_no where id = o.id;
end $function$$q$;
exception when others then
  raise notice 'function _invoice_order skipped: %', sqlerrm;
end $i1$;

-- ------------------------------------------------------------
-- 11) draft_discards: every invoice thrown away before it is
--     saved leaves a row behind (who, when, which warehouse,
--     what was on it, for how much). Append only: there is no
--     update or delete policy, so nobody can rewrite the log
--     from the app.
-- ------------------------------------------------------------
create table if not exists public.draft_discards (
  id           bigserial primary key,
  ts           timestamptz not null default now(),
  user_id      uuid,
  user_name    text,
  warehouse_id uuid references public.warehouses(id) on delete set null,
  items        jsonb,
  total        numeric,
  note         text
);

create index if not exists draft_discards_ts_idx on public.draft_discards (ts desc);

alter table public.draft_discards enable row level security;
revoke all on public.draft_discards from public, anon;
grant select, insert on public.draft_discards to authenticated;
do $d0$
begin
  execute 'grant usage, select on sequence public.draft_discards_id_seq to authenticated';
exception when others then
  raise notice 'draft_discards sequence grant skipped: %', sqlerrm;
end $d0$;

do $d1$
begin
  execute $q$create or replace function public._is_admin_or_manager() returns boolean
language sql stable security definer set search_path = public as $fn$
  select exists (select 1 from public.profiles p
                  where p.id = auth.uid() and p.role in ('admin','manager'));
$fn$$q$;
exception when others then
  raise notice 'function _is_admin_or_manager skipped: %', sqlerrm;
end $d1$;

do $d2$
begin
  execute $q$drop policy if exists dd_insert on public.draft_discards$q$;
  execute $q$create policy dd_insert on public.draft_discards
    for insert to authenticated with check (user_id = auth.uid())$q$;
  execute $q$drop policy if exists dd_read on public.draft_discards$q$;
  execute $q$create policy dd_read on public.draft_discards
    for select to authenticated using (public._is_admin_or_manager())$q$;
exception when others then
  raise notice 'draft_discards policies skipped: %', sqlerrm;
end $d2$;

do $d3$
begin
  execute $q$create or replace function public.log_draft_discard(p_items jsonb, p_total numeric, p_wh uuid default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare v_uid uuid := auth.uid(); v_name text; v_id bigint;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'bad_items';
  end if;
  select coalesce(nullif(trim(p.name),''), nullif(trim(p.phone),''), p.id::text)
    into v_name
    from public.profiles p
   where p.id = v_uid;
  insert into public.draft_discards (user_id, user_name, warehouse_id, items, total, note)
  values (v_uid, v_name, p_wh, p_items, coalesce(p_total,0), left(coalesce(p_note,''),300))
  returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $fn$$q$;
exception when others then
  raise notice 'function log_draft_discard skipped: %', sqlerrm;
end $d3$;

do $d4$
begin
  -- the 2-argument version must go: with p_user defaulted, keeping both
  -- would make a 2-argument call ambiguous
  execute $q$drop function if exists public.admin_draft_discards(date,date)$q$;
  execute $q$create or replace function public.admin_draft_discards(p_from date default null, p_to date default null, p_user uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $fn$
declare r jsonb;
begin
  if not public._is_admin_or_manager() then
    raise exception 'not_authorized';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', d.id,
           'ts', d.ts,
           'user_id', d.user_id,
           'user_name', d.user_name,
           'warehouse_id', d.warehouse_id,
           'warehouse_name', (select w.name from public.warehouses w where w.id = d.warehouse_id),
           'items', d.items,
           'items_count', case when jsonb_typeof(d.items) = 'array' then jsonb_array_length(d.items) else 0 end,
           'total', d.total,
           'note', d.note)
         order by d.ts desc, d.id desc), '[]'::jsonb)
    into r
    from public.draft_discards d
   where d.ts >= coalesce(p_from, current_date - 30)::timestamptz
     and d.ts <  (coalesce(p_to, current_date)::timestamptz + interval '1 day')
     and (p_user is null or d.user_id = p_user);
  return r;
end $fn$$q$;
  execute $q$revoke all on function public.admin_draft_discards(date,date,uuid) from public, anon$q$;
  execute $q$grant execute on function public.admin_draft_discards(date,date,uuid) to authenticated$q$;
exception when others then
  raise notice 'function admin_draft_discards skipped: %', sqlerrm;
end $d4$;

do $d6$
begin
  execute $q$create or replace function public.draft_discard_users()
returns jsonb language plpgsql stable security definer set search_path = public as $fn$
declare r jsonb;
begin
  if not public._is_admin_or_manager() then
    raise exception 'not_authorized';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.user_id,
           'name', u.name,
           'count', u.n)
         order by u.n desc, u.name), '[]'::jsonb)
    into r
    from (
      select d.user_id,
             coalesce((select nullif(trim(p.name),'') from public.profiles p where p.id = d.user_id),
                      max(nullif(trim(d.user_name),'')),
                      d.user_id::text) as name,
             count(*) as n
        from public.draft_discards d
       where d.user_id is not null
       group by d.user_id
    ) u;
  return r;
end $fn$$q$;
  execute $q$revoke all on function public.draft_discard_users() from public, anon$q$;
  execute $q$grant execute on function public.draft_discard_users() to authenticated$q$;
exception when others then
  raise notice 'function draft_discard_users skipped: %', sqlerrm;
end $d6$;

do $d5$
begin
  execute $q$revoke all on function public.log_draft_discard(jsonb,numeric,uuid,text) from public, anon$q$;
  execute $q$grant execute on function public.log_draft_discard(jsonb,numeric,uuid,text) to authenticated$q$;
exception when others then
  raise notice 'draft_discards grants skipped: %', sqlerrm;
end $d5$;

notify pgrst, 'reload schema';

-- ------------------------------------------------------------
-- 12) verification: every row should read 1
-- ------------------------------------------------------------
select 'customers.warehouse_id column' as item,
       (select count(*)::text from information_schema.columns
         where table_schema = 'public' and table_name = 'customers' and column_name = 'warehouse_id') as value
union all select 'fn _customer_wh',
  (select count(*)::text from pg_proc where proname = '_customer_wh')
union all select 'fn admin_set_customer_warehouse',
  (select count(*)::text from pg_proc where proname = 'admin_set_customer_warehouse')
union all select 'fn mk_is_admin',
  (select count(*)::text from pg_proc where proname = 'mk_is_admin')
union all select 'fn _cust_wh_order',
  (select count(*)::text from pg_proc where proname = '_cust_wh_order')
union all select 'trigger cust_wh_order',
  (select count(*)::text from pg_trigger where tgname = 'cust_wh_order')
union all select 'product_price_eff base unit only',
  (select case when pg_get_viewdef('public.product_price_eff'::regclass, true) like '%unit%' then '1' else '0' end)
union all select 'product_price_eff one row per product per wh',
  (select case when count(*) = 0 then '1' else '0' end from
     (select product_id, warehouse_id from public.product_price_eff
       group by product_id, warehouse_id having count(*) > 1) d)
union all select 'products_public on customer wh',
  (select case when pg_get_viewdef('public.products_public'::regclass, true) like '%_customer_wh%' then '1' else '0' end)
union all select 'products_public columns (14)',
  (select case when count(*) = 14 then '1' else '0' end from information_schema.columns
     where table_schema = 'public' and table_name = 'products_public')
union all select 'products_public never repeats a product',
  (select case when count(*) = 0 then '1' else '0' end from
     (select id from public.products_public group by id having count(*) > 1) d)
union all select 'fn place_order_core80',
  (select count(*)::text from pg_proc where proname = 'place_order_core80')
union all select 'core80 returns jsonb',
  (select case when pg_get_function_result(p.oid) = 'jsonb' then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'core80 security definer',
  (select case when p.prosecdef then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'core80 price from product_price_eff',
  (select case when pg_get_functiondef(p.oid) like '%product_price_eff%' then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'core80 qty from product_stock',
  (select case when pg_get_functiondef(p.oid) like '%from public.product_stock%' then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'core80 refuses a zero price',
  (select case when pg_get_functiondef(p.oid) like '%no_price%' then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'core80 keeps offers and coupons',
  (select case when pg_get_functiondef(p.oid) like '%sold_qty = sold_qty + v_q%'
                 and pg_get_functiondef(p.oid) like '%used_count = used_count + 1%' then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'core80 falls back to products.stock',
  (select case when pg_get_functiondef(p.oid) like '%v_avail := pr.stock%' then '1' else '0' end
     from pg_proc p where p.proname = 'place_order_core80' limit 1)
union all select 'place_order stub still closed (n/a = not in this db)',
  (select case when count(*) = 0 then 'n/a'
               when bool_or(pg_get_functiondef(p.oid) like '%update_required80%') then '1'
               else '0' end
     from pg_proc p where p.proname = 'place_order')
union all select 'orders.warehouse_id column',
  (select count(*)::text from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'warehouse_id')
union all select 'default warehouse',
  (select count(*)::text from public.warehouses where is_default)
union all select 'profiles.allow_credit column',
  (select count(*)::text from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'allow_credit')
union all select 'profiles.price_mode column',
  (select count(*)::text from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'price_mode')
union all select 'profiles price_mode check',
  (select count(*)::text from pg_constraint
    where conrelid = 'public.profiles'::regclass and conname = 'profiles_price_mode_chk')
union all select 'fn admin_set_user_flags',
  (select count(*)::text from pg_proc where proname = 'admin_set_user_flags')
union all select 'admin_set_user_flags is admin only',
  (select case when pg_get_functiondef(p.oid) like '%mk_is_admin%' then '1' else '0' end
     from pg_proc p where p.proname = 'admin_set_user_flags' limit 1)
union all select 'admin_set_user_flags bad_price_mode',
  (select case when pg_get_functiondef(p.oid) like '%bad_price_mode%' then '1' else '0' end
     from pg_proc p where p.proname = 'admin_set_user_flags' limit 1)
union all select 'trigger sales_guard_date',
  (select count(*)::text from pg_trigger where tgname = 'sales_guard_date')
union all select 'trigger sales_guard_credit',
  (select count(*)::text from pg_trigger where tgname = 'sales_guard_credit')
union all select 'guard code date_not_past',
  (select case when pg_get_functiondef(p.oid) like '%date_not_past%' then '1' else '0' end
     from pg_proc p where p.proname = '_sales_guard_date' limit 1)
union all select 'guard code credit_not_allowed_user',
  (select case when pg_get_functiondef(p.oid) like '%credit_not_allowed_user%' then '1' else '0' end
     from pg_proc p where p.proname = '_sales_guard_credit' limit 1)
union all select 'invoice_order writes sales.warehouse_id',
  (select case when pg_get_functiondef(p.oid) like '%order_id, channel, warehouse_id%' then '1' else '0' end
     from pg_proc p where p.proname = '_invoice_order' limit 1)
union all select 'invoice_order moves on that warehouse',
  (select case when pg_get_functiondef(p.oid) like '%_move_wh%' then '1' else '0' end
     from pg_proc p where p.proname = '_invoice_order' limit 1)
union all select 'invoice_order stops on a mismatch',
  (select case when pg_get_functiondef(p.oid) like '%sale_warehouse_mismatch%' then '1' else '0' end
     from pg_proc p where p.proname = '_invoice_order' limit 1)
union all select 'invoice_order keeps the invoice numbering',
  (select case when pg_get_functiondef(p.oid) like '%lpad(nextval(''public.sale_seq'')%' then '1' else '0' end
     from pg_proc p where p.proname = '_invoice_order' limit 1)
union all select 'sales.warehouse_id column',
  (select count(*)::text from information_schema.columns
    where table_schema = 'public' and table_name = 'sales' and column_name = 'warehouse_id')

union all select 'table draft_discards',
  (select count(*)::text from information_schema.tables
    where table_schema='public' and table_name='draft_discards')
union all select 'draft_discards columns (8)',
  (select case when count(*) = 8 then '1' else '0' end from information_schema.columns
    where table_schema='public' and table_name='draft_discards')
union all select 'draft_discards RLS on',
  (select case when relrowsecurity then '1' else '0' end from pg_class where oid='public.draft_discards'::regclass)
union all select 'draft_discards policies (2)',
  (select case when count(*) = 2 then '1' else '0' end from pg_policies
    where schemaname='public' and tablename='draft_discards')
union all select 'insert policy is own row only',
  (select case when pg_get_expr(p.polqual, p.polrelid) is null
                 and pg_get_expr(p.polwithcheck, p.polrelid) like '%auth.uid()%' then '1' else '0' end
     from pg_policy p join pg_class c on c.oid = p.polrelid
    where c.relname = 'draft_discards' and p.polname = 'dd_insert')
union all select 'read policy is admin or manager',
  (select case when pg_get_expr(p.polqual, p.polrelid) like '%_is_admin_or_manager%' then '1' else '0' end
     from pg_policy p join pg_class c on c.oid = p.polrelid
    where c.relname = 'draft_discards' and p.polname = 'dd_read')
union all select 'fn _is_admin_or_manager',
  (select count(*)::text from pg_proc where proname = '_is_admin_or_manager')
union all select 'fn log_draft_discard',
  (select count(*)::text from pg_proc where proname = 'log_draft_discard')
union all select 'log_draft_discard refuses empty items',
  (select case when pg_get_functiondef(p.oid) like '%bad_items%' then '1' else '0' end
     from pg_proc p where p.proname = 'log_draft_discard' limit 1)
union all select 'log_draft_discard records the caller',
  (select case when pg_get_functiondef(p.oid) like '%auth.uid()%'
                 and pg_get_functiondef(p.oid) like '%from public.profiles%' then '1' else '0' end
     from pg_proc p where p.proname = 'log_draft_discard' limit 1)
union all select 'fn admin_draft_discards (one signature only)',
  (select case when count(*) = 1 then '1' else '0' end from pg_proc where proname = 'admin_draft_discards')
union all select 'admin_draft_discards filters by user',
  (select case when pg_get_functiondef(p.oid) like '%p_user%' then '1' else '0' end
     from pg_proc p where p.proname = 'admin_draft_discards' limit 1)
union all select 'fn draft_discard_users',
  (select count(*)::text from pg_proc where proname = 'draft_discard_users')
union all select 'draft_discard_users is admin/manager only',
  (select case when pg_get_functiondef(p.oid) like '%_is_admin_or_manager%' then '1' else '0' end
     from pg_proc p where p.proname = 'draft_discard_users' limit 1)
union all select 'admin_draft_discards is admin/manager only',
  (select case when pg_get_functiondef(p.oid) like '%_is_admin_or_manager%' then '1' else '0' end
     from pg_proc p where p.proname = 'admin_draft_discards' limit 1)
union all select 'admin_draft_discards newest first',
  (select case when pg_get_functiondef(p.oid) like '%order by d.ts desc%' then '1' else '0' end
     from pg_proc p where p.proname = 'admin_draft_discards' limit 1)
;

do $p2$
declare n int;
begin
  begin
    select count(*) into n
      from public.products p
      join public.warehouses w on w.active
     where not exists (select 1 from public.product_stock ps
                        where ps.product_id = p.id and ps.warehouse_id = w.id);
    raise notice 'data: products with no stock row in an active warehouse = % (0 is clean)', n;
  exception when others then
    raise notice 'data: stock row check skipped: %', sqlerrm;
  end;
  begin
    select count(*) into n from public.customers where warehouse_id is not null;
    raise notice 'data: customers assigned to a warehouse = %', n;
  exception when others then
    raise notice 'data: customer warehouse count skipped: %', sqlerrm;
  end;
  begin
    select count(*) into n from public.profiles where coalesce(allow_credit,false) = false;
    raise notice 'data: users who cannot sell on credit = % (set allow_credit per user)', n;
  exception when others then
    raise notice 'data: allow_credit count skipped: %', sqlerrm;
  end;
end $p2$;
