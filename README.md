# StickerSmash — Expo + Neon Todo App

Expo Router + React Native todo experience backed by Neon Postgres. Includes hashed auth, session tokens, persistent todos with categories, soft delete/restore, sharing codes, dual-language UI (EN/TR), and pastel light/dark themes.

## Features
- Neon Postgres schema for users/sessions/todos; SHA-256 password hashing; SecureStore (native) / localStorage (web) session storage.
- Pastel light/dark themes with a toggle in the navbar; responsive layout with max-width for wide web screens; safe-area support via `react-native-safe-area-context`.
- Localization (English/Turkish) with a language toggle in the navbar.
- Todos: categories, completion toggle, soft delete + trash, restore, share codes.
- Demo user seeded by default: `demo / demo123`.

## Getting Started
1) Install dependencies  
```bash
npm install
```

2) Environment variables (`.env.local`)  
Copy from Neon “Connect” panel and fill in:
```
EXPO_PUBLIC_DATABASE_URL=...
EXPO_PUBLIC_DATABASE_URL_UNPOOLED=...
EXPO_PUBLIC_NEON_PROJECT_ID=...
EXPO_PUBLIC_STACK_PROJECT_ID=...
EXPO_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=...
EXPO_PUBLIC_BLOB_READ_WRITE_TOKEN=...
```

3) Prepare the database (schema + demo user)  
```bash
npm run seed-db
```

4) Run the app  
```bash
npm start          # Expo dev server (choose platform)
npm run web        # browser
npm run ios        # iOS simulator (Xcode required)
npm run android    # Android emulator (Android Studio required)
```

## Project Structure
- `app/` — Expo Router pages (`/(auth)/welcome`, `/landing`, `/(dashboard)/*`).
- `components/` — dashboard cards, navbar, todo UI.
- `contexts/` — `AuthContext` (session), `TodoContext` (Neon sync), `ThemeContext` (light/dark), `LocaleContext` (EN/TR).
- `lib/neon/` — Neon client + auth/todo queries, `ensureSchema`.
- `scripts/seed-db.js` — Creates extensions/schema/triggers; seeds demo user.

## Theming & Localization
- Theme toggle: navbar > sun/moon icon.
- Locale toggle: navbar > globe icon (EN/TR). All visible copy on primary screens/components is translated.
- Colors: low-energy pastels with darker pastel contrast; both modes share the same palette intent.

## Platform Notes (Expo / React Native)
- Safe areas: wrapped with `SafeAreaProvider`; screens use `SafeAreaView` from `react-native-safe-area-context` to avoid deprecated core `SafeAreaView`.
- iOS: edge-to-edge enabled; gestures/hooks via `react-native-gesture-handler` and Reanimated.
- Web: layout uses max-width shells to avoid overly wide content on large screens; SEO/meta in `app.json` web section.

## Neon Tips
- Auth and todos call `ensureSchema()` on demand; schema/extension issues can be fixed by rerunning `npm run seed-db`.
- Connection test card on the dashboard runs a lightweight Neon query.

## Scripts
- `npm start` — Expo dev server
- `npm run web` — web build
- `npm run ios` / `npm run android` — native simulator/emulator
- `npm run seed-db` — bootstrap Neon schema and seed demo user
- `npm run lint` — lint

## Behavior Overview
- Sign-up/sign-in redirects to `/(dashboard)/home`; sign-out returns to `landing`.
- Todos are user-scoped; after sign-out, sign back in to see your data.
- Sharing uses `share_code` per todo; trash uses soft delete with restore.
