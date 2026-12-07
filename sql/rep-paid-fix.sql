-- ============================================================
-- Orvix 1 — إصلاح: الدفعة اللي بتتخطى بصمت عند تسليم طلب آجل
-- شغّله مرة واحدة في Supabase → SQL Editor (كله مرة واحدة).
-- مبني على تعريف rep_set_status الموجود فعلًا في القاعدة.
-- ============================================================
begin;

-- ============================================================
-- 1) مكان آمن لأي دفعة مش لاقية دفتر عميل — عشان ما تضيعش
-- ============================================================
create table if not exists public.rep_payments_unlinked (
  id         bigserial primary key,
  order_id   text not null,
  sale_no    text,
  rep_id     uuid,
  amount     numeric not null check (amount > 0),
  resolved   boolean not null default false,
  note       text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists rep_payments_unlinked_order_idx on public.rep_payments_unlinked (order_id);

alter table public.rep_payments_unlinked enable row level security;
revoke all on public.rep_payments_unlinked from public, anon, authenticated;
revoke all on sequence public.rep_payments_unlinked_id_seq from public, anon, authenticated;

-- علامة على الطلب إن فيه دفعة محتاجة مراجعة
alter table public.orders add column if not exists pay_unlinked boolean not null default false;

-- ============================================================
-- 2) دالة المندوب بقت تدوّر على الدفتر بطريقتين، ولو مالقتهوش تسجّل
--    الدفعة في قائمة المراجعة بدل ما تتخطى بصمت.
--    نفس التوقيع بالحرف، فالتطبيق الحالي مش هيتأثر.
-- ============================================================
create or replace function public.rep_set_status(p_id text, p_status text, p_paid numeric default -1)
 returns void language plpgsql security definer set search_path = public as $$
declare o public.orders%rowtype; v_no text; lid bigint; v_paid numeric; v_pm text;
begin
  if not public.is_rep() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_status <> 'delivered' then raise exception 'rep can only mark delivered'; end if;
  update public.orders set status = 'delivered', updated_at = now(), history = history || jsonb_build_array(jsonb_build_object('st','delivered','ts', now(),'by', auth.uid()))
   where id = p_id and rep_id = auth.uid() and status = 'assigned' and wh_received_at is not null returning * into o;
  if not found then
    if exists (select 1 from public.orders where id = p_id and rep_id = auth.uid() and status = 'assigned') then
      raise exception 'wh_first';
    end if;
    raise exception 'order not assigned to you';
  end if;
  perform public._invoice_order(o);
  select invoice_no into v_no from public.orders where id = o.id;
  v_pm := coalesce(o.pay_method,'cash');
  if o.pay = 'credit' then
    v_paid := greatest(0, coalesce(p_paid, 0));
    if v_paid > 0 then
      if v_paid > o.total then raise exception 'paid_over_total'; end if;
      -- (1) الدفتر اللي اتعملت عليه الفاتورة
      lid := null;
      select s.customer_id into lid from public.sales s where s.order_id = o.id order by s.id desc limit 1;
      -- (2) لو الفاتورة من غير دفتر: دفتر العميل من بروفايل الطلب
      if lid is null and o.customer_id is not null then
        select cp.ledger_id into lid from public.customer_profiles cp where cp.id = o.customer_id;
      end if;
      if lid is not null then
        insert into public.payments (kind, party_id, amount, note)
        values ('c', lid, v_paid, 'دفعة للمندوب على فاتورة '||coalesce(v_no,'')||' (الطلب '||o.id||')');
        update public.orders set pay_unlinked = false where id = o.id;
      else
        -- (3) مفيش دفتر خالص: المبلغ يتسجل في قائمة المراجعة، مش يضيع
        insert into public.rep_payments_unlinked (order_id, sale_no, rep_id, amount, note)
        values (o.id, v_no, auth.uid(), v_paid, 'دفعة من مندوب — مفيش دفتر عميل مربوط');
        update public.orders set pay_unlinked = true where id = o.id;
      end if;
      insert into public.rep_collections (rep_id, order_id, sale_no, amount, kind)
      values (auth.uid(), o.id, v_no, v_paid, 'credit_payment');
    end if;
    update public.orders set collected = v_paid where id = o.id;
  elsif v_pm = 'cash' then
    insert into public.rep_collections (rep_id, order_id, sale_no, amount, kind)
    values (auth.uid(), o.id, v_no, o.total, 'cash_sale');
    update public.orders set collected = o.total where id = o.id;
  else
    -- فودافون كاش / انستاباي: الفلوس مش في إيد المندوب
    update public.orders set collected = 0 where id = o.id;
  end if;
end $$;

-- ============================================================
-- 3) دالة المندوب يسألها بعد التسليم: الدفعة اتسجلت ولا لأ
-- ============================================================
create or replace function public.rep_payment_state(p_id text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o public.orders%rowtype; v_unlinked boolean := false; v_pay_rows int := 0;
begin
  if not (public.is_rep() or public.is_admin()) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select * into o from public.orders where id = p_id;
  if not found then raise exception 'order not found'; end if;
  select count(*) into v_pay_rows from public.payments
   where note like '%الطلب '||o.id||')%';
  select exists(select 1 from public.rep_payments_unlinked where order_id = o.id and not resolved)
    into v_unlinked;
  return jsonb_build_object(
    'order_id', o.id,
    'pay', o.pay,
    'collected', coalesce(o.collected, 0),
    'unlinked', v_unlinked,
    'recorded_on_account', (v_pay_rows > 0 and not v_unlinked)
  );
end $$;

-- ============================================================
-- 4) صلاحيات
-- ============================================================
revoke all on function public.rep_payment_state(text) from public, anon;
grant execute on function public.rep_payment_state(text) to authenticated;

-- قائمة المراجعة للإدارة
create or replace function public.admin_unlinked_payments() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.id, 'order_id', u.order_id, 'sale_no', u.sale_no,
           'rep', (select p.name from public.profiles p where p.id = u.rep_id),
           'amount', u.amount, 'resolved', u.resolved, 'created_at', u.created_at)
           order by u.id desc), '[]'::jsonb)
    into r from public.rep_payments_unlinked u where not u.resolved;
  return r;
end $$;

revoke all on function public.admin_unlinked_payments() from public, anon;
grant execute on function public.admin_unlinked_payments() to authenticated;

notify pgrst, 'reload schema';

-- تحقق: المفروض يرجّع 0 لو مفيش دفعات معلقة
select count(*) as pending_unlinked from public.rep_payments_unlinked where not resolved;

commit;

-- ============================================================
-- الرجوع (لو احتاج): بيرجّع rep_set_status للنسخة القديمة
-- ============================================================
/*
begin;
create or replace function public.rep_set_status(p_id text, p_status text, p_paid numeric default -1)
 returns void language plpgsql security definer set search_path = public as $$
declare o public.orders%rowtype; v_no text; lid bigint; v_paid numeric; v_pm text;
begin
  if not public.is_rep() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_status <> 'delivered' then raise exception 'rep can only mark delivered'; end if;
  update public.orders set status = 'delivered', updated_at = now(), history = history || jsonb_build_array(jsonb_build_object('st','delivered','ts', now(),'by', auth.uid()))
   where id = p_id and rep_id = auth.uid() and status = 'assigned' and wh_received_at is not null returning * into o;
  if not found then
    if exists (select 1 from public.orders where id = p_id and rep_id = auth.uid() and status = 'assigned') then
      raise exception 'wh_first';
    end if;
    raise exception 'order not assigned to you';
  end if;
  perform public._invoice_order(o);
  select invoice_no into v_no from public.orders where id = o.id;
  v_pm := coalesce(o.pay_method,'cash');
  if o.pay = 'credit' then
    v_paid := greatest(0, coalesce(p_paid, 0));
    if v_paid > 0 then
      if v_paid > o.total then raise exception 'paid_over_total'; end if;
      select s.customer_id into lid from public.sales s where s.order_id = o.id order by s.id desc limit 1;
      if lid is not null then
        insert into public.payments (kind, party_id, amount, note)
        values ('c', lid, v_paid, 'دفعة للمندوب على فاتورة '||coalesce(v_no,'')||' (الطلب '||o.id||')');
      end if;
      insert into public.rep_collections (rep_id, order_id, sale_no, amount, kind)
      values (auth.uid(), o.id, v_no, v_paid, 'credit_payment');
    end if;
    update public.orders set collected = v_paid where id = o.id;
  elsif v_pm = 'cash' then
    insert into public.rep_collections (rep_id, order_id, sale_no, amount, kind)
    values (auth.uid(), o.id, v_no, o.total, 'cash_sale');
    update public.orders set collected = o.total where id = o.id;
  else
    update public.orders set collected = 0 where id = o.id;
  end if;
end $$;
drop function if exists public.rep_payment_state(text);
drop function if exists public.admin_unlinked_payments();
drop table if exists public.rep_payments_unlinked;
alter table public.orders drop column if exists pay_unlinked;
notify pgrst, 'reload schema';
commit;
*/
