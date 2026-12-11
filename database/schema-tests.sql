-- =====================================================================
-- CampusStore — Assignment 6: controlled constraint tests
-- Run each block SEPARATELY in the SQL Editor AFTER schema.sql.
-- Blocks 1–4 are EXPECTED TO FAIL — the error message is the evidence.
-- =====================================================================

-- 1) Negative price → expected: violates check constraint "products_price_check"
insert into public.products (name, category_id, quantity, price, image)
values ('Bad price test', (select id from public.category order by id limit 1), '1 pc', -5,
        'https://placehold.co/400x400/png?text=Test');

-- 2) Category that does not exist → expected: violates foreign key constraint "products_category_id_fkey"
insert into public.products (name, category_id, quantity, price, image)
values ('Bad category test', 999999, '1 pc', 10, 'https://placehold.co/400x400/png?text=Test');

-- 3) Missing required field (name is NULL) → expected: null value in column "name" violates not-null constraint
insert into public.category (name, image) values (null, 'https://placehold.co/300x300/png?text=Test');

-- 4) Deleting a category that has products (run after seed.sql) → expected: foreign key violation (ON DELETE RESTRICT)
delete from public.category where name = 'Stationery';

-- 5) Generated ID works (EXPECTED TO SUCCEED) — inserts then removes a temporary row
insert into public.category (name, image)
values ('Temporary ID Test', 'https://placehold.co/300x300/png?text=Temp')
returning id, name, created_at;

delete from public.category where name = 'Temporary ID Test';
