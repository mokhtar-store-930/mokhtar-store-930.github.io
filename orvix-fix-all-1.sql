-- ============================================================
-- Orvix 1 -- post_sale_v3 sells from the chosen warehouse
-- Run once in Supabase -> SQL Editor. ASCII only. Re-runnable.
-- Bug: post_sale_v3 called post_sale_v2 without telling it the
-- warehouse, so the stock check/deduction ran on the default
-- warehouse (0) and refused the sale, and only moved stock after.
-- Fix: gate the warehouse and set it BEFORE the sale is posted.
-- ============================================================
do $v3$
begin
  execute $q$create or replace function public.post_sale_v3(p jsonb, p_wh uuid)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare r jsonb; v_no text;
begin
 if p_wh is not null then
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
 end if;
 r := public.post_sale_v2(p);
 v_no := coalesce(r->>'no','');
 if v_no = '' then raise exception 'sale_not_posted'; end if;
 return r;
end $fn$$q$;
exception when others then
  raise notice 'function post_sale_v3 skipped: %', sqlerrm;
end $v3$;

do $g$
begin
  execute $q$revoke all on function public.post_sale_v3(jsonb,uuid) from public, anon$q$;
  execute $q$grant execute on function public.post_sale_v3(jsonb,uuid) to authenticated$q$;
exception when others then
  raise notice 'post_sale_v3 grant skipped: %', sqlerrm;
end $g$;

notify pgrst, 'reload schema';

select 'post_sale_v3 sets the warehouse first' as item,
  (select case when pg_get_functiondef(p.oid) like '%set_config(''orvix.wh''%' and pg_get_functiondef(p.oid) not like '%t0 timestamptz%' then '1' else '0' end
     from pg_proc p where p.proname='post_sale_v3' limit 1) as value;


-- ============================================================
-- Orvix 1 -- (1) stop the duplicate "auto" stock_moves rows
--            (2) profiles rows for the old role accounts
-- Run once in Supabase -> SQL Editor. ASCII only. Re-runnable.
-- No user data is deleted or changed by this file.
-- ============================================================

-- 1) Every stock move was logged twice: _move_wh writes the real row
--    (type purchase/sale/...), and the trigger trg_stock_move on
--    product_stock wrote a second row of type 'auto'. Every writer
--    already logs its own row, so the trigger goes.
do $m1$
begin
  execute $q$drop trigger if exists trg_stock_move on public.product_stock$q$;
exception when others then
  raise notice 'drop trg_stock_move skipped: %', sqlerrm;
end $m1$;

-- Old auto rows are NOT touched. This only counts them:
--   dup  = an original row exists with same product, warehouse, delta
--          and time (within 2 seconds)  -> safe to remove later
--   lone = an auto row with no original  -> keep, it is the only record
do $m2$
declare d int; l int;
begin
  select count(*) into d from public.stock_moves a
   where a.type = 'auto' and exists (select 1 from public.stock_moves o
     where o.type <> 'auto' and o.product_id = a.product_id
       and o.warehouse_id is not distinct from a.warehouse_id and o.delta = a.delta
       and abs(extract(epoch from (o.created_at - a.created_at))) <= 2);
  select count(*) into l from public.stock_moves a where a.type = 'auto';
  raise notice 'auto rows: % total, % duplicate an original, % have no original', l, d, l - d;
exception when others then
  raise notice 'auto count skipped: %', sqlerrm;
end $m2$;

-- 2) profiles rows for old role accounts that have none.
--    Role from the email name; admin and the owner account are never touched.
--    Same columns as the other test users: id, role, name, phone, active.
do $p1$
declare r record; v_role text; n int := 0;
begin
  for r in
    select u.id, u.email from auth.users u
     where lower(u.email) like '%@orvix1.app'
       and lower(u.email) <> 'admin@orvix1.app'
       and lower(u.email) <> 'mokhterkhaled930@gmail.com'
       and not exists (select 1 from public.profiles p where p.id = u.id)
  loop
    v_role := case
      when lower(r.email) like 'manager%'                                  then 'manager'
      when lower(r.email) ~ '(store|keeper|wh|warehouse)'                  then 'storekeeper'
      when lower(r.email) ~ '(acc|account)'                                then 'accountant'
      when lower(r.email) ~ '(order|clerk)'                                then 'orderclerk'
      else null end;
    if v_role is null then
      raise notice 'profile NOT created (role unclear): %', r.email;
    else
      insert into public.profiles(id, role, name, phone, active)
      values (r.id, v_role, split_part(r.email,'@',1), '', true)
      on conflict (id) do nothing;
      n := n + 1;
      raise notice 'profile created: % -> %', r.email, v_role;
    end if;
  end loop;
  raise notice 'profiles created: %', n;
exception when others then
  raise notice 'profiles step skipped: %', sqlerrm;
end $p1$;

notify pgrst, 'reload schema';

select 'trigger trg_stock_move gone (0 = fixed)' as item,
       (select count(*)::text from pg_trigger where tgname = 'trg_stock_move') as value
union all select 'old role emails still without profile',
       (select count(*)::text from auth.users u where lower(u.email) like '%@orvix1.app'
         and lower(u.email) <> 'admin@orvix1.app'
         and not exists (select 1 from public.profiles p where p.id = u.id));
