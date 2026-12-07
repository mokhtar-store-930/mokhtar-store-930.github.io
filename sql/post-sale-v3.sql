-- post_sale_v3: units-aware sale (post_sale_v2) that also books the stock on the chosen warehouse.
-- Re-runnable, ASCII only. Requires post_sale_v2 to exist.
create or replace function public.post_sale_v3(p jsonb, p_wh uuid)
returns jsonb language plpgsql security definer set search_path=public as $fn$
declare r jsonb; v_no text; t0 timestamptz:=clock_timestamp(); x record;
begin
 r := public.post_sale_v2(p);
 v_no := coalesce(r->>'no','');
 if p_wh is not null and v_no <> '' then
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
end $fn$;
grant execute on function public.post_sale_v3(jsonb,uuid) to authenticated;
