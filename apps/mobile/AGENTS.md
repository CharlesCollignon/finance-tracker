# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# The phone app (`apps/mobile`)

Expo SDK 57, expo-router, NativeWind, Reanimated. Portrait only, French first.
The root `AGENTS.md` applies too. This file adds what is particular to the
phone.

## Shape

- Screens live in `src/app/` (expo-router). `(tabs)/index`
  is the three pages (`src/components/pages/`); the other routes of `(tabs)/`
  are screens behind one of them and need a line in `PagesProvider`'s
  `BEHIND`. Screens pushed over the dock sit beside `(tabs)/`. The
  route ↔ feature table is in `docs/feature-map.md`.
- `src/lib/queries.ts` reads and `src/lib/mutations.ts` writes. Both call
  `@finance/data` with the phone's own client (`src/lib/supabase.ts`).
- Anything that needs a server secret (AI, the bank, the market, receipts,
  Entraide writes) goes through the web app: `src/lib/web-api.ts`
  (`callWebApi`, with the session as a bearer token). Those routes are listed
  in `docs/feature-map.md` « API routes ».
- State that spans screens lives in `src/providers/` (month, owner/space,
  design, privacy, locale, currency, quick add…).

## Keeping screens current

There is no client cache. A screen loads with
`useRefreshable(loader, deps, { reads })` (`src/hooks/useRefreshable.ts`).
`announcingFetch` (`src/lib/data-version.ts`) sees every successful write and
announces the data area of the table or route it wrote to. Screens that read
that area reload in place, or are marked stale until they are shown again.

- **A new table or a new web route needs its area** in `TABLE_AREAS` /
  `ROUTE_AREAS`. Without one it falls back to `ALL_AREAS`, which redraws
  every tab. Entraide's freezes came from exactly that.
- A route that maps to no area (statements) must announce the change itself
  after it succeeds.

## Rules learned here

- **Never run `prettier --write` over `src/`.** Edit in the surrounding
  style, and check `git diff --stat` for files you didn't mean to touch.
- **`cn` is a plain join.** NativeWind settles class conflicts by stylesheet
  order, not by argument order. Add a prop for a variant; never try to
  override one class with another.
- **Reanimated shared values:** use `.get()` / `.set()`. The React Compiler
  lint rejects `.value =`.
- **Arrivals fade:** `FADE_IN` / `FADE_OUT` / `LAYOUT` from
  `src/components/motion/fade.ts`. No spring, slide or stagger on arrival.
  Gestures and count-ups are welcome.
- **A press goes through `Press`** (`src/components/ui/Press.tsx`). Never
  `style={({ pressed }) => …}`: NativeWind spreads a style as an object, and a
  function spreads to nothing, so on a phone the whole style is gone (grounds,
  rows, margins) while a browser draws it all. The lint refuses it.
- **A rem is 16** (`inlineRem` in `metro.config.js`); NativeWind's own is 14 on
  a phone. **Every text drops Android's font padding** (`TRIM`, already in
  `Text`), or words sit too high beside an icon.
- **Every committed write answers** with a toast. **Nothing vibrates**: the
  owner had every haptic removed in December 2026.
- **Entry sheets** are built on `src/components/sheet/EntrySheet.tsx`
  (`FigureInput`, `Field`, `SaveButton`, `DangerAction`). Don't build a new
  sheet frame.
- **The three pages** read their colours from `PHONE_PALETTE`
  (`@finance/core/phone-palettes`), never a class: see « The Three Pages » in `DESIGN.md`. A list inside a sheet or a
  card is wired to the same `usePull` as what holds it.
- **One look.** The web's choice of designs does not exist on the phone
  (`docs/decisions/0030-phone-one-look.md`). A colour changes in
  `theme/tokens.ts` and `global.css` together. The logo never changes.
- **No edges.** Page, card (`bg-card`), well (`bg-well`): grounds separate
  things. No border, divider, shadow or glow; an edge is only a state, and
  blur is for hidden amounts only (`lib/blur-text.ts`). See
  « The No Edge Rule » in `DESIGN.md`.
- **`Screen` is every other screen's frame**: a head in its page's colour
  (`tone`, `figure`, `under`) and a dark sheet over it, whose child is a
  `ScreenBody`, a `ScreenList` or a `ScreenSheet`. Parts of it are a
  `Section`, not a card each.
- **A value is never cut.** A figure with a room to fill is sized by
  `figureSize`, and never drawn through a `Text` with a size class (its line
  height cuts it). A row's amount goes under its name when both don't fit.
  Look at 360 wide, with the system's text at 1.3 and a seven-figure amount.
- **Nothing scrolls sideways inside a page**: the finger turns the page. Choices
  wrap (`ChipRow`), share a track, or are tiles.
- **Typing goes in a `KeyboardRoom`** (or `Screen`'s `typed`), never a bare
  `KeyboardAvoidingView`. An Expo window is not resized for the keyboard on
  Android, so what is left to the system stays under it.
- **Every widget file opens with `"use no memo";`.** The library calls the
  components of `src/widget/` outside React, and what the React Compiler adds
  to one throws there: the widget stays an empty box, with no error on screen.
  `widget-faces.test.ts` in core checks it. Nothing measures there either:
  size a text with `src/widget/parts.tsx`, and give it its margin, not its
  parent a padding (Android cuts the blur at a padding).
- **A widget's `width` and `height` are what the home screen says, not what it
  gives.** Give a widget's root one plain `backgroundColor`: our patch of the
  library (`patches/`) fills with it what the scaled image leaves bare.
- **Native modules only load where they exist.** The Android widgets
  (`src/widget/`) and the notification listener
  (`modules/notification-listener`) must not crash Expo Go, which has neither.
- **Icons** come from `@expo/vector-icons/Ionicons`, never the package's root,
  which ships its nineteen fonts. The lint refuses it.
- **Nothing long runs in a render.** Presses wait on the one JavaScript
  thread. The market replay goes through `lib/replay-runner.ts`, a few
  milliseconds at a time; a new calculation past about 10 ms under
  `node --jitless` needs the same.
- **An animation that never ends stops when nobody sees it**: another page of
  the pager is mounted and focused, so pass it `active`.
- **The React Compiler skips a component in silence** when its body holds a
  `try … finally`, a `??=`, a function declared after the `return`, or a lint
  rule switched off. In a long list or a screen redrawn at each key, avoid
  them.
- **Flags** come from `useFlag` (`src/hooks/useFlag.ts`), same keys as the
  web's (`@finance/core/flags`).

## Seeing it run

The phone can't be checked visually on the development machine: the Expo web
build needs about 4 GB and has crashed the terminal. So:

- draw a component in a browser harness outside the repo (esbuild,
  `babel-preset-expo`, react-native-web, the data modules stubbed). A drag
  there ends in a click a phone would have cancelled;
- check logic with tests in `@finance/core`, and data with a throwaway vitest
  against the local Supabase;
- say plainly in the merge message and in « Nouveautés » notes that the
  screen was not seen running;
- the real check is a device with the next APK.

Run EAS from `apps/mobile` (`npx eas …`), never from the repository root.
That links the empty root `app.json` to the wrong project.

## Releasing an APK

There are no stores and no over-the-air updates. A phone change reaches
people only with the next APK, downloaded from `pluclair.com/android` or
offered by the in-app update (`src/lib/apk-update.ts`).

1. Branch `phone-<version>` from a clean `main`. Add the phone
   « Nouveautés » entries for everything since the last published APK. Skip
   anything behind a flag that is off.
2. After the owner's go-ahead: `node scripts/release-android.mjs [minor|patch]`.
   It bumps `app.json`, builds the `preview` profile on EAS, pushes `main` and
   publishes the `android-<version>` GitHub release. `--draft` stages it
   without publishing.
3. Publishing an existing draft:
   `gh release edit android-<version> --draft=false --latest`.

Details in `docs/operations.md` « Releasing the Android app ».
