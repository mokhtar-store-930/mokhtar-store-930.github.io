-- products_public v2: customer catalog.
-- Stock = quantity in the selling warehouse only (MAIN below), not the sum of all warehouses.
-- Test items (name starting with TEST) and inactive products are hidden.
-- Re-runnable, ASCII only.
-- To sell from another warehouse, change the uuid in the "selling" CTE.
create or replace view public.products_public as
with selling as (select '185b9a90-72f2-4d24-9ee0-e2b9f619a6c2'::uuid as wh),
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
  and upper(coalesce(p.name,'')) not like 'TEST%';
grant select on public.products_public to anon, authenticated;
