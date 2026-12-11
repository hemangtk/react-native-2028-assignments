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

## Folder structure

```text
src/
  app/
    _layout.tsx        # tab layout (Home + Explore)
    index.tsx          # Home screen
    explore.tsx        # About CampusStore tab
  components/
    app-tabs.tsx       # native tabs (iOS/Android)
    app-tabs.web.tsx   # simple tabs for the web
    CategoryCard.tsx   # reusable category card
  data/
    categories.ts      # Category type + local category array
```

## TypeScript model

```ts
type Category = { id: string; name: string; image: string };
```

## Known limitations
- Category images are temporary placeholder PNGs from `placehold.co`; they need internet.
  If one fails, the card shows a letter fallback.

## Requirements checklist

### A1 checklist — Static Home shell

Requirements
- [x] 1. Expo app opens and renders a CampusStore Home screen — `src/app/index.tsx`
- [x] 2. Header with app name, tagline ("Ready for your next class") and campus location; horizontal row via `flexDirection: 'row'` — `src/app/index.tsx` (`styles.topRow`, `styles.locationRow`)
- [x] 3. Search-area `TextInput` with informative placeholder — `src/app/index.tsx`
- [x] 4. `ScrollView` with "Shop by Category" title and short intro text — `src/app/index.tsx`
- [x] 5. `StyleSheet.create` for padding, alignment, contrast, background, font sizes — `src/app/index.tsx` (`styles`)
- [x] 6. Proper safe area (`SafeAreaView` from `react-native-safe-area-context`); no raw text inside `View` — `src/app/index.tsx`

Acceptance cases
- [x] Home opens without crash; header, search and category section visible (verified by `npx tsc --noEmit` + web bundle; confirm on your phone — student action)
- [x] Content stays readable on a small phone; `ScrollView` scrolls — `src/app/index.tsx`
- [x] All text uses `Text`; styles organised in one `StyleSheet` — `src/app/index.tsx`
- [ ] Demo / screenshot of Home on a device (student action)

### A2 checklist — Interactive Home + data-driven categories

Requirements
- [x] 1. `searchQuery` with `useState`; `value` / `onChangeText`; clear button only for non-empty input — `src/app/index.tsx`
- [x] 2. "Searching for: ..." preview when `trim()` is non-empty; no filtering — `src/app/index.tsx`
- [x] 3. `src/data/categories.ts` exported `Category {id, name, image}` + ≥4 original campus categories (5) — `src/data/categories.ts`
- [x] 4. `src/components/CategoryCard.tsx` receives `category: Category` + `onPress` callback; image, name, accessible `Pressable` (`accessibilityRole`, `accessibilityLabel`)
- [x] 5. Home uses `categories.map` with `key={category.id}` into a 3-column `flexWrap` grid — Home `styles.categoryGrid` / `styles.categoryCell`
- [x] 6. Category tap showed an `Alert` with the category name — `handleCategoryPress` in `src/app/index.tsx`

Acceptance cases
- [x] Input, clear button and conditional preview behave correctly — `src/app/index.tsx`
- [x] All cards come from the array; image + name displayed — `CategoryCard.tsx`
- [x] Each alert matched the tapped card; one typed callback reused for all cards — `src/app/index.tsx`
- [x] A1 layout remains intact
- [ ] Demo / screenshots (student action)

## Screenshots / demo

> TODO (student): add screenshots of the Home screen (empty search and with "Searching for: …")
> and of the category alert.
