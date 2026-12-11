# CampusStore

CampusStore is a mobile campus-essentials **browsing** app built with Expo, React Native,
TypeScript and Expo Router. Students can explore stationery, snacks, study gear, bottles and
hostel room essentials. It is a browsing interface only — there is no checkout or payment.

## Run the app

```bash
npm install
npx expo start        # press a (Android), i (iOS) or scan the QR code with Expo Go
npx tsc --noEmit      # TypeScript check
```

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
- All SQL was dry-run against a local PostgreSQL (PGlite) during development; expected outputs are
  in `docs/evidence/A7.md`.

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
   turn **on** automatic RLS where these options are offered.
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
     → CategoryScreen → useLocalSearchParams → categories.find → title + content
```

## Test scenarios

| Scenario | How to test | Expected result |
|---|---|---|
| Controlled search | Type "pens" | ✕ button + "Searching for: pens" |
| Clear search | Press ✕ | Input empty, preview hidden |
| Category with products | Tap Stationery | Title "Stationery", 2 products in a 2-column grid |
| ADD placeholder | Press ADD on a product | Alert names that exact product |
| Valid empty category | Tap Lab Safety Gear | "0 products available" + "No products here yet" |
| Invalid category | Open `/category/999` | Separate "Category not found" view, no crash |
| Back / tabs | Press Back, switch tabs | Returns to Home; tabs work |

Recorded results: [`docs/evidence/A5.md`](docs/evidence/A5.md).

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
  data/                # TEMPORARY until A10
    categories.ts      # local categories (IDs aligned with seed.sql)
    products.ts        # Product type + local product array
  types/
    category.ts        # Category type
.env.example           # blank Supabase variables (real .env is git-ignored)
```

## TypeScript model

```ts
type Category = { id: string; name: string; image: string };

type Product = {
  id: string;
  categoryId: string; // → Category.id
  name: string;
  price: number;      // rupees as a number; ₹ is added in the UI
  quantity: string;   // pack size, e.g. "150 g"
  image: string;
};
```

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

## Known limitations
- All category/product images (app data and `database/seed.sql`) are **temporary** placeholder PNGs
  from `placehold.co` (text on a coloured background, not real photos); they need internet. If one
  fails, the cards show a fallback instead of a blank box.

## Submission checklist

| Milestone | Repo + tag | README change summary | Test evidence | Screenshots | Demo video |
|---|---|---|---|---|---|
| A1 | [x] tag `assignment-1` | [x] Milestones → A1 | [x] tsc passes | [ ] (student action) | [ ] (student action) |
| A2 | [x] tag `assignment-2` | [x] Milestones → A2 | [x] tsc passes | [ ] (student action) | [ ] (student action) |
| A3 | [x] tag `assignment-3` | [x] Milestones → A3 | [x] tsc passes | [ ] (student action) | [ ] (student action) |
| A4 | [x] tag `assignment-4` | [x] Milestones → A4 | [x] tsc passes | [ ] (student action) | [ ] (student action) |
| A5 | [x] tag `assignment-5` | [x] Milestones → A5 | [x] [`docs/evidence/A5.md`](docs/evidence/A5.md) | [ ] (student action) | [ ] (student action) |
| A6 | [x] tag `assignment-6` | [x] Milestones → A6 | [x] SQL in `database/`; template [`docs/evidence/A6.md`](docs/evidence/A6.md) — fill outputs (student action) | [ ] (student action) | [ ] (student action) |
| A7 | [x] tag `assignment-7` | [x] Milestones → A7 | [x] `database/seed.sql`, `database/queries.sql`; [`docs/evidence/A7.md`](docs/evidence/A7.md) — paste outputs (student action) | [ ] (student action) | [ ] (student action) |
| A8 | [x] tag `assignment-8` | [x] Milestones → A8 | [x] `database/permissions.sql`, `postman/`; [`docs/evidence/A8.md`](docs/evidence/A8.md) — paste Postman + SQL outputs (student action) | [ ] (student action) | [ ] (student action) |
| A9 | [x] tag `assignment-9` | [x] Milestones → A9 | [x] tsc + SDK error-path check; [`docs/evidence/A9.md`](docs/evidence/A9.md) — manual tests (student action) | [ ] (student action) | [ ] (student action) |

Per the Week 3 brief, every A6–A10 submission needs: repository URL, milestone tag/commit link,
**two relevant screenshots**, a **30–60 second demo**, the README change summary (Milestones section)
and test evidence (`docs/evidence/`). SQL scripts live in `database/`. No `.env`, passwords or
secret keys are ever committed.

Pushing `main` and the tags to your own GitHub repository is a student action (`git push origin main --tags`).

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
- [x] Home opens without crash; header, search and category section visible (verified by `npx tsc --noEmit` + web bundle; confirm on your phone — student action)
- [x] Content stays readable on a small phone; `ScrollView` scrolls — `src/app/(tabs)/index.tsx`
- [x] All text uses `Text`; styles organised in one `StyleSheet` — `src/app/(tabs)/index.tsx`
- [ ] Demo / screenshot of Home on a device (student action)

### A2 checklist — Interactive Home + data-driven categories

Requirements
- [x] 1. `searchQuery` with `useState`; `value` / `onChangeText`; clear button only for non-empty input — `src/app/(tabs)/index.tsx`
- [x] 2. "Searching for: ..." preview when `trim()` is non-empty; no filtering — `src/app/(tabs)/index.tsx`
- [x] 3. `src/data/categories.ts` exported `Category {id, name, image}` + ≥4 original campus categories (5) — `src/data/categories.ts`
- [x] 4. `src/components/CategoryCard.tsx` receives `category: Category` + `onPress` callback; image, name, accessible `Pressable` (`accessibilityRole`, `accessibilityLabel`)
- [x] 5. Home uses `categories.map` with `key={category.id}` into a 3-column `flexWrap` grid — Home `styles.categoryGrid` / `styles.categoryCell`
- [x] 6. Category tap showed an `Alert` with the category name (A2 commit); replaced by navigation in A3 as the brief requires — `handleCategoryPress` in `src/app/(tabs)/index.tsx`

Acceptance cases
- [x] Input, clear button and conditional preview behave correctly — `src/app/(tabs)/index.tsx`
- [x] All cards come from the array; image + name displayed — `CategoryCard.tsx`
- [x] Each alert matched the tapped card; one typed callback reused for all cards — `src/app/(tabs)/index.tsx`
- [x] A1 layout remains intact
- [ ] Demo / screenshots (student action)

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
- [ ] Demo: tap each category, open `/category/999`, press Back (student action)

### A4 checklist — Product data and reusable cards

Requirements
- [x] 1. `src/data/products.ts` exports `Product {id, categoryId, name, price, quantity, image}`
- [x] 2. 10 distinct campus products, exactly 2 in each of the 5 categories; every `categoryId` matches a real `Category.id` — `src/data/products.ts`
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
- [ ] Demo: open two categories and press ADD on a product (student action)

### A5 checklist — Complete browsing experience

Requirements
- [x] 1. `FlatList` with `data`, `renderItem={({ item }) => ...}`, `keyExtractor={item => item.id}`, `numColumns={2}` — `src/app/category/[id].tsx`
- [x] 2. Consistent 2-column cards via `columnWrapperStyle`; title + count in `ListHeaderComponent`
- [x] 3. `ListEmptyComponent` explains a valid category with zero products; test category **Lab Safety Gear** (id `6`) has no products — `src/data/categories.ts`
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
- [ ] Screenshots + demo (student action)

### A6 checklist — Supabase relational schema

Requirements
- [ ] 1. Create own Supabase project; inspect Table Editor, SQL Editor, Data API settings (student action — steps in "Supabase setup")
- [ ] 2. Enable Data API, explicit table exposure, RLS where available (student action in dashboard; RLS also enabled by `database/schema.sql`)
- [x] 3. `public.category`: identity `id` PK, unique non-null `name`, non-null `image`, `created_at` default — `database/schema.sql`
- [x] 4. `public.products`: identity `id`, `name`, `image`, `quantity`, `price`, required `category_id` → `category.id` — `database/schema.sql`
- [x] 5. `numeric(10,2)` price with `CHECK (price >= 0)`; FK `ON DELETE RESTRICT`; optional `stock` (default 0, `>= 0`) and `is_available` (default true) — `database/schema.sql`
- [x] 6. RLS enabled on both tables; no write policies — `database/schema.sql`
- [x] 7. Reproducible SQL in `database/`; one-to-many relationship documented ("Database schema"); `create table if not exists` avoids duplicate creation

Acceptance cases
- [x] Tables named exactly `category` and `products`
- [x] Unique primary keys; generated IDs (test 5 in `database/schema-tests.sql`)
- [x] NOT NULL, negative price and invalid category are rejected — tests 1–3 in `database/schema-tests.sql` (record results in `docs/evidence/A6.md` — student action)
- [x] RLS enabled; no private credentials in any file
- [x] A5 app unchanged, still on local arrays
### A7 checklist — Seed and query

Requirements
- [x] 1. ≥5 original campus categories (6) — `database/seed.sql`
- [x] 2. ≥15 distinct products (17), ≥2 per populated category, odd counts (5 and 3) — `database/seed.sql`
- [x] 3. Category IDs resolved from names via JOIN; no sequential-ID assumptions — `database/seed.sql`
- [x] 4. Numeric prices, meaningful pack sizes, HTTPS image URLs; placeholders labelled TEMPORARY — `database/seed.sql`
- [ ] 5. Seed SQL saved (`database/seed.sql`) ✔; one manual Table Editor insert + batch insert without duplicates (student action — steps at top of `seed.sql`; duplicates prevented by `ON CONFLICT` / `WHERE NOT EXISTS`)
- [x] 6. Separate query file answering every listed question (Q1–Q7) — `database/queries.sql`
- [ ] 7. Document query results (student action — `docs/evidence/A7.md`, expected values pre-filled); no destructive bulk updates (only the single-row `UPDATE ... WHERE id = (...)`) ✔

Acceptance cases
- [x] Category/product counts met; every product references a valid category (FK + JOIN on name)
- [x] Odd-count categories exist (Stationery 5, Study Gear 3, Hostel Room Essentials 3)
- [x] Filter, search, sort, JOIN and aggregate queries verified on a local PostgreSQL dry run (expected results in `docs/evidence/A7.md`)
- [x] Targeted update changes only one record (subquery must return one id)
- [x] No credentials in SQL; app unchanged
### A8 checklist — Secure and test the Data API

Requirements
- [ ] 1. Locate project URL + publishable key (student action); why the DB password / secret key never go in the client is explained in "Security model" ✔
- [ ] 2. Enable Data API for `category` and `products`, verify `public` exposure (student action, dashboard)
- [x] 3. `anon` + `authenticated`: SELECT only; no INSERT/UPDATE/DELETE — `database/permissions.sql`
- [x] 4. RLS kept on; SELECT policies (products limited to `is_available = true`) — `database/permissions.sql`
- [x] 5. Permission/policy SQL saved; verification queries V1–V4; `drop policy if exists` avoids duplicates — `database/permissions.sql`
- [ ] 6. Postman with publishable key in `apikey` header: GET categories / products / by category / price filter+sort — collection ready in `postman/` ✔; running it is a student action
- [ ] 7. No-op PATCH with the guest key denied, product unchanged; is_available hide/restore demo — requests 5–6 + SQL steps A/B ready ✔; running them is a student action
- [ ] 8. Redacted request/response evidence + exposure vs grants vs RLS explanation — template + explanation in `docs/evidence/A8.md` ✔; filling results is a student action

Acceptance cases
- [ ] Public GETs return expected JSON; category filter works (student action — expected values in `docs/evidence/A8.md`)
- [x] Both client roles read-only; RLS on (verified in local PostgreSQL dry run; re-check V1–V4 on Supabase)
- [ ] Guest write denied, values unchanged (student action — Postman requests 5 and 6)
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
- [x] 7. Category screen temporarily on local data — documented above ("Temporary limitation"); local IDs aligned with seed IDs (`src/data/categories.ts`)

Acceptance cases
- [ ] Home loads categories from your own Supabase project (student action — needs `.env`)
- [ ] Editing a category in the DB shows up after remount without a source edit (student action — `docs/evidence/A9.md` test 3)
- [x] Missing config and failed reads show meaningful errors (SDK error path checked in Node; see `docs/evidence/A9.md`)
- [x] Empty catalogue path handled ("No categories in the catalogue yet."); demo steps in `docs/evidence/A9.md` test 5 (student action)
- [x] Home interactions and navigation still work for seeded categories
- [x] No secret key or `.env` committed
## Screenshots / demo

> TODO (student): save screenshots in `docs/screenshots/` and link them here:
> (1) Home with "Searching for: …", (2) a category's 2-column grid, (3) the empty
> Lab Safety Gear screen, (4) the "Category not found" screen for `/category/999`, (5) the ADD alert.

<!-- Example: ![Category grid](docs/screenshots/a5-category-grid.png) -->
