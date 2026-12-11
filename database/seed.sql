-- =====================================================================
-- CampusStore — Assignment 7: seed data
-- Run in Supabase → SQL Editor AFTER database/schema.sql.
-- Safe to re-run: duplicates are skipped (ON CONFLICT / WHERE NOT EXISTS).
--
-- Images: ALL image URLs below are TEMPORARY placeholder PNGs from placehold.co
-- (text-on-colour images, not real product photos). Replace them with real HTTPS
-- photo URLs later.
--
-- Manual + batch insertion (A7 requirement, student action):
--   Step 1. Run ONLY section 1 below (categories).
--   Step 2. In Table Editor → products → Insert row, add ONE product by hand:
--             name = Gel Pen Pack (Blue), category_id = the id of 'Stationery',
--             quantity = Pack of 5, price = 50,
--             image = https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Gel+Pens
--           (leave id, stock, is_available and created_at empty → defaults are used).
--   Step 3. Run this whole file. Section 1 skips existing categories and section 2
--           skips the hand-inserted product (WHERE NOT EXISTS), so nothing is duplicated.
-- =====================================================================

-- 1) Categories (6). 'Lab Safety Gear' intentionally has NO products (empty-state test).
--    The insert order matches the app's old local IDs 1–6 on a fresh project, but the
--    products below never assume IDs: they look categories up BY NAME.
insert into public.category (name, image)
values
  ('Stationery', 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Stationery'),
  ('Late-Night Snacks', 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Snacks'),
  ('Study Gear', 'https://placehold.co/300x300/047857/FFFFFF/png?text=Study+Gear'),
  ('Bottles & Mugs', 'https://placehold.co/300x300/0E7490/FFFFFF/png?text=Bottles'),
  ('Hostel Room Essentials', 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Room'),
  ('Lab Safety Gear', 'https://placehold.co/300x300/B91C1C/FFFFFF/png?text=Lab+Safety')
on conflict (name) do nothing;

-- 2) Products (17). Counts: Stationery 5 (odd), Late-Night Snacks 4, Study Gear 3 (odd),
--    Bottles & Mugs 2, Hostel Room Essentials 3 (odd), Lab Safety Gear 0.
--    category_id is resolved with a JOIN on category.name (no hard-coded IDs).
--    NOT EXISTS skips a product that is already present in the same category.
insert into public.products (name, category_id, quantity, price, stock, image)
select v.name, c.id, v.quantity, v.price, v.stock, v.image
from (
  values
  ('Stationery',              'A5 Spiral Notebook',             '200 pages, ruled',       60, 40, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Notebook'),
  ('Stationery',              'Gel Pen Pack (Blue)',            'Pack of 5',              50, 60, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Gel+Pens'),
  ('Stationery',              'Highlighter Set',                '4 colours',              90, 25, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Highlighters'),
  ('Stationery',              'Sticky Notes Pad',               '100 sheets',             45, 50, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Sticky+Notes'),
  ('Stationery',              'Geometry Box',                   '1 set',                 150, 15, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Geometry+Box'),
  ('Late-Night Snacks',       'Roasted Masala Peanuts',         '150 g pouch',            30, 80, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Peanuts'),
  ('Late-Night Snacks',       'Instant Noodle Cup',             '70 g cup',               45, 70, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Noodles'),
  ('Late-Night Snacks',       'Oat Granola Bar',                'Pack of 2',              40, 45, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Granola+Bar'),
  ('Late-Night Snacks',       'Baked Makhana',                  '80 g pack',              99, 30, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Makhana'),
  ('Study Gear',              'Scientific Calculator',          '1 unit',                650, 10, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Calculator'),
  ('Study Gear',              'USB Pen Drive 64 GB',            '1 unit',                450, 20, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Pen+Drive'),
  ('Study Gear',              'LED Desk Lamp',                  '1 unit, USB powered',   799,  8, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Desk+Lamp'),
  ('Bottles & Mugs',          'Steel Water Bottle',             '1 litre',               349, 25, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Bottle'),
  ('Bottles & Mugs',          'Insulated Coffee Mug',           '350 ml',                299, 18, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Mug'),
  ('Hostel Room Essentials',  'Extension Board with 4 Sockets', '2 m cable',             399, 12, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Extension'),
  ('Hostel Room Essentials',  'Mesh Laundry Bag',               '1 bag',                 149, 30, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Laundry+Bag'),
  ('Hostel Room Essentials',  'Bedside Caddy Organizer',        '1 piece',               249, 14, 'https://placehold.co/400x400/EFF6FF/1E3A8A/png?text=Bedside+Caddy')
) as v (category_name, name, quantity, price, stock, image)
join public.category as c on c.name = v.category_name
where not exists (
  select 1 from public.products as p
  where p.name = v.name and p.category_id = c.id
);

-- 3) Verify (expected on a fresh project: 6 categories, 17 products)
select count(*) as category_count from public.category;
select count(*) as product_count  from public.products;
select id, name from public.category order by id;
