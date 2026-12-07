-- rep_set_status_v2: warehouse aware delivery + collection posting. Re-runnable, ASCII.
create or replace function public.rep_set_status_v2(p_id text,p_status text,p_paid numeric default -1,p_wh uuid default null)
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
 v_tot := coalesce(o.total,0);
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
end $fn$;
-- data fix: movement 164 was booked on MAIN while the order was on AUDIT-WH
do $$
begin
 if exists(select 1 from public.stock_moves where id=164 and warehouse_id='185b9a90-72f2-4d24-9ee0-e2b9f619a6c2') then
   update public.stock_moves set warehouse_id='d97a912b-22bb-417f-89d2-c2c6f229a674' where id=164;
   update public.product_stock set qty=qty+12 where product_id=564 and warehouse_id='185b9a90-72f2-4d24-9ee0-e2b9f619a6c2';
   update public.product_stock set qty=qty-12 where product_id=564 and warehouse_id='d97a912b-22bb-417f-89d2-c2c6f229a674';
 end if;
end $$;
