# CampusStore

CampusStore is a mobile campus-essentials **browsing** app built with Expo, React Native,
TypeScript and Expo Router. Students can explore stationery, snacks, study gear, bottles and
hostel room essentials. It is a browsing interface only — there is no checkout or payment.

## Current milestone: Assignment 1 — Static Home shell

- Header with app name, tagline ("Ready for your next class") and campus pickup location,
  laid out with `flexDirection: 'row'`.
- Search `TextInput` with a helpful placeholder (uncontrolled for now).
- `ScrollView` with the "Shop by Category" title and short introduction.
- All styles in `StyleSheet.create`; `SafeAreaView` keeps content clear of the notch;
  all text is inside `<Text>`.

## Run the app

```bash
npm install
npx expo start        # press a (Android), i (iOS) or scan the QR code with Expo Go
npx tsc --noEmit      # TypeScript check
```

## Folder structure

```text
src/
  app/
    _layout.tsx      # tab layout (Home + Explore)
    index.tsx        # Home screen
    explore.tsx      # About CampusStore tab
  components/
    app-tabs.tsx     # native tabs (iOS/Android)
    app-tabs.web.tsx # simple tabs for the web
```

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

## Screenshots / demo

> TODO (student): add a screenshot of the Home screen on your phone/emulator here.
