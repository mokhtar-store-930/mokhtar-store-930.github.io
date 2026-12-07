-- Warehouse-aware stock count + warehouse transfer. ASCII only. Safe to re-run.
alter table public.stock_counts add column if not exists warehouse_id uuid;

create or replace function public.apply_count_wh(p_counts jsonb, p_wh uuid default null)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare
  v_wh uuid := p_wh; v_id bigint; v_lines int := 0; v_val numeric := 0;
  it jsonb; v_pid bigint; v_cnt numeric; v_sys numeric; v_diff numeric; v_cost numeric; v_name text;
begin
  if v_wh is null then select id into v_wh from public.warehouses order by is_default desc, name limit 1; end if;
  if v_wh is null then raise exception 'no_warehouse'; end if;
  insert into public.stock_counts (cat, created_at, lines, note, value_diff, warehouse_id, created_by)
  values ('', now(), 0, '', 0, v_wh, auth.uid()) returning id into v_id;
  for it in select * from jsonb_array_elements(coalesce(p_counts,'[]'::jsonb)) loop
    v_pid := (it->>'pid')::bigint;
    v_cnt := coalesce((it->>'counted')::numeric,0);
    select coalesce(sum(qty),0) into v_sys from public.product_stock where product_id=v_pid and warehouse_id=v_wh;
    v_diff := v_cnt - v_sys;
    select coalesce(cost,0), coalesce(name,'') into v_cost, v_name from public.products where id=v_pid;
    if v_diff <> 0 then
      update public.product_stock set qty = qty + v_diff where product_id=v_pid and warehouse_id=v_wh;
      if not found then
        insert into public.product_stock(product_id,warehouse_id,qty) values(v_pid,v_wh,v_cnt);
      end if;
      insert into public.stock_moves(product_id,delta,warehouse_id,ref,note,type,created_by)
      values (v_pid, v_diff, v_wh, 'count #'||v_id, '', 'count', auth.uid());
    end if;
    insert into public.stock_count_lines(count_id,product_id,product_name,expected,counted,diff)
    values (v_id, v_pid, v_name, v_sys, v_cnt, v_diff);
    v_lines := v_lines + 1;
    v_val := v_val + v_diff * coalesce(v_cost,0);
  end loop;
  update public.stock_counts set lines = v_lines, value_diff = v_val where id = v_id;
  return jsonb_build_object('id',v_id,'lines',v_lines,'value_diff',v_val,'warehouse',v_wh);
end $fn$;
grant execute on function public.apply_count_wh(jsonb,uuid) to authenticated;

create or replace function public.post_transfer(p jsonb)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare v_from uuid; v_to uuid; v_no text; it jsonb; v_pid bigint; v_pcs numeric;
begin
  v_from := (p->>'from')::uuid; v_to := (p->>'to')::uuid;
  if v_from is null or v_to is null then raise exception 'bad_warehouses'; end if;
  if v_from = v_to then raise exception 'same_warehouse'; end if;
  v_no := 'TR-'||to_char(now(),'YYMMDD-HH24MISS');
  for it in select * from jsonb_array_elements(coalesce(p->'items','[]'::jsonb)) loop
    v_pid := (it->>'pid')::bigint;
    v_pcs := coalesce((it->>'pcs')::numeric,0);
    if v_pcs <= 0 then raise exception 'bad_qty'; end if;
    update public.product_stock set qty = qty - v_pcs where product_id = v_pid and warehouse_id = v_from;
    insert into public.product_stock(product_id,warehouse_id,qty) values(v_pid,v_to,v_pcs)
      on conflict (product_id,warehouse_id) do update set qty = public.product_stock.qty + excluded.qty;
    insert into public.stock_moves(product_id,delta,warehouse_id,ref,note,type,created_by)
    values (v_pid,-v_pcs,v_from,v_no,'','transfer',auth.uid()),
           (v_pid, v_pcs,v_to,  v_no,'','transfer',auth.uid());
  end loop;
  return jsonb_build_object('no',v_no,'from',v_from,'to',v_to,'items',jsonb_array_length(coalesce(p->'items','[]'::jsonb)));
end $fn$;
grant execute on function public.post_transfer(jsonb) to authenticated;
