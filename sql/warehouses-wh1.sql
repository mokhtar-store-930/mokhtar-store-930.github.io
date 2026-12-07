-- ============================================================
-- Orvix 1 — مخازن متعددة (patch wh1)
-- شغّله مرة واحدة في Supabase → SQL Editor، الملف كله مرة واحدة.
-- كل حاجة جوه transaction واحدة: لو حصل خطأ في أي سطر، مفيش حاجة بتتغير.
-- التصميم مبني على الـschema الحالي (patch59 + patches 62..81).
-- ============================================================
begin;

-- ============================================================
-- 1) جدول المخازن
-- ============================================================
create table if not exists public.warehouses (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  code        text not null unique,
  active      boolean not null default true,
  is_default  boolean not null default false,
  note        text not null default '',
  created_at  timestamptz not null default now()
);

-- مخزن افتراضي واحد بس في أي وقت
create unique index if not exists warehouses_one_default
  on public.warehouses (is_default) where is_default;

insert into public.warehouses (name, code, is_default)
values ('المخزن الرئيسي', 'MAIN', true)
on conflict (code) do nothing;

-- لو فيه مخازن قديمة ومفيش افتراضي، خلي أول واحد افتراضي
update public.warehouses w
   set is_default = true
 where w.id = (select id from public.warehouses order by created_at limit 1)
   and not exists (select 1 from public.warehouses where is_default);

-- ============================================================
-- 2) أرصدة لكل صنف/مخزن + نقل الأرصدة الحالية للمخزن الرئيسي
--    ملاحظة: products.stock يفضل زي ما هو = الإجمالي في كل المخازن
-- ============================================================
create table if not exists public.product_stock (
  product_id   bigint not null references public.products(id) on delete cascade,
  warehouse_id uuid   not null references public.warehouses(id) on delete restrict,
  qty          int    not null default 0,
  updated_at   timestamptz not null default now(),
  primary key (product_id, warehouse_id)
);
create index if not exists product_stock_wh_idx on public.product_stock (warehouse_id);

insert into public.product_stock (product_id, warehouse_id, qty)
select p.id, w.id, p.stock
  from public.products p
  cross join public.warehouses w
 where w.is_default
on conflict (product_id, warehouse_id) do nothing;

-- ============================================================
-- 3) ربط المستندات بالمخزن
-- ============================================================
alter table public.stock_moves  add column if not exists warehouse_id uuid references public.warehouses(id) on delete set null;
alter table public.sales        add column if not exists warehouse_id uuid references public.warehouses(id) on delete set null;
alter table public.buys         add column if not exists warehouse_id uuid references public.warehouses(id) on delete set null;
alter table public.returns      add column if not exists warehouse_id uuid references public.warehouses(id) on delete set null;
alter table public.stock_counts add column if not exists warehouse_id uuid references public.warehouses(id) on delete set null;
alter table public.orders       add column if not exists warehouse_id uuid references public.warehouses(id) on delete set null;

-- كل المستندات القديمة تتسجل على المخزن الرئيسي
update public.stock_moves  set warehouse_id = (select id from public.warehouses where is_default) where warehouse_id is null;
update public.sales        set warehouse_id = (select id from public.warehouses where is_default) where warehouse_id is null;
update public.buys         set warehouse_id = (select id from public.warehouses where is_default) where warehouse_id is null;
update public.returns      set warehouse_id = (select id from public.warehouses where is_default) where warehouse_id is null;
update public.stock_counts set warehouse_id = (select id from public.warehouses where is_default) where warehouse_id is null;
update public.orders       set warehouse_id = (select id from public.warehouses where is_default) where warehouse_id is null;

create index if not exists sales_wh_idx        on public.sales (warehouse_id);
create index if not exists buys_wh_idx         on public.buys (warehouse_id);
create index if not exists stock_moves_wh_idx  on public.stock_moves (warehouse_id);

-- ============================================================
-- 4) التحويل بين المخازن (سند)
-- ============================================================
create sequence if not exists public.stock_transfer_seq;

create table if not exists public.stock_transfers (
  id         bigint generated always as identity primary key,
  no         text not null unique,
  d          date not null default current_date,
  from_wh    uuid not null references public.warehouses(id) on delete restrict,
  to_wh      uuid not null references public.warehouses(id) on delete restrict,
  note       text not null default '',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  check (from_wh <> to_wh)
);

create table if not exists public.stock_transfer_items (
  id          bigint generated always as identity primary key,
  transfer_id bigint not null references public.stock_transfers(id) on delete cascade,
  product_id  bigint references public.products(id) on delete set null,
  product_name text not null default '',
  pcs         int not null check (pcs > 0)
);
create index if not exists stock_transfer_items_t_idx on public.stock_transfer_items (transfer_id);

-- ============================================================
-- 5) القلب: كل حركة مخزون بقت مربوطة بمخزن
--    كل الدوال القديمة (بيع/شراء/مرتجع/جرد/تسوية/فاتورة طلب)
--    بتعدي على _move، فمفيش دالة قديمة اتغير جسمها.
-- ============================================================

-- المخزن المحدد في الجلسة (بيحدده الـwrapper)
create or replace function public._wh_guc() returns uuid
language plpgsql stable security definer set search_path = public as $$
declare v text; w uuid;
begin
  begin
    v := current_setting('orvix.wh', true);
  exception when others then v := null;
  end;
  if v is null or v = '' then return null; end if;
  begin w := v::uuid; exception when others then return null; end;
  return w;
end $$;

-- المخزن الافتراضي
create or replace function public._wh_default() returns uuid
language plpgsql stable security definer set search_path = public as $$
declare w uuid;
begin
  w := public._wh_guc();
  if w is not null then return w; end if;
  select id into w from public.warehouses where is_default limit 1;
  return w;
end $$;

-- المخزن من رقم المستند (بيع/شراء/مرتجع) لو الجلسة مش محددة
create or replace function public._wh_resolve(p_ref text) returns uuid
language plpgsql stable security definer set search_path = public as $$
declare w uuid;
begin
  w := public._wh_guc();
  if w is not null then return w; end if;
  if coalesce(p_ref,'') <> '' then
    select warehouse_id into w from public.sales   where no = p_ref limit 1;
    if w is not null then return w; end if;
    select warehouse_id into w from public.buys    where no = p_ref limit 1;
    if w is not null then return w; end if;
    select warehouse_id into w from public.returns where no = p_ref limit 1;
    if w is not null then return w; end if;
  end if;
  return public._wh_default();
end $$;

-- الحركة نفسها على مخزن محدد
create or replace function public._move_wh(p_pid bigint, p_delta int, p_type text, p_ref text, p_note text, p_wh uuid)
returns void language plpgsql security definer set search_path = public as $$
declare pn text; q int;
begin
  if p_wh is null then raise exception 'warehouse_required'; end if;
  update public.products set stock = stock + p_delta where id = p_pid returning name into pn;
  if pn is null then raise exception 'unknown product'; end if;
  insert into public.product_stock (product_id, warehouse_id, qty)
  values (p_pid, p_wh, p_delta)
  on conflict (product_id, warehouse_id)
  do update set qty = public.product_stock.qty + excluded.qty, updated_at = now()
  returning qty into q;
  if q < 0 then
    -- نفس صيغة الرسالة القديمة عشان التطبيق يترجمها لـ«المخزون مش هيكفي»
    raise exception 'stock would go negative: %', pn;
  end if;
  insert into public.stock_moves (product_id, product_name, delta, type, ref, note, warehouse_id)
  values (p_pid, pn, p_delta, p_type, p_ref, p_note, p_wh);
end $$;

-- نفس التوقيع القديم بالحرف — كل الدوال الموجودة بتشتغل زي ما هي
create or replace function public._move(p_pid bigint, p_delta int, p_type text, p_ref text, p_note text default '')
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._move_wh(p_pid, p_delta, p_type, p_ref, p_note, public._wh_resolve(p_ref));
end $$;

-- ختم المخزن على أي مستند جديد (لو الكود مش محدد)
create or replace function public._wh_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.warehouse_id is null then
    new.warehouse_id := public._wh_default();
  end if;
  return new;
end $$;

drop trigger if exists wh_stamp_sales   on public.sales;
drop trigger if exists wh_stamp_buys    on public.buys;
drop trigger if exists wh_stamp_returns on public.returns;
drop trigger if exists wh_stamp_counts  on public.stock_counts;
drop trigger if exists wh_stamp_orders  on public.orders;

create trigger wh_stamp_sales   before insert on public.sales        for each row execute function public._wh_stamp();
create trigger wh_stamp_buys    before insert on public.buys         for each row execute function public._wh_stamp();
create trigger wh_stamp_returns before insert on public.returns      for each row execute function public._wh_stamp();
create trigger wh_stamp_counts  before insert on public.stock_counts for each row execute function public._wh_stamp();
create trigger wh_stamp_orders  before insert on public.orders       for each row execute function public._wh_stamp();

-- الصنف الجديد: كود واحد، ويظهر في كل المخازن النشطة برصيد صفر
create or replace function public._wh_seed_product() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.product_stock (product_id, warehouse_id, qty)
  select new.id, w.id, case when w.is_default then coalesce(new.stock,0) else 0 end
    from public.warehouses w
   where w.active
  on conflict (product_id, warehouse_id) do nothing;
  return new;
end $$;

drop trigger if exists wh_seed_product on public.products;
create trigger wh_seed_product after insert on public.products
  for each row execute function public._wh_seed_product();

-- ============================================================
-- 6) دوال جديدة بتقبل warehouse_id (القديمة تفضل شغالة)
-- ============================================================

create or replace function public._wh_check(p_wh uuid) returns uuid
language plpgsql stable security definer set search_path = public as $$
begin
  if p_wh is null then raise exception 'warehouse_required'; end if;
  if not exists (select 1 from public.warehouses where id = p_wh and active) then
    raise exception 'unknown warehouse';
  end if;
  return p_wh;
end $$;

-- بيع
create or replace function public.post_sale_wh(p jsonb, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.post_sale(p);
end $$;

create or replace function public.post_sale_pos_wh(p jsonb, p_request_id uuid, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.post_sale_pos(p, p_request_id);
end $$;

-- شراء
create or replace function public.post_purchase_wh(p jsonb, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.post_purchase(p);
end $$;

create or replace function public.post_purchase_pos_wh(p jsonb, p_request_id uuid, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.post_purchase_pos(p, p_request_id);
end $$;

-- مرتجع
create or replace function public.post_return_wh(p jsonb, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.post_return(p);
end $$;

-- رصيد افتتاحي
create or replace function public.admin_add_opening_stock_wh(p_pid bigint, p_qty int, p_wh uuid, p_note text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  return public.admin_add_opening_stock(p_pid, p_qty, p_note);
end $$;

-- تسوية مخزون
create or replace function public.stock_adjust_wh(p_pid bigint, p_delta int, p_type text, p_note text, p_wh uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public._wh_check(p_wh);
  perform set_config('orvix.wh', p_wh::text, true);
  perform public.stock_adjust(p_pid, p_delta, p_type, p_note);
end $$;

-- الجرد: نفس منطق apply_count بالحرف، بس المتوقع من رصيد المخزن مش الإجمالي
create or replace function public.apply_count_wh(p_counts jsonb, p_cat text, p_wh uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c jsonb; pr public.products%rowtype; d int; n int := 0; v numeric := 0; cid bigint; k int := 0;
        cnt int; cur int; pn text;
begin
  perform public._require_perm('stock.count');
  perform public._wh_check(p_wh);
  insert into public.stock_counts (lines, value_diff, cat, warehouse_id)
  values (0, 0, coalesce(p_cat,''), p_wh) returning id into cid;
  for c in select * from jsonb_array_elements(p_counts) loop
    cnt := (c->>'counted')::int;
    if cnt < 0 then raise exception 'bad_count'; end if;
    select * into pr from public.products where id = (c->>'pid')::bigint for update;
    if found then
      select qty into cur from public.product_stock where product_id = pr.id and warehouse_id = p_wh;
      cur := coalesce(cur, 0);
      d := cnt - cur;
      insert into public.stock_count_lines (count_id, product_id, product_name, cat, expected, counted, diff, cost)
      values (cid, pr.id, pr.name, coalesce(pr.cat,''), cur, cnt, d, pr.cost);
      k := k + 1;
      if d <> 0 then
        perform public._move_wh(pr.id, d, 'count', 'جرد #' || cid, '', p_wh);
        n := n + 1; v := v + d * pr.cost;
      end if;
    end if;
  end loop;
  update public.stock_counts set lines = k, value_diff = v, note = n || ' فروقات' where id = cid;
  return jsonb_build_object('id', cid, 'counted', k, 'lines', n, 'value_diff', v, 'warehouse_id', p_wh);
end $$;

-- التحويل بين المخازن
-- p = {"from":"uuid","to":"uuid","note":"...","d":"2026-12-07","items":[{"pid":558,"pcs":10}]}
create or replace function public.post_transfer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare it jsonb; pr public.products%rowtype; v_from uuid; v_to uuid; v_no text; v_id bigint;
        v_pcs int; v_n int := 0; cur int;
begin
  perform public._require_perm('stock.adjust');
  v_from := nullif(p->>'from','')::uuid;
  v_to   := nullif(p->>'to','')::uuid;
  if v_from is null or v_to is null then raise exception 'warehouse_required'; end if;
  if v_from = v_to then raise exception 'same_warehouse'; end if;
  perform public._wh_check(v_from);
  perform public._wh_check(v_to);
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') = 0 then
    raise exception 'no items';
  end if;

  v_no := 'ت-' || lpad(nextval('public.stock_transfer_seq')::text, 4, '0');
  insert into public.stock_transfers (no, d, from_wh, to_wh, note)
  values (v_no, coalesce(nullif(p->>'d','')::date, current_date), v_from, v_to, coalesce(p->>'note',''))
  returning id into v_id;

  for it in select * from jsonb_array_elements(p->'items') loop
    v_pcs := coalesce((it->>'pcs')::int, 0);
    if v_pcs <= 0 then raise exception 'bad qty'; end if;
    select * into pr from public.products where id = (it->>'pid')::bigint for update;
    if not found then raise exception 'unknown product'; end if;
    select qty into cur from public.product_stock where product_id = pr.id and warehouse_id = v_from;
    if coalesce(cur,0) < v_pcs then
      raise exception 'stock would go negative in warehouse: %', pr.name;
    end if;
    insert into public.stock_transfer_items (transfer_id, product_id, product_name, pcs)
    values (v_id, pr.id, pr.name, v_pcs);
    perform public._move_wh(pr.id, -v_pcs, 'transfer_out', v_no, coalesce(p->>'note',''), v_from);
    perform public._move_wh(pr.id,  v_pcs, 'transfer_in',  v_no, coalesce(p->>'note',''), v_to);
    v_n := v_n + 1;
  end loop;

  return jsonb_build_object('id', v_id, 'no', v_no, 'lines', v_n, 'from', v_from, 'to', v_to);
end $$;

-- إدارة المخازن
create or replace function public.admin_list_warehouses() returns jsonb
language plpgsql stable security definer set search_path = public as $$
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
end $$;

create or replace function public.admin_save_warehouse(p_id uuid, p_name text, p_code text, p_active boolean, p_default boolean)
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
    -- كل الأصناف الموجودة تظهر في المخزن الجديد برصيد صفر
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
end $$;

create or replace function public.admin_set_default_warehouse(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public._require_perm('products');
  if not exists (select 1 from public.warehouses where id = p_id) then
    raise exception 'unknown warehouse';
  end if;
  update public.warehouses set is_default = false where is_default and id <> p_id;
  update public.warehouses set is_default = true, active = true where id = p_id;
  return jsonb_build_object('id', p_id, 'ok', true);
end $$;

-- رصيد صنف في كل المخازن (لكارت الصنف)
create or replace function public.product_stock_all(p_pid bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if public.is_cashier79() then raise exception 'not_allowed'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('warehouse_id', w.id, 'name', w.name, 'qty', coalesce(s.qty,0))
           order by w.is_default desc, w.created_at), '[]'::jsonb)
    into r
    from public.warehouses w
    left join public.product_stock s on s.warehouse_id = w.id and s.product_id = p_pid
   where w.active;
  return r;
end $$;

-- ============================================================
-- 7) الصلاحيات (RLS)
-- ============================================================
alter table public.warehouses           enable row level security;
alter table public.product_stock        enable row level security;
alter table public.stock_transfers      enable row level security;
alter table public.stock_transfer_items enable row level security;

revoke all on public.warehouses, public.product_stock, public.stock_transfers, public.stock_transfer_items from public, anon, authenticated;
grant select on public.warehouses, public.product_stock, public.stock_transfers, public.stock_transfer_items to authenticated;

drop policy if exists wh_read      on public.warehouses;
drop policy if exists ps_read      on public.product_stock;
drop policy if exists st_read      on public.stock_transfers;
drop policy if exists sti_read     on public.stock_transfer_items;

create policy wh_read  on public.warehouses           for select to authenticated using (true);
create policy ps_read  on public.product_stock        for select to authenticated using (not public.is_cashier79());
create policy st_read  on public.stock_transfers      for select to authenticated using (not public.is_cashier79());
create policy sti_read on public.stock_transfer_items for select to authenticated using (not public.is_cashier79());

-- الدوال الجديدة: ممنوعة على anon، مسموحة للمسجلين (الدالة نفسها بتتحقق من الصلاحية)
revoke all on function public.post_sale_wh(jsonb,uuid), public.post_sale_pos_wh(jsonb,uuid,uuid),
                       public.post_purchase_wh(jsonb,uuid), public.post_purchase_pos_wh(jsonb,uuid,uuid),
                       public.post_return_wh(jsonb,uuid), public.admin_add_opening_stock_wh(bigint,int,uuid,text),
                       public.stock_adjust_wh(bigint,int,text,text,uuid), public.apply_count_wh(jsonb,text,uuid),
                       public.post_transfer(jsonb), public.admin_list_warehouses(),
                       public.admin_save_warehouse(uuid,text,text,boolean,boolean),
                       public.admin_set_default_warehouse(uuid), public.product_stock_all(bigint)
  from public, anon;

grant execute on function public.post_sale_wh(jsonb,uuid), public.post_sale_pos_wh(jsonb,uuid,uuid),
                       public.post_purchase_wh(jsonb,uuid), public.post_purchase_pos_wh(jsonb,uuid,uuid),
                       public.post_return_wh(jsonb,uuid), public.admin_add_opening_stock_wh(bigint,int,uuid,text),
                       public.stock_adjust_wh(bigint,int,text,text,uuid), public.apply_count_wh(jsonb,text,uuid),
                       public.post_transfer(jsonb), public.admin_list_warehouses(),
                       public.admin_save_warehouse(uuid,text,text,boolean,boolean),
                       public.admin_set_default_warehouse(uuid), public.product_stock_all(bigint)
  to authenticated;

revoke all on function public._wh_guc(), public._wh_default(), public._wh_resolve(text),
                       public._wh_check(uuid), public._move_wh(bigint,int,text,text,text,uuid),
                       public._wh_stamp(), public._wh_seed_product()
  from public, anon, authenticated;

notify pgrst, 'reload schema';

-- ============================================================
-- 8) تحقق سريع بعد التشغيل (المفروض كل الصفوف total = 0)
-- ============================================================
select w.name as warehouse, coalesce(sum(s.qty),0) as total_qty
  from public.warehouses w
  left join public.product_stock s on s.warehouse_id = w.id
 group by w.name
 order by w.name;

select count(*) as products_with_mismatch
  from public.products p
  left join (select product_id, sum(qty) q from public.product_stock group by product_id) s
         on s.product_id = p.id
 where coalesce(s.q,0) <> p.stock;

commit;

-- ============================================================
-- الرجوع (rollback) — شغّله بس لو عايز تلغي كل حاجة
-- البيانات الأصلية (products.stock والفواتير) مش بتتأثر.
-- ============================================================
/*
begin;

drop trigger if exists wh_stamp_sales   on public.sales;
drop trigger if exists wh_stamp_buys    on public.buys;
drop trigger if exists wh_stamp_returns on public.returns;
drop trigger if exists wh_stamp_counts  on public.stock_counts;
drop trigger if exists wh_stamp_orders  on public.orders;
drop trigger if exists wh_seed_product  on public.products;

-- رجّع _move زي الأصل
create or replace function public._move(p_pid bigint, p_delta int, p_type text, p_ref text, p_note text default '')
returns void language plpgsql security definer set search_path = public as $$
declare pn text;
begin
  update public.products set stock = stock + p_delta where id = p_pid returning name into pn;
  insert into public.stock_moves (product_id, product_name, delta, type, ref, note) values (p_pid, pn, p_delta, p_type, p_ref, p_note);
end $$;

drop function if exists public.post_sale_wh(jsonb,uuid);
drop function if exists public.post_sale_pos_wh(jsonb,uuid,uuid);
drop function if exists public.post_purchase_wh(jsonb,uuid);
drop function if exists public.post_purchase_pos_wh(jsonb,uuid,uuid);
drop function if exists public.post_return_wh(jsonb,uuid);
drop function if exists public.admin_add_opening_stock_wh(bigint,int,uuid,text);
drop function if exists public.stock_adjust_wh(bigint,int,text,text,uuid);
drop function if exists public.apply_count_wh(jsonb,text,uuid);
drop function if exists public.post_transfer(jsonb);
drop function if exists public.admin_list_warehouses();
drop function if exists public.admin_save_warehouse(uuid,text,text,boolean,boolean);
drop function if exists public.admin_set_default_warehouse(uuid);
drop function if exists public.product_stock_all(bigint);

alter table public.stock_moves  drop column if exists warehouse_id;
alter table public.sales        drop column if exists warehouse_id;
alter table public.buys         drop column if exists warehouse_id;
alter table public.returns      drop column if exists warehouse_id;
alter table public.stock_counts drop column if exists warehouse_id;
alter table public.orders       drop column if exists warehouse_id;

drop table if exists public.stock_transfer_items;
drop table if exists public.stock_transfers;
drop table if exists public.product_stock;
drop table if exists public.warehouses;
drop sequence if exists public.stock_transfer_seq;

drop function if exists public._move_wh(bigint,int,text,text,text,uuid);
drop function if exists public._wh_resolve(text);
drop function if exists public._wh_check(uuid);
drop function if exists public._wh_stamp();
drop function if exists public._wh_seed_product();
drop function if exists public._wh_default();
drop function if exists public._wh_guc();

notify pgrst, 'reload schema';
commit;
*/
