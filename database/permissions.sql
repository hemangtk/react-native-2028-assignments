-- =====================================================================
-- CampusStore — Assignment 8: read-only Data API permissions
-- Run in Supabase → SQL Editor AFTER schema.sql and seed.sql.
-- Safe to re-run (policies are dropped first, then created once).
--
-- Three separate layers:
--   1. Exposure  – Data API settings decide WHICH tables the REST API can see (dashboard).
--   2. Grants    – decide WHICH OPERATIONS a role may run (SELECT / INSERT / UPDATE / DELETE).
--   3. RLS       – policies decide WHICH ROWS a permitted operation can see.
-- =====================================================================

-- 2) GRANTS: start from nothing, then allow read-only access for the client roles.
--    anon          = requests with only the publishable key (no logged-in user)
--    authenticated = requests from a logged-in user (not used yet, but kept read-only too)
revoke all privileges on table public.category, public.products
  from public, anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on table public.category, public.products to anon, authenticated;
-- No INSERT / UPDATE / DELETE grants are given to anon or authenticated.

-- 3) RLS: keep it ON and add SELECT-only policies.
alter table public.category enable row level security;
alter table public.products enable row level security;

-- Drop first so re-running never creates duplicate policies.
drop policy if exists "Public can read categories" on public.category;
create policy "Public can read categories"
  on public.category
  for select
  to anon, authenticated
  using (true);                      -- every category row is intentionally public

drop policy if exists "Public can read available products" on public.products;
create policy "Public can read available products"
  on public.products
  for select
  to anon, authenticated
  using (is_available = true);       -- hidden products (is_available = false) are not returned

-- No insert / update / delete policies on purpose → clients cannot write.

-- =====================================================================
-- VERIFY (paste the outputs into docs/evidence/A8.md)
-- =====================================================================

-- V1. RLS is enabled on both tables (expected: true, true)
select tablename, rowsecurity
from pg_tables
where schemaname = 'public' and tablename in ('category', 'products');

-- V2. Actual table grants for the client roles (expected: only SELECT rows)
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
order by grantee, table_name, privilege_type;

-- V3. Effective privileges (expected: can_read true, all others false)
select r.role_name, t.table_name,
  has_table_privilege(r.role_name, t.table_name, 'SELECT') as can_read,
  has_table_privilege(r.role_name, t.table_name, 'INSERT') as can_insert,
  has_table_privilege(r.role_name, t.table_name, 'UPDATE') as can_update,
  has_table_privilege(r.role_name, t.table_name, 'DELETE') as can_delete
from (values ('anon'), ('authenticated')) as r (role_name)
cross join (values ('public.category'), ('public.products')) as t (table_name)
order by r.role_name, t.table_name;

-- V4. Policies (expected: exactly 2 SELECT policies, no duplicates)
select tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('category', 'products')
order by tablename, policyname;

-- =====================================================================
-- OPTIONAL is_available demo (run step A, test GET in Postman, then step B)
-- =====================================================================
-- A) hide one product temporarily
update public.products set is_available = false
where id = (select id from public.products where name = 'Geometry Box')
returning id, name, is_available;

-- (Postman: GET products → 'Geometry Box' is no longer in the response)

-- B) restore it
update public.products set is_available = true
where id = (select id from public.products where name = 'Geometry Box')
returning id, name, is_available;
