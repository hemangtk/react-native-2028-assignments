# CampusStore

CampusStore is a mobile campus-essentials **browsing** app built with Expo, React Native,
TypeScript and Expo Router. Students can explore stationery, snacks, study gear, bottles and
hostel room essentials. It is a browsing interface only — there is no checkout or payment.

## Run the app

```bash
npm install
cp .env.example .env  # then paste your Supabase URL + publishable key (see "Supabase setup")
npx expo start -c     # press a (Android), i (iOS) or scan the QR code with Expo Go
npx tsc --noEmit      # TypeScript check
```

Without a `.env` the app still opens and shows a readable "Supabase is not configured" message.

## Milestones

### Assignment 1 — Static Home shell
- Header with app name, tagline ("Ready for your next class") and campus pickup location,
  laid out with `flexDirection: 'row'`.
- Search `TextInput` with a helpful placeholder.
- `ScrollView` with the "Shop by Category" title and short introduction.
- All styles in `StyleSheet.create`; `SafeAreaView` keeps content clear of the notch;
  all text is inside `<Text>`.

### Assignment 2 — Interactive Home + data-driven categories
- Search is a **controlled** input: `searchQuery` state + `value` / `onChangeText`.
- ✕ clear button only renders when the input is non-empty.
- "Searching for: …" preview only renders when `searchQuery.trim()` is non-empty (no filtering yet).
- `src/data/categories.ts` exports the `Category` type and 5 campus categories.
- `CategoryCard` receives `category: Category` and `onPress: (category: Category) => void`.
- Home renders `categories.map(...)` with `key={category.id}` into a 3-column `flexWrap` grid.
- Tapping a card shows an `Alert` with that category's name.
- Polish: if a category image fails to load, the card shows the first letter instead.

### Assignment 3 — Category navigation
- Root `src/app/_layout.tsx` is now a **Stack**; Home and Explore moved into the `(tabs)` route group,
  whose `_layout.tsx` renders the native tabs.
- One dynamic route `src/app/category/[id].tsx` handles every category.
- Tapping a category card calls `router.push({ pathname: '/category/[id]', params: { id } })`
  (this replaces A2's alert).
- The category screen reads `id` with `useLocalSearchParams`, finds the category with
  `categories.find`, sets the header title with `category?.name ?? 'Category'` and shows
  "Products coming next…". An unknown ID (e.g. `/category/999`) shows **Category not found**.

### Assignment 4 — Product data and reusable cards
- `src/data/products.ts` exports the `Product` type and 10 campus products (2 per category).
  `product.categoryId` refers to `category.id` (one category → many products).
- Reusable `ProductCard` with a typed `onAdd: (product: Product) => void` callback; shows image,
  name (max 2 lines), pack size, `₹` price and an ADD button.
- The category screen uses `products.filter(p => p.categoryId === id)` and renders the cards with
  `ScrollView` + `map` (2 per row).
- ADD shows a product-specific "cart coming soon" alert. There is **no cart state**.

### Assignment 5 — Complete browsing experience
- Products now render in a **FlatList** (`numColumns={2}`, `columnWrapperStyle`,
  `keyExtractor`, `ListHeaderComponent` with title + count, `ListEmptyComponent`).
- New test category **Lab Safety Gear** (id `6`) has zero products → shows the empty state.
- An unknown ID shows a separate, red "Category not found" view (not the FlatList).

### Assignment 6 — Supabase database schema
- `database/schema.sql` creates `public.category` and `public.products` (identity primary keys,
  unique non-null category name, numeric `price` with `CHECK (price >= 0)`, `category_id` foreign key
  with `ON DELETE RESTRICT`, `created_at` defaults, optional `stock` / `is_available`) and
  enables RLS on both. No write policies are created.
- `database/schema-tests.sql` contains controlled tests (negative price, bad category, NULL name).
- The app is unchanged and still uses the local arrays.

### Assignment 7 — Seed and query the campus catalogue
- `database/seed.sql`: 6 categories and 17 products. Product → category links are resolved **by
  category name** with a JOIN (no assumed IDs). Re-running is safe (`ON CONFLICT (name) DO NOTHING`
  for categories, `WHERE NOT EXISTS` for products). Counts: Stationery 5 (odd), Late-Night Snacks 4,
  Study Gear 3 (odd), Bottles & Mugs 2, Hostel Room Essentials 3 (odd), Lab Safety Gear 0.
- One product is inserted by hand in Table Editor (steps at the top of `seed.sql`).
- `database/queries.sql`: all-rows, one-category, `ILIKE` search, `< 100` + price sort, JOIN,
  `LEFT JOIN` count per category (shows Lab Safety Gear = 0) and a targeted image `UPDATE` by ID
  with a verify `SELECT`.
- All SQL was dry-run against a local PostgreSQL (PGlite) during development, then run on the real
  Supabase project (2026-12-12); real outputs are in `docs/evidence/A7.md`. On the real project the
  "by hand" product was added with an equivalent single-row SQL insert, not through the Table Editor UI.

### Assignment 8 — Secure and test the Data API
- `database/permissions.sql`: revokes everything from `anon` / `authenticated`, grants **SELECT
  only**, keeps RLS on, and creates two SELECT policies (all categories; only products with
  `is_available = true`). Policies are dropped-if-exists first, so re-running never duplicates them.
  Ends with verification queries (`pg_tables`, `information_schema.role_table_grants`,
  `has_table_privilege`, `pg_policies`) and an optional hide/restore `is_available` demo.
- `postman/`: collection + environment with **empty** `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY`
  variables: GET categories, GET products, GET by `category_id=eq.X`, GET `price=lt.100&order=price.asc`,
  a no-op PATCH that must be denied, and a re-check GET.
- Dry run on local PostgreSQL: as `anon`, SELECT works and UPDATE / INSERT / DELETE fail with
  "permission denied"; hiding one product reduces visible products from 17 to 16.
- Real project (2026-12-12, `docs/evidence/A8.md`): 4 guest GETs return 200; guest PATCH and INSERT return
  401 `42501` "permission denied for table products"; hiding one product changes the public count 17 → 16 → 17.

### Assignment 9 — Expo + Supabase: live Home categories
- Installed `@supabase/supabase-js`. `utils/supabase.ts` creates the client from
  `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY` (publishable key only). If either is
  missing it exports `supabase = null` and a readable `supabaseConfigError` message — no crash.
- `.env.example` has blank values; `.env*` is git-ignored.
- `Category` type moved to `src/types/category.ts`.
- Home uses `useState` + `useEffect` (empty dependency array → once per mount) to run
  `supabase.from('category').select('id, name, image')`, normalises `id` to a string, and ignores
  late results after unmount (`cancelled` flag). It shows **loading**, **error** and **empty**
  states; otherwise the same `CategoryCard` grid. There is no silent fallback to local data.
- **Temporary limitation (A9 checkpoint):** the Category screen still reads the local
  `src/data/categories.ts` / `products.ts`. Their IDs (1–6) match what `database/seed.sql` produces on a
  fresh project; if your IDs differ, edit the local IDs to match. A10 removes the local data.

### Assignment 10 — Live product catalogue
- `Product` moved to `src/types/product.ts` with `category_id` (replaces `categoryId`).
- `src/app/category/[id].tsx` now loads everything from Supabase with `Promise.all`:
  category details via `.eq('id', id).maybeSingle()` and products via `.eq('category_id', id)`.
  The effect depends on `[id]`, so it refetches when the route changes; it resets old
  category/products first and ignores stale responses (`cancelled` flag).
- Four distinct states: **loading**, **request error**, **category not found** and a valid
  **empty** category (`ListEmptyComponent`). A non-numeric id like `/category/abc` is "not found"
  immediately, without a query.
- IDs are normalised to strings, `price` to a number (`numeric` can arrive as `"60.00"`).
- Odd product counts: one invisible **layout-only spacer cell** keeps the last card half-width.
  The header count uses the real products array, never the spacer.
- `src/data/` deleted — all categories and products now come from Supabase. ADD is still only an alert.

## Database schema (Supabase / PostgreSQL)

```text
public.category                         public.products
┌─────────────────────────────┐         ┌──────────────────────────────────────────┐
│ id          bigint  PK (id) │◄───┐    │ id           bigint        PK (identity) │
│ name        text  NOT NULL  │    └────│ category_id  bigint        FK NOT NULL   │
│             UNIQUE          │         │ name         text          NOT NULL      │
│ image       text  NOT NULL  │         │ quantity     text          NOT NULL      │
│ created_at  timestamptz     │         │ price        numeric(10,2) CHECK >= 0    │
└─────────────────────────────┘         │ image        text          NOT NULL      │
                                        │ stock        integer       default 0, >=0│
                                        │ is_available boolean       default true  │
                                        │ created_at   timestamptz   default now() │
                                        └──────────────────────────────────────────┘
```

**One-to-many relationship:** one category has many products; each product has exactly one
`category_id`, which must match an existing `category.id` (foreign key). `ON DELETE RESTRICT`
stops anyone deleting a category that still has products, so no product is ever orphaned.
`price` is numeric (so we can sort/compare and never store "₹"), `quantity` is text because it is a
pack-size label like "150 g". `stock` (units in the store) is different from `quantity`.

## Supabase setup (student action)

1. Create your **own** Supabase project at <https://supabase.com/dashboard> (e.g. `campusstore-yourname`).
   Store the database password privately — it never goes in this repo.
2. In project settings: enable the **Data API**, turn **off** automatic exposure of new tables and
   turn **on** automatic RLS where these options are offered (or run `database/project-settings.sql`, which does both in SQL).
3. SQL Editor → run `database/schema.sql` once.
4. Optional: run the blocks in `database/schema-tests.sql` one by one and copy the error messages
   into `docs/evidence/A6.md`.
5. Seed: follow the 3 steps at the top of `database/seed.sql` (categories → one manual Table Editor
   product insert → whole file). Then run `database/queries.sql` and record results in
   `docs/evidence/A7.md`.
6. Permissions: Data API settings → expose the `public` schema and only `category` + `products`;
   then run `database/permissions.sql` and paste the V1–V4 outputs into `docs/evidence/A8.md`.
7. Postman: import `postman/CampusStore.postman_collection.json` (and the environment file), fill in
   your URL + **publishable** key locally, set `CATEGORY_ID`, `PRODUCT_ID`, `PRODUCT_PRICE`, run all
   requests and record results in `docs/evidence/A8.md`. Do not export/commit the filled-in values.
8. App: `cp .env.example .env`, paste your project URL and **publishable** key, then
   `npx expo start -c` (restart is needed after changing `.env`).

```env
EXPO_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=<your-publishable-key>
```

## Security model

| Thing | Where it lives | Why |
|---|---|---|
| Project URL | `.env` → `EXPO_PUBLIC_SUPABASE_URL`, Postman variable | Public address of the API |
| Publishable key (`sb_publishable_...`, or legacy `anon`) | `.env` → `EXPO_PUBLIC_SUPABASE_KEY`, Postman `apikey` header | Safe to ship in the app: it only identifies the project. Requests run as the `anon` role, limited by grants + RLS |
| Secret / service-role key | **Never in this repo or app** | Bypasses RLS — anyone who unpacks the app bundle could change prices |
| Database password | **Never in this repo or app** | Full database access; only for trusted servers / the dashboard |

Three separate layers protect the catalogue:
1. **Exposure** — Data API settings decide which tables the REST API can reach (`category`, `products`).
2. **Grants** — which *operations* a role may run. `anon`/`authenticated` have `SELECT` only.
3. **RLS policies** — which *rows* a permitted query returns. Categories: all; products: `is_available = true`.

A query in the SQL Editor runs as a privileged role, so it does **not** prove what the public API
allows — that is why Postman tests use the publishable key.

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
 ├─ (tabs)  — native tabs, no Stack header
 │    ├─ Home     /          src/app/(tabs)/index.tsx
 │    └─ Explore  /explore   src/app/(tabs)/explore.tsx
 └─ category/[id]  /category/:id   src/app/category/[id].tsx  (pushed on top, has Back)

Home (useEffect → Supabase category rows → Category[] with string ids)
     → tap CategoryCard → onPress(category) → router.push('/category/[id]', { id })
     → CategoryScreen → useLocalSearchParams → id
          → Promise.all([ category .eq('id').maybeSingle(), products .eq('category_id') ])
          → loading | error | Category not found | FlatList (2 columns, ProductCard, empty state)
```

## Architecture

```text
React Native screens ──(supabase-js, publishable key)──► Supabase Data API (HTTPS, PostgREST)
                                                              │  grants + RLS checked here
                                                              ▼
                                                      PostgreSQL: category 1 ── * products
```

The app never connects to PostgreSQL directly and never holds a password or secret key.

## Test scenarios

| Scenario | How to test | Expected result |
|---|---|---|
| Controlled search | Type "pens" | ✕ button + "Searching for: pens" |
| Clear search | Press ✕ | Input empty, preview hidden |
| Live categories | Open app with `.env` set | Spinner, then 6 categories from Supabase |
| Missing config | Remove `.env`, restart `-c` | "Supabase is not configured…" message, no crash |
| Request error | Wrong project URL in `.env` | Error box with the request message |
| Category with odd count | Tap Stationery (5 products) | "5 products available"; last card stays half-width |
| Category with even count | Tap Late-Night Snacks (4) | 2 full rows |
| ADD placeholder | Press ADD on a product | Alert names that exact product; nothing written to the DB |
| Valid empty category | Tap Lab Safety Gear | "0 products available" + "No products here yet" |
| Invalid numeric id | Open `/category/999` | Separate "Category not found" view, no crash |
| Invalid non-numeric id | Open `/category/abc` | "Category not found" without any request |
| Switching categories | Back, then open another category | New title/products, no flash of the old list |
| Live update | Change a product price/name/image in Table Editor, reopen its category | New value shown, no source edit |
| New product | Insert a product in Table Editor, reopen its category | Product appears, count +1 |
| Back / tabs | Press Back, switch tabs | Returns to Home; tabs and search preview work |

Recorded results: [`docs/evidence/A5.md`](docs/evidence/A5.md) (local data),
[`docs/evidence/A9.md`](docs/evidence/A9.md), [`docs/evidence/A10.md`](docs/evidence/A10.md).

## Folder structure

```text
database/
  schema.sql           # A6: tables, constraints, RLS
  schema-tests.sql     # A6: controlled constraint tests
  seed.sql             # A7: 6 categories + 17 products (re-runnable)
  queries.sql          # A7: SQL query exercises
  permissions.sql      # A8: grants, RLS SELECT policies, verification
utils/
  supabase.ts          # A9: Supabase client (null + readable error if .env is missing)
postman/
  CampusStore.postman_collection.json   # A8: API tests (empty variables)
  CampusStore.postman_environment.json  # A8: empty environment template
docs/
  evidence/            # per-milestone test evidence (fill in, redacted)
  screenshots/         # student screenshots
src/
  app/
    _layout.tsx        # root Stack
    (tabs)/
      _layout.tsx      # tab layout (Home + Explore)
      index.tsx        # Home screen
      explore.tsx      # About CampusStore tab
    category/
      [id].tsx         # dynamic category screen
  components/
    app-tabs.tsx       # native tabs (iOS/Android)
    app-tabs.web.tsx   # simple tabs for the web
    CategoryCard.tsx   # reusable category card
    ProductCard.tsx    # reusable product card
  types/
    category.ts        # Category type
    product.ts         # Product type
.env.example           # blank Supabase variables (real .env is git-ignored)
```

## TypeScript models

```ts
// src/types/category.ts
type Category = { id: string; name: string; image: string };

// src/types/product.ts
type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // → Category.id  (was categoryId with local data, A4–A9)
  quantity: string;    // pack size, e.g. "150 g"
  price: number;       // rupees as a number; ₹ is added in the UI
};
```

Database ids are `bigint` numbers; the app converts them with `String(...)` because route params
are strings. `price` (`numeric`) is converted with `Number(...)`.

## Viva notes (A1–A5)

1. **Text vs raw text in View** — native views can't draw strings; only `<Text>` renders text, so raw text inside `<View>` crashes.
2. **Controlled TextInput** — its `value` comes from `searchQuery` state and every keystroke updates state via `onChangeText`, so React state is the single source of truth.
3. **`Category[]` / `Product[]`** — TypeScript checks every object has the right fields and types while coding (typos and missing fields are caught before running).
4. **`product.categoryId` → `category.id`** — it is the link (relationship) saying which category a product belongs to.
5. **Unknown category ID** — `find` returns `undefined`, so we render "Category not found" instead of crashing.
6. **`router.push` in a press callback** — navigation must happen when the user taps, not while rendering; `useRouter` itself is a hook so it is called at the top of the component.
7. **find vs filter** — one category per ID (`find` → one item or `undefined`); many products per category (`filter` → array, maybe empty).
8. **renderItem / keyExtractor** — `renderItem` receives `{ item, index, ... }` and we use `item`; `keyExtractor` returns a unique string key (`item.id`).
9. **FlatList vs ScrollView + map** — FlatList only renders what's near the screen (virtualised), better for long lists; it also gives grid/header/empty props.
10. **ADD is only an Alert** — cart state/storage weren't taught yet; the brief asks for a placeholder.

## Viva notes (A6–A10)

1. **Hosted DB vs bundled arrays** — the shop can change the catalogue in one place; every app sees it without a new release.
2. **Supabase vs PostgreSQL** — PostgreSQL is the database engine; Supabase is the platform around it (hosting, dashboard, auto-generated Data API, keys).
3. **Primary/foreign keys** — the PK uniquely identifies each row; the FK forces every `products.category_id` to match a real category, and `ON DELETE RESTRICT` stops orphaning products.
4. **Numeric price, text quantity** — price is used in maths/sorting/filters (`< 100`); quantity is just a label like "150 g".
5. **Grant vs RLS** — a grant says which *operations* a role may run on a table; an RLS policy says which *rows* it can see/affect.
6. **Publishable key in the bundle** — it only identifies the project; real protection comes from grants + RLS, so it is safe to be public.
7. **Test with the guest key** — the secret key bypasses RLS, so it would "prove" nothing about what real users can do.
8. **SQL Editor ≠ API proof** — the SQL Editor runs as a privileged role; only a request with the publishable key shows the public view.
9. **useEffect dependency array** — `[]` runs once per mount (Home); `[id]` re-runs whenever the route id changes (Category).
10. **eq / maybeSingle vs filter / find** — `eq` filters on the server so only matching rows travel; `maybeSingle` returns one object or `null` (like `find` returns one item or `undefined`).
11. **Normalising ids** — the DB returns numbers but route params are strings; converting keeps `===` comparisons, keys and `router.push` consistent.
12. **Promise.all** — the category and product queries are independent, so both run at once and we wait for both.
13. **Distinct states** — loading (wait), error (request failed — maybe retry), not found (bad id) and empty (real category, no products) need different messages.
14. **Spacer cell** — it only fixes the grid layout; it's never saved, never counted and never a product.
15. **Does ADD write to the DB?** — No. It only shows an alert; client roles don't even have INSERT/UPDATE grants.

## Known limitations
- All category/product images (`database/seed.sql`) are **temporary** placeholder PNGs
  from `placehold.co` (text on a coloured background, not real photos); they need internet. If one
  fails, the cards show a fallback instead of a blank box. Third-party image hosts can change or
  block requests; owned storage (Supabase Storage) is a later topic. Native `Image` cannot show SVG
  placeholders, so only `/png` URLs are used.
- Products with `is_available = false` are hidden by the RLS policy, so they do not appear or count.
- The search bar is a preview only (no product search), as the brief requires.
- No cart, login or offline cache (out of scope).

## Submission checklist

| Milestone | Repo + tag | README change summary | Test evidence | Screenshots | Demo video |
|---|---|---|---|---|---|
| A1 | [x] tag `assignment-1` | [x] Milestones → A1 | [x] tsc passes | [x] [`assignment-1/`](docs/screenshots/assignment-1/) | [x] [`assignment-1.webm`](docs/demo/assignment-1.webm) |
| A2 | [x] tag `assignment-2` | [x] Milestones → A2 | [x] tsc passes | [x] [`assignment-2/`](docs/screenshots/assignment-2/) | [x] [`assignment-2.webm`](docs/demo/assignment-2.webm) |
| A3 | [x] tag `assignment-3` | [x] Milestones → A3 | [x] tsc passes | [x] [`assignment-3/`](docs/screenshots/assignment-3/) | [x] [`assignment-3.webm`](docs/demo/assignment-3.webm) |
| A4 | [x] tag `assignment-4` | [x] Milestones → A4 | [x] tsc passes | [x] [`assignment-4/`](docs/screenshots/assignment-4/) | [x] [`assignment-4.webm`](docs/demo/assignment-4.webm) |
| A5 | [x] tag `assignment-5` | [x] Milestones → A5 | [x] [`docs/evidence/A5.md`](docs/evidence/A5.md) | [x] [`assignment-5/`](docs/screenshots/assignment-5/) | [x] [`assignment-5.webm`](docs/demo/assignment-5.webm) |
| A6 | [x] tag `assignment-6` | [x] Milestones → A6 | [x] [`docs/evidence/A6.md`](docs/evidence/A6.md) — real constraint-test errors + RLS check | [x] [`assignment-6/`](docs/screenshots/assignment-6/) | [x] [`assignment-6.webm`](docs/demo/assignment-6.webm) |
| A7 | [x] tag `assignment-7` | [x] Milestones → A7 | [x] [`docs/evidence/A7.md`](docs/evidence/A7.md) — real seed counts + query results | [x] [`assignment-7/`](docs/screenshots/assignment-7/) | [x] [`assignment-7.webm`](docs/demo/assignment-7.webm) |
| A8 | [x] tag `assignment-8` | [x] Milestones → A8 | [x] [`docs/evidence/A8.md`](docs/evidence/A8.md) — real V1–V4 + REST API results | [x] [`assignment-8/`](docs/screenshots/assignment-8/) | [x] [`assignment-8.webm`](docs/demo/assignment-8.webm) |
| A9 | [x] tag `assignment-9` | [x] Milestones → A9 | [x] [`docs/evidence/A9.md`](docs/evidence/A9.md) — live + error states (web build) | [x] [`assignment-9/`](docs/screenshots/assignment-9/) | [x] [`assignment-9.webm`](docs/demo/assignment-9.webm) |
| A10 | [x] tag `assignment-10` | [x] Milestones → A10 | [x] [`docs/evidence/A10.md`](docs/evidence/A10.md) — live catalogue tests (web build) | [x] [`assignment-10/`](docs/screenshots/assignment-10/) | [x] [`assignment-10.webm`](docs/demo/assignment-10.webm) |

Per the Week 3 brief, every A6–A10 submission needs: repository URL, milestone tag/commit link,
**two relevant screenshots**, a **30–60 second demo**, the README change summary (Milestones section)
and test evidence (`docs/evidence/`). SQL scripts live in `database/`. No `.env`, passwords or
secret keys are ever committed.

Screenshots and demos are from the Expo **web** build in mobile-sized headless Chrome, not a phone or emulator — see "Screenshots / demo".

## Requirements checklist

### A1 checklist — Static Home shell

Requirements
- [x] 1. Expo app opens and renders a CampusStore Home screen — `src/app/(tabs)/index.tsx`
- [x] 2. Header with app name, tagline ("Ready for your next class") and campus location; horizontal row via `flexDirection: 'row'` — `src/app/(tabs)/index.tsx` (`styles.topRow`, `styles.locationRow`)
- [x] 3. Search-area `TextInput` with informative placeholder — `src/app/(tabs)/index.tsx`
- [x] 4. `ScrollView` with "Shop by Category" title and short intro text — `src/app/(tabs)/index.tsx`
- [x] 5. `StyleSheet.create` for padding, alignment, contrast, background, font sizes — `src/app/(tabs)/index.tsx` (`styles`)
- [x] 6. Proper safe area (`SafeAreaView` from `react-native-safe-area-context`); no raw text inside `View` — `src/app/(tabs)/index.tsx`

Acceptance cases
- [x] Home opens without crash; header, search and category section visible (verified by `npx tsc --noEmit` + web build screenshots)
- [x] Content stays readable on a small phone; `ScrollView` scrolls — `src/app/(tabs)/index.tsx`
- [x] All text uses `Text`; styles organised in one `StyleSheet` — `src/app/(tabs)/index.tsx`
- [x] Demo + screenshots of Home — `docs/demo/assignment-1.webm`, `docs/screenshots/assignment-1/` (verified on the mobile-viewport web build, 390×844; not on a physical phone/emulator)

### A2 checklist — Interactive Home + data-driven categories

Requirements
- [x] 1. `searchQuery` with `useState`; `value` / `onChangeText`; clear button only for non-empty input — `src/app/(tabs)/index.tsx`
- [x] 2. "Searching for: ..." preview when `trim()` is non-empty; no filtering — `src/app/(tabs)/index.tsx`
- [x] 3. `src/data/categories.ts` exported `Category {id, name, image}` + ≥4 original campus categories (see tag `assignment-2`; the file is removed in A10 as the brief requires — type now in `src/types/category.ts`, data in `database/seed.sql`)
- [x] 4. `src/components/CategoryCard.tsx` receives `category: Category` + `onPress` callback; image, name, accessible `Pressable` (`accessibilityRole`, `accessibilityLabel`)
- [x] 5. Home uses `categories.map` with `key={category.id}` into a 3-column `flexWrap` grid — Home `styles.categoryGrid` / `styles.categoryCell`
- [x] 6. Category tap showed an `Alert` with the category name (A2 commit); replaced by navigation in A3 as the brief requires — `handleCategoryPress` in `src/app/(tabs)/index.tsx`

Acceptance cases
- [x] Input, clear button and conditional preview behave correctly — `src/app/(tabs)/index.tsx`
- [x] All cards come from the array; image + name displayed — `CategoryCard.tsx`
- [x] Each alert matched the tapped card; one typed callback reused for all cards — `src/app/(tabs)/index.tsx`
- [x] A1 layout remains intact
- [x] Demo + screenshots — `docs/demo/assignment-2.webm`, `docs/screenshots/assignment-2/`

### A3 checklist — Category navigation

Requirements
- [x] 1. Root `src/app/_layout.tsx` uses `Stack`; `src/app/(tabs)/_layout.tsx` uses the existing native tab navigator (`src/components/app-tabs.tsx`); Home and Explore preserved
- [x] 2. Single dynamic screen `src/app/category/[id].tsx` (no per-category files)
- [x] 3. Home uses `useRouter()` and pushes `{ pathname: '/category/[id]', params: { id: category.id } }` — `handleCategoryPress` in `src/app/(tabs)/index.tsx`
- [x] 4. Category screen reads `id` with typed `useLocalSearchParams<{ id: string }>()` and uses `categories.find(item => item.id === id)` — `src/app/category/[id].tsx`
- [x] 5. Shows category name + "Products coming next" placeholder; `Stack.Screen` title is `category?.name ?? 'Category'` — `src/app/category/[id].tsx`
- [x] 6. `/category/999` shows "Category not found" without crashing; Back returns to Home (Stack header back button)

Acceptance cases
- [x] Every category opens with the correct title and ID-driven content
- [x] Tabs remain on tab screens; category detail opens in the root Stack (above the tabs)
- [x] Invalid category and Back navigation work
- [x] A1 and A2 features remain (header, controlled search, clear button, preview, category grid)
- [x] Demo: open categories, `/category/999`, Back — `docs/demo/assignment-3.webm`

### A4 checklist — Product data and reusable cards

Requirements
- [x] 1. `src/data/products.ts` exports `Product {id, categoryId, name, price, quantity, image}` (see tag `assignment-4`; replaced by `src/types/product.ts` + Supabase in A10)
- [x] 2. 10 distinct campus products, exactly 2 in each of the 5 categories; every `categoryId` matches a real `Category.id` — `src/data/products.ts` at tag `assignment-4`
- [x] 3. `src/components/ProductCard.tsx` accepts `product: Product` and `onAdd: (product: Product) => void`
- [x] 4. Shows name (`numberOfLines={2}`), image, pack size, `₹` price and an ADD `Pressable` — `ProductCard.tsx`
- [x] 5. Category screen uses `products.filter(product => product.categoryId === id)` and renders ProductCards with `ScrollView` + `map`, `key={product.id}` — `src/app/category/[id].tsx`
- [x] 6. ADD shows a product-specific `Alert` ("cart coming soon"); no cart state, counters or storage — `handleAdd` in `src/app/category/[id].tsx`
- [x] 7. Unknown category still shows "Category not found" — `src/app/category/[id].tsx`

Acceptance cases
- [x] Selecting a category shows only its products (`filter` on `categoryId`)
- [x] A product never appears in the wrong category (each product has exactly one `categoryId`)
- [x] ADD alert names the correct product; one reusable `ProductCard` instead of hand-written JSX per product
- [x] Price is a number in data; `₹` is added in the UI
- [x] Demo: open categories and press ADD — `docs/demo/assignment-4.webm`

### A5 checklist — Complete browsing experience

Requirements
- [x] 1. `FlatList` with `data`, `renderItem={({ item }) => ...}`, `keyExtractor={item => item.id}`, `numColumns={2}` — `src/app/category/[id].tsx`
- [x] 2. Consistent 2-column cards via `columnWrapperStyle`; title + count in `ListHeaderComponent`
- [x] 3. `ListEmptyComponent` explains a valid category with zero products; test category **Lab Safety Gear** (id `6`) has no products — `src/data/categories.ts` at tag `assignment-5` (now seeded in `database/seed.sql`)
- [x] 4. Unknown ID shows a *different* "Category not found" view (separate early return)
- [x] 5. ADD still only shows the product-specific alert; no cart
- [x] 6. Back, Tabs, Home search preview and categories still work
- [x] 7. README has navigation flow, folder tree, TS models, test scenarios, screenshot section; commit + tag `assignment-5`

Acceptance cases
- [x] ≥4 categories route correctly (6); ≥8 products (10)
- [x] Two cards per row, readable on a phone (`productWrapper: { flex: 1 }`)
- [x] Valid empty category and invalid ID have distinct UI
- [x] A1–A4 functionality still works after the refactor
- [x] Source stays within Class 1/2 concepts (no Context/Redux/cart/storage/UI libraries)
- [x] Screenshots + demo — `docs/screenshots/assignment-5/`, `docs/demo/assignment-5.webm`

### A6 checklist — Supabase relational schema

Requirements
- [x] 1. Supabase project created (ap-south-1) and `database/schema.sql` run — see `docs/evidence/A6.md`
- [x] 2. Data API reachable for `category` / `products`; RLS enabled (verified: `rowsecurity = true`). Auto-exposure **off** and auto-RLS **on** applied via `database/project-settings.sql` and verified with a probe table — see `docs/evidence/A6.md`
- [x] 3. `public.category`: identity `id` PK, unique non-null `name`, non-null `image`, `created_at` default — `database/schema.sql`
- [x] 4. `public.products`: identity `id`, `name`, `image`, `quantity`, `price`, required `category_id` → `category.id` — `database/schema.sql`
- [x] 5. `numeric(10,2)` price with `CHECK (price >= 0)`; FK `ON DELETE RESTRICT`; optional `stock` (default 0, `>= 0`) and `is_available` (default true) — `database/schema.sql`
- [x] 6. RLS enabled on both tables; no write policies — `database/schema.sql`
- [x] 7. Reproducible SQL in `database/`; one-to-many relationship documented ("Database schema"); `create table if not exists` avoids duplicate creation

Acceptance cases
- [x] Tables named exactly `category` and `products`
- [x] Unique primary keys; generated IDs (test 5 in `database/schema-tests.sql`)
- [x] NOT NULL, negative price and invalid category are rejected — tests 1–3 in `database/schema-tests.sql` — real errors recorded in `docs/evidence/A6.md`
- [x] RLS enabled; no private credentials in any file
- [x] A5 app unchanged, still on local arrays
### A7 checklist — Seed and query

Requirements
- [x] 1. ≥5 original campus categories (6) — `database/seed.sql`
- [x] 2. ≥15 distinct products (17), ≥2 per populated category, odd counts (5 and 3) — `database/seed.sql`
- [x] 3. Category IDs resolved from names via JOIN; no sequential-ID assumptions — `database/seed.sql`
- [x] 4. Numeric prices, meaningful pack sizes, HTTPS image URLs; placeholders labelled TEMPORARY — `database/seed.sql`
- [x] 5. Seed SQL saved (`database/seed.sql`); one single-row insert (`Gel Pen Pack (Blue)`, done as an equivalent SQL insert rather than in the Table Editor UI) + batch insert; running `seed.sql` twice left 6 / 17 rows (no duplicates)
- [x] 6. Separate query file answering every listed question (Q1–Q7) — `database/queries.sql`
- [x] 7. Query results documented in `docs/evidence/A7.md` (real project); no destructive bulk updates (only the single-row `UPDATE ... WHERE id = (...)`, 1 row returned)

Acceptance cases
- [x] Category/product counts met; every product references a valid category (FK + JOIN on name)
- [x] Odd-count categories exist (Stationery 5, Study Gear 3, Hostel Room Essentials 3)
- [x] Filter, search, sort, JOIN and aggregate queries verified on the live Supabase project (`docs/evidence/A7.md`)
- [x] Targeted update changes only one record (subquery must return one id)
- [x] No credentials in SQL; app unchanged
### A8 checklist — Secure and test the Data API

Requirements
- [x] 1. Project URL + publishable key located (kept in the git-ignored `.env` only); why the DB password / secret key never go in the client is explained in "Security model" ✔
- [x] 2. Data API serves `category` and `products` from `public` (REST GETs return 200)
- [x] 3. `anon` + `authenticated`: SELECT only; no INSERT/UPDATE/DELETE — `database/permissions.sql`
- [x] 4. RLS kept on; SELECT policies (products limited to `is_available = true`) — `database/permissions.sql`
- [x] 5. Permission/policy SQL saved; verification queries V1–V4; `drop policy if exists` avoids duplicates — `database/permissions.sql`
- [x] 6. Publishable key in `apikey` header: GET categories / products / by category / price filter+sort all 200 — run with curl using the `postman/` collection's requests (not the Postman app)
- [x] 7. Guest PATCH and INSERT denied (401, `42501` permission denied), product unchanged; is_available hide/restore 17 → 16 → 17
- [x] 8. Redacted request/response evidence + exposure vs grants vs RLS explanation — `docs/evidence/A8.md`

Acceptance cases
- [x] Public GETs return expected JSON; category filter works (`docs/evidence/A8.md`)
- [x] Both client roles read-only; RLS on (V1–V4 verified on the live project)
- [x] Guest write denied, values unchanged (requests 5, 5b and 6 in `docs/evidence/A8.md`)
- [x] No private keys/tokens in code, Postman files (variables are empty) or docs
- [x] No mobile SDK integration yet
### A9 checklist — Expo + live Home categories

Requirements
- [x] 1. `@supabase/supabase-js` installed; root `utils/supabase.ts` uses `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY`; publishable key only
- [x] 2. `.env.example` with blank values; `.env*` ignored; missing config → readable error (`supabaseConfigError`), not a crash
- [x] 3. `Category` moved to `src/types/category.ts` (id, name, image); ids normalised with `String(row.id)` — `src/app/(tabs)/index.tsx`
- [x] 4. `useState` + `useEffect([])` fetch once per mount with explicit `select('id, name, image')`; handles data + error; `cancelled` flag guards stale updates
- [x] 5. Loading / error / empty states; `CategoryCard` grid rendered from fetched state; no hard-coded cards or silent local fallback
- [x] 6. Search preview, clear button, tabs and `router.push` navigation preserved
- [x] 7. Category screen temporarily on local data — documented above ("Temporary limitation"); local IDs aligned with seed IDs (`src/data/categories.ts` at tag `assignment-9`)

Acceptance cases
- [x] Home loads categories from the live Supabase project (`docs/screenshots/assignment-9/01-live-categories.png`)
- [x] Editing a category in the DB shows up after remount without a source edit — `Study Gear` → `Study Gear & Tech` (name + image) via SQL, Home reloaded on the `assignment-9` build; reverted and verified (`docs/screenshots/assignment-9/04-before-category-edit.png`, `05-category-edit-after-reload.png`, `docs/evidence/A9.md` test 3)
- [x] Missing config and failed reads show meaningful errors (SDK error path checked in Node; see `docs/evidence/A9.md`)
- [x] Empty catalogue path handled ("No categories in the catalogue yet.") — run as a **controlled empty response** on the live project: public read policy briefly `using (false)` (no data deleted), screenshot taken, policy restored to `using (true)` and 6 / 17 rows verified via SQL + REST (`docs/screenshots/assignment-9/06-empty-catalogue-controlled.png`, `docs/evidence/A9.md` test 5)
- [x] Home interactions and navigation still work for seeded categories
- [x] No secret key or `.env` committed
### A10 checklist — Live product catalogue

Requirements
- [x] 1. `src/types/product.ts`: id, name, image, `category_id`, quantity, numeric price; `categoryId` replaced everywhere
- [x] 2. `src/app/category/[id].tsx` reads the route id and queries Supabase: `maybeSingle()` for the category, `.eq('category_id', id)` for products, combined with `Promise.all`
- [x] 3. Refetch on id change (`[id]` dependency); stale state reset; stale-response guard (`cancelled`); separate loading / error / not-found / empty states
- [x] 4. ids → `String(...)`, price → `Number(...)`; real DB image URLs; same reusable `ProductCard`
- [x] 5. Two-column `FlatList` with stable keys, title, real count, empty component; odd counts fixed with a layout-only spacer cell (never a DB product; excluded from the count)
- [x] 6. `src/data/` removed; no runtime imports/fallbacks to local data
- [x] 7. ADD is still a product-specific placeholder alert; no cart, counters, auth or persistence
- [x] 8. Category switching / Back and a live DB edit tested (`docs/evidence/A10.md`, `docs/demo/assignment-10.webm`); image/network limitations documented in "Known limitations" ✔
- [x] 9. README: architecture, schema relationship, setup, env placeholders, security model, test scenarios, screenshot section

Acceptance cases
- [x] Each populated category shows only its products (server-side `eq` filter; verified against a mock API)
- [x] Newly inserted product visible after reopening — "Insulated Steel Tumbler" inserted into Bottles & Mugs via SQL; reopening showed "3 products available" with the spacer; product deleted afterwards and counts verified back to 5/4/3/2/3/0, 17 total (`docs/screenshots/assignment-10/08-bottles-before-insert.png`, `09-new-product-after-reopen.png`, `docs/evidence/A10.md` test 6)
- [x] Loading and request errors are distinct from empty category and invalid id (verified in headless Chrome)
- [x] Valid empty category (Lab Safety Gear) shows a clear empty message
- [x] Unknown numeric id shows "Category not found" without a crash
- [x] Odd-count grid keeps equal-width cards; header count excludes the spacer
- [x] ADD placeholder, Back, tabs and Home search preview work
- [x] TypeScript check passes; demo recorded (`docs/demo/assignment-10.webm`) — verified on the mobile-viewport web build (390×844), not on a physical phone/emulator
## Screenshots / demo

All screenshots and demo videos below were captured on 2026-12-12 from the **Expo web build**
(`npx expo export --platform web` of each `assignment-N` tag) running in **headless Google Chrome with a
mobile-sized viewport** (390×844, device scale 2, touch enabled), driven by a Playwright script.
They are **not** from a physical phone, Expo Go or an emulator.

Notes on the captures:
- react-native-web's `Alert.alert` does nothing in a browser, so for the capture builds only, a tiny
  web shim drew the same title/message as a modal. The app code is unchanged; on a phone the native
  Alert is shown.
- A6–A8 do not change the app. Their screenshots show the **real** SQL / REST outputs from the live Supabase
  project rendered as simple pages — labelled "Supabase SQL Editor results (via CLI)" (the SQL was run with
  `supabase db query`, which runs the same SQL as the SQL Editor) and "REST API test with publishable key"
  (curl with the Postman collection's URLs; key shown as `sb_publishable_…`). They are not screenshots of the
  Supabase dashboard or Postman.
- The A7 "manual Table Editor insert" of `Gel Pen Pack (Blue)` was done as an **equivalent single-row SQL
  insert**, because the dashboard UI could not be driven from the tooling used.
- A9 error states come from two extra web builds: one with a wrong project URL, one with empty `.env` values.
- A10's "live edit" renamed `Oat Granola Bar` → `Oat Granola Bar (Honey)` in the database while the app was
  open, reopened the category, then renamed it back.
- A9 live checks (fresh web build of tag `assignment-9`): a category was renamed/re-imaged in the database and
  shown after a Home reload, then reverted; the empty-catalogue state was produced as a **controlled empty
  response** by briefly setting the public read policy to `using (false)` (no data deleted) and restoring it.
- A10 insert check: a product was inserted into Bottles & Mugs, shown after reopening the category
  (count 3), then deleted; counts verified back to 17 products.
- "Test on a phone/emulator" items are ticked on the strength of these mobile-viewport web-build runs; no
  physical device or emulator was used.
- Demo videos are `.webm` (no ffmpeg was available to convert to mp4); they play in Chrome, Firefox and VLC.

| Milestone | Screenshot 1 | Screenshot 2 | All screenshots | Demo video |
|---|---|---|---|---|
| A1 | <a href="docs/screenshots/assignment-1/01-home.png"><img src="docs/screenshots/assignment-1/01-home.png" width="180" alt="Static Home shell"></a><br>Static Home shell | <a href="docs/screenshots/assignment-1/02-search-input.png"><img src="docs/screenshots/assignment-1/02-search-input.png" width="180" alt="Search input with text"></a><br>Search input with text | [`docs/screenshots/assignment-1/`](docs/screenshots/assignment-1/) | [`assignment-1.webm`](docs/demo/assignment-1.webm) |
| A2 | <img src="docs/screenshots/assignment-2/02-search-preview-clear-button.png" width="180" alt=""Searching for:" preview + ✕ clear button"><br>"Searching for:" preview + ✕ clear button | <a href="docs/screenshots/assignment-2/03-category-alert.png"><img src="docs/screenshots/assignment-2/03-category-alert.png" width="180" alt="Category tap → Alert"></a><br>Category tap → Alert | [`docs/screenshots/assignment-2/`](docs/screenshots/assignment-2/) | [`assignment-2.webm`](docs/demo/assignment-2.webm) |
| A3 | <a href="docs/screenshots/assignment-3/02-category-screen.png"><img src="docs/screenshots/assignment-3/02-category-screen.png" width="180" alt="Dynamic /category/[id] screen"></a><br>Dynamic /category/[id] screen | <a href="docs/screenshots/assignment-3/03-category-999-not-found.png"><img src="docs/screenshots/assignment-3/03-category-999-not-found.png" width="180" alt="/category/999 → Category not found"></a><br>/category/999 → Category not found | [`docs/screenshots/assignment-3/`](docs/screenshots/assignment-3/) | [`assignment-3.webm`](docs/demo/assignment-3.webm) |
| A4 | <a href="docs/screenshots/assignment-4/01-product-cards.png"><img src="docs/screenshots/assignment-4/01-product-cards.png" width="180" alt="ProductCards for Stationery"></a><br>ProductCards for Stationery | <a href="docs/screenshots/assignment-4/02-add-alert.png"><img src="docs/screenshots/assignment-4/02-add-alert.png" width="180" alt="ADD → product-specific alert"></a><br>ADD → product-specific alert | [`docs/screenshots/assignment-4/`](docs/screenshots/assignment-4/) | [`assignment-4.webm`](docs/demo/assignment-4.webm) |
| A5 | <a href="docs/screenshots/assignment-5/01-flatlist-two-column-grid.png"><img src="docs/screenshots/assignment-5/01-flatlist-two-column-grid.png" width="180" alt="FlatList 2-column grid"></a><br>FlatList 2-column grid | <a href="docs/screenshots/assignment-5/02-empty-category.png"><img src="docs/screenshots/assignment-5/02-empty-category.png" width="180" alt="Empty category (Lab Safety Gear)"></a><br>Empty category (Lab Safety Gear) | [`docs/screenshots/assignment-5/`](docs/screenshots/assignment-5/) | [`assignment-5.webm`](docs/demo/assignment-5.webm) |
| A6 | <a href="docs/screenshots/assignment-6/02-sql-constraint-tests.png"><img src="docs/screenshots/assignment-6/02-sql-constraint-tests.png" width="260" alt="Constraint tests on the live DB"></a><br>Constraint tests on the live DB | <a href="docs/screenshots/assignment-6/03-sql-rls-and-identity.png"><img src="docs/screenshots/assignment-6/03-sql-rls-and-identity.png" width="260" alt="RLS enabled + generated id"></a><br>RLS enabled + generated id | [`docs/screenshots/assignment-6/`](docs/screenshots/assignment-6/) | [`assignment-6.webm`](docs/demo/assignment-6.webm) |
| A7 | <a href="docs/screenshots/assignment-7/02-sql-seed-and-counts.png"><img src="docs/screenshots/assignment-7/02-sql-seed-and-counts.png" width="260" alt="Seed result + LEFT JOIN counts"></a><br>Seed result + LEFT JOIN counts | <a href="docs/screenshots/assignment-7/03-sql-queries.png"><img src="docs/screenshots/assignment-7/03-sql-queries.png" width="260" alt="Q2–Q7 query results"></a><br>Q2–Q7 query results | [`docs/screenshots/assignment-7/`](docs/screenshots/assignment-7/) | [`assignment-7.webm`](docs/demo/assignment-7.webm) |
| A8 | <a href="docs/screenshots/assignment-8/02-sql-permissions.png"><img src="docs/screenshots/assignment-8/02-sql-permissions.png" width="260" alt="Grants + policies (V1–V4)"></a><br>Grants + policies (V1–V4) | <a href="docs/screenshots/assignment-8/03-rest-api-tests.png"><img src="docs/screenshots/assignment-8/03-rest-api-tests.png" width="260" alt="REST API with publishable key (redacted)"></a><br>REST API with publishable key (redacted) | [`docs/screenshots/assignment-8/`](docs/screenshots/assignment-8/) | [`assignment-8.webm`](docs/demo/assignment-8.webm) |
| A9 | <a href="docs/screenshots/assignment-9/01-live-categories.png"><img src="docs/screenshots/assignment-9/01-live-categories.png" width="180" alt="Live categories from Supabase"></a><br>Live categories from Supabase | <a href="docs/screenshots/assignment-9/02-error-wrong-url.png"><img src="docs/screenshots/assignment-9/02-error-wrong-url.png" width="180" alt="Error state: wrong project URL"></a><br>Error state: wrong project URL | [`docs/screenshots/assignment-9/`](docs/screenshots/assignment-9/) | [`assignment-9.webm`](docs/demo/assignment-9.webm) |
| A10 | <a href="docs/screenshots/assignment-10/03-odd-count-spacer-cell.png"><img src="docs/screenshots/assignment-10/03-odd-count-spacer-cell.png" width="180" alt="Odd count (5): last card half-width"></a><br>Odd count (5): last card half-width | <a href="docs/screenshots/assignment-10/07-db-edit-reflected.png"><img src="docs/screenshots/assignment-10/07-db-edit-reflected.png" width="180" alt="DB edit shown after reopen"></a><br>DB edit shown after reopen | [`docs/screenshots/assignment-10/`](docs/screenshots/assignment-10/) | [`assignment-10.webm`](docs/demo/assignment-10.webm) |

Additional live-database captures:

| Milestone | Before | After |
|---|---|---|
| A9 category edit | <a href="docs/screenshots/assignment-9/04-before-category-edit.png"><img src="docs/screenshots/assignment-9/04-before-category-edit.png" width="180" alt="Home before the category edit"></a><br>Home before the category edit | <a href="docs/screenshots/assignment-9/05-category-edit-after-reload.png"><img src="docs/screenshots/assignment-9/05-category-edit-after-reload.png" width="180" alt="Renamed category after reload"></a><br>"Study Gear & Tech" after reload |
| A9 empty catalogue | <a href="docs/screenshots/assignment-9/01-live-categories.png"><img src="docs/screenshots/assignment-9/01-live-categories.png" width="180" alt="Live categories"></a><br>Policy `using (true)`: 6 categories | <a href="docs/screenshots/assignment-9/06-empty-catalogue-controlled.png"><img src="docs/screenshots/assignment-9/06-empty-catalogue-controlled.png" width="180" alt="Controlled empty catalogue"></a><br>Policy `using (false)`: controlled empty response |
| A10 new product | <a href="docs/screenshots/assignment-10/08-bottles-before-insert.png"><img src="docs/screenshots/assignment-10/08-bottles-before-insert.png" width="180" alt="Bottles & Mugs, 2 products"></a><br>Bottles & Mugs: 2 products | <a href="docs/screenshots/assignment-10/09-new-product-after-reopen.png"><img src="docs/screenshots/assignment-10/09-new-product-after-reopen.png" width="180" alt="New product after reopen"></a><br>Inserted product after reopen: 3 products |
