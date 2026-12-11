-- =====================================================================
-- CampusStore — Assignment 7: SQL query exercises
-- Run each query in Supabase → SQL Editor after schema.sql + seed.sql.
-- Paste the results into docs/evidence/A7.md.
-- =====================================================================

-- Q1. List all categories
select id, name, image, created_at
from public.category
order by id;

-- Q1b. List all products
select id, name, category_id, quantity, price, stock, is_available
from public.products
order by id;

-- Q2. Products belonging to ONE selected category (looked up by name, not by assumed ID)
select id, name, quantity, price
from public.products
where category_id = (select id from public.category where name = 'Stationery')
order by name;

-- Q3. Case-insensitive partial name search ('BOTTLE', 'Bottle', 'bottle' all match)
select id, name, price
from public.products
where name ilike '%bottle%';

-- Q4. Products priced below ₹100, cheapest first
select id, name, price
from public.products
where price < 100
order by price asc;

-- Q4b. All products sorted by ascending price
select id, name, price
from public.products
order by price asc;

-- Q5. JOIN: each product with its category name
select p.id, p.name as product_name, p.price, c.name as category_name
from public.products as p
join public.category as c on c.id = p.category_id
order by c.name, p.name;

-- Q6. Count products per category, INCLUDING categories with zero products.
--     LEFT JOIN keeps every category; COUNT(p.id) counts 0 when there is no match.
select c.id, c.name, count(p.id) as total_products
from public.category as c
left join public.products as p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- Q7. Targeted UPDATE of ONE product's image.
--   Step 1: find the exact row and note its id.
select p.id, p.name, c.name as category_name, p.image
from public.products as p
join public.category as c on c.id = p.category_id
where p.name = 'Steel Water Bottle' and c.name = 'Bottles & Mugs';

--   Step 2: update only that row. The subquery must return exactly one id
--   (if it ever matched two rows, PostgreSQL would raise an error instead of
--   updating many rows). RETURNING shows the changed row.
update public.products
set image = 'https://placehold.co/400x400/0E7490/FFFFFF/png?text=Steel+Bottle'
where id = (
  select p.id
  from public.products as p
  join public.category as c on c.id = p.category_id
  where p.name = 'Steel Water Bottle' and c.name = 'Bottles & Mugs'
)
returning id, name, image;

--   Step 3: verify — only this one product has the new image.
select id, name, image
from public.products
where image = 'https://placehold.co/400x400/0E7490/FFFFFF/png?text=Steel+Bottle';
