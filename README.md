# কৃষিবন্ধু · KRISHIBANDHU

Bilingual (Bangla-first) marketplace connecting Bangladeshi farmers to buyers.
Buyers browse listings and place cash-on-delivery orders; sellers list products
and manage incoming orders; admins monitor the platform.

Production React Native app — **Expo SDK 54 (managed)** + Firebase JS SDK.
Visual direction: _ফসল উৎসব · "Harvest Festival"_ — harvest green, sunset
amber, cream paper. DM Serif Display + Plus Jakarta Sans + Hind Siliguri.

## Status

Demo / closed-beta build. Stack runs end-to-end against a Spark-tier Firebase
project. **Not production-grade auth** — phone numbers are not OTP-verified.
See [Caveats](#caveats) before any public launch.

## What's new

- **Fertilizer category** — sellers can now list fertilizers (urea, NPK, DAP,
  organic compost, etc.) alongside the existing seven categories. Sellers
  describe the fertilizer type in the product name/description; buyers
  filter and order it like any other product.
- **Wikipedia external redirect** — the Buyer product detail screen for a
  fertilizer product shows a "Read more on Wikipedia" link that opens the
  device's system browser on `en.wikipedia.org`. Always English Wikipedia
  (richer encyclopedia coverage than `bn.wikipedia.org`). The app does **not**
  embed an in-app browser.
- **Full bilingual sync** — every form validation error and image-uploader
  alert now respects the EN/BN toggle. Zod messages are translation keys
  resolved at render time via `tError()`.

---

## Quick start

```bash
# 1. Install
yarn install            # or: npm install

# 2. Local config
cp .env.example .env
# → fill EXPO_PUBLIC_OWM_KEY with your OpenWeatherMap key
# → Firebase keys are optional; blank values fall back to the demo project

# 3. Run
yarn start              # Expo dev server (QR for Expo Go)
yarn ios                # build + open iOS simulator (Xcode required)

# 4. Android (one-time prebuild then run)
npx expo prebuild --platform android   # generates the gitignored /android folder
yarn android                            # build + install debug APK on connected device
```

The first run pulls native modules and may take a few minutes. Expo Go works
for fast iteration as long as no native-only modules get added later. The
`/android` folder is gitignored — `expo prebuild` regenerates it from
[app.config.ts](app.config.ts) every time.

---

## Build a production APK (standalone — no Metro needed)

This produces a **signed release `.apk`** that runs entirely on its own. The
JavaScript bundle is embedded in the binary, so whoever installs it does **not**
need this repo, a dev machine, the Metro bundler, or any network link to you —
they just install the APK and open it. (`expo-dev-client` and `expo-updates` are
not installed, so a release build never reaches out to a dev server or an OTA
channel.)

We build with **EAS Build** (Expo's cloud builder). EAS runs `prebuild` and the
native Android build in the cloud and **auto-manages the signing keystore**, so
no local Android Studio / JDK / keystore setup is required.

### One-time setup

```bash
npm install -g eas-cli        # the build CLI
eas login                     # log in with a free Expo account (expo.dev)
eas init                      # links this project to Expo (writes extra.eas.projectId
                              # into app.config.ts) — accept the suggested name/slug
```

> The OpenWeatherMap key is already wired into [eas.json](eas.json) as
> `EXPO_PUBLIC_OWM_KEY` so the cloud build has it (the gitignored `.env` is **not**
> uploaded to EAS). It is a public `EXPO_PUBLIC_*` client key — it ships inside the
> app bundle either way — so committing it here is safe. To rotate it, edit
> `eas.json`, or move it to `eas env:create` if you prefer it out of the repo.

### Build the APK

```bash
eas build --platform android --profile preview
```

- The `preview` profile ([eas.json](eas.json)) is configured with
  `android.buildType = "apk"` and internal distribution, so EAS returns a
  **direct APK download URL** when the build finishes (a few minutes). Download it
  from that URL or from your build list at <https://expo.dev>.
- The **first** Android build asks to generate a new keystore — answer **yes**;
  EAS stores it for you. Every later build reuses the same key automatically.
- Use `--profile production` for an equally standalone APK intended as a final
  release artifact (same `apk` output; switch to `app-bundle` only if you later
  publish to the Play Store).

### Install the APK on a device

```bash
# Either: push it over USB with Android Debug Bridge
adb install ~/Downloads/krishibandhu.apk

# Or: just send the .apk file to the phone (email / drive / cable) and tap it.
# The device must allow "Install unknown apps" for the installing source.
```

Confirm it is truly standalone: **stop Metro / close this repo**, then launch the
installed app — it boots, logs in, browses products, and the EN/BN toggle works
with no dev server running.

### Future builds / version bumps

For each new build, bump the version in [app.config.ts](app.config.ts):

- `version` — the user-visible version name (e.g. `1.0.1`).
- `android.versionCode` — integer, **must increase** every build (`1` → `2` → …).

Then rerun `eas build --platform android --profile preview`.

### Offline / local alternative (optional)

To build on your own machine instead of the cloud (fully offline), you need
**JDK 17** and the Android SDK (the SDK is already installed at
`~/Library/Android/sdk`; install JDK 17 with e.g. `brew install --cask zulu@17`):

```bash
export ANDROID_HOME="$HOME/Library/Android/sdk"
npx expo prebuild --platform android      # generate native android/ project
eas build --platform android --profile preview --local   # runs the build locally, APK output
```

Manage signing credentials with `eas credentials`. (Pure `./gradlew assembleRelease`
also works after `prebuild`, but you must wire up a release keystore yourself — EAS
does that for you, which is why it is the recommended path.)

## Demo data

Once Firebase rules are deployed (next section) and at least one admin is
provisioned, seed the project with realistic demo content:

```bash
npm run seed
```

This is **idempotent** — re-runs upsert by deterministic IDs rather than
duplicating. It creates:

- **3 sellers** in Bogura, Rajshahi, Khulna (~5 products each → 17 total,
  including 2 fertilizer products).
- **1 buyer** in Dhaka with **5 orders** spanning every status (pending,
  confirmed, shipped, delivered, cancelled).

Demo accounts (all share password `demo1234`):

| Role   | Identifier                                |
|--------|-------------------------------------------|
| Buyer  | `+880 17190 00099` — আনোয়ার হোসেন         |
| Seller | `+880 17110 00001` — করিম মিয়া (Bogura)   |
| Seller | `+880 17120 00002` — রাশিদা বেগম (Rajshahi) |
| Seller | `+880 17130 00003` — মোস্তফা আহমেদ (Khulna)|
| Admin  | provisioned manually — see below          |

---

## Firebase setup

The project ships pre-wired to a working Spark-tier Firebase project
(`krishibandhu-fdc33`). Three setup steps remain on first install:

### 1. Deploy security rules + indexes

```bash
# Install Firebase CLI once
npm install -g firebase-tools
firebase login

# Deploy
firebase use krishibandhu-fdc33
firebase deploy --only firestore:rules,firestore:indexes
```

The deployed rules:

- Public **read** on `/products` (anyone can browse the catalog).
- Sellers may only create/update **their own** product docs and are capped at
  **5 images** per product.
- Order creation enforces `paymentMethod == "cod"` and `status == "pending"`.
- Status-update transitions are constrained to a valid state machine
  (`pending → confirmed → shipped → delivered`, plus `cancelled` from any
  pre-shipment state).
- Admin authorization runs via a Firestore `get(/users/{uid}).data.role ==
  "admin"` check (Spark blocks Cloud Functions, so we cannot use custom
  claims).

### 2. Provision admin accounts

Admins are **never self-creatable** from the app. Create them once in the
Firebase Console:

1. Open **Firebase Console → Authentication → Users → Add user**.
2. Enter the admin email and a strong password.
3. Add the email to the allowlist in `src/lib/auth/admins.ts`.

The two seed admins are already in the allowlist:

- `pkdasbiduyt@gmail.com` (provisioned)
- `soyebemon3666@gmail.com` (**still needs an Auth account** — provision in
  the console using the steps above)

On first login as an admin, `users/{uid}.role = "admin"` is written to
Firestore so the security rules can authorize subsequent admin actions.

### 3. (optional) Run the seed

See [Demo data](#demo-data) above. The seed script uses the client SDK and
**obeys security rules** — if rules forbid something, the seed catches it
instead of silently bypassing.

### 4. (optional) Use your own Firebase project

The repo ships pointed at a demo project so a fresh clone runs without any
account setup. To target your own Firebase project:

1. Create a Firebase project (Spark plan is enough), enable
   **Authentication → Email/Password** and **Firestore**.
2. Copy the Web SDK config values into `.env`:
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=…
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=…
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=…
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=…
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=…
   EXPO_PUBLIC_FIREBASE_APP_ID=…
   ```
3. Replace [google-services.json](google-services.json) (Android) and
   [GoogleService-Info.plist](GoogleService-Info.plist) (iOS) with the files
   from your Firebase project.
4. `firebase use <your-project-id>` then deploy rules + indexes (step 1).
5. Add your admin email to the allowlist in
   [src/lib/auth/admins.ts](src/lib/auth/admins.ts) and provision the Auth
   account (step 2).

---

## Architecture

```
src/
├── App.tsx                    # gesture root → providers → RootNavigator
├── design/tokens.ts           # palette / radii / shadows
├── components/
│   ├── ui/                    # primitives: Screen, Card, Button, Input, …
│   └── features/              # composed: ProductCard, WeatherWidget, …
├── screens/{Buyer,Seller,Admin,Auth}
├── navigation/
│   ├── RootNavigator.tsx      # state machine: splash / onboard / auth / role tabs
│   ├── AuthStack.tsx
│   ├── BuyerTabs.tsx          # Home, Orders, Profile
│   ├── SellerTabs.tsx         # Dashboard, Products, Orders, Profile
│   └── AdminTabs.tsx          # Dashboard, Users, Transactions
├── lib/
│   ├── firebase.ts            # JS SDK init w/ AsyncStorage persistence
│   ├── auth/                  # phoneEmail synth, admin allowlist, hooks
│   ├── data/                  # 64 districts + 7 categories (hardcoded)
│   ├── queries/               # TanStack Query hooks for products/orders/users/weather
│   ├── i18n/                  # i18n-js init + bn/en messages
│   └── utils/                 # format, image (compress→base64), validators (zod)
└── types/                     # User, Product, Order, District
```

### Auth model — synthetic email

There is no OTP. Phone numbers are transformed into synthetic emails so the
Firebase Email/Password provider can cover both phone and email logins under
one mechanism:

```
+8801712345678  →  8801712345678@krishibondhu.local
```

See [`src/lib/auth/phoneEmail.ts`](src/lib/auth/phoneEmail.ts). On signup the
synthetic email enforces uniqueness (Firebase throws `auth/email-already-in-use`
on duplicates).

**This is demo-grade only.** No phone-ownership verification — anyone can
claim any number. Replace with real OTP (Firebase Phone Auth or a BD-local
SMS gateway) before any public launch.

### Image storage — base64 in Firestore

Spark plan blocks Firebase Storage, so product photos are encoded as
compressed JPEG → base64 data URIs and stored inside the product doc:

1. `expo-image-picker` → local URI
2. `expo-image-manipulator`: resize longest edge to 1024px, JPEG quality 0.6
3. `FileSystem.readAsStringAsync(uri, { encoding: Base64 })`
4. Prefix with `data:image/jpeg;base64,`

Hard caps:

- ≤ 150 KB base64 per image (rejected client-side if larger after compression)
- ≤ 5 images per product (enforced both client-side and in Firestore rules)
- → ~750 KB/doc max, comfortably under Firestore's 1 MB limit

**Migration path** when moving off Spark: write a one-shot script that reads
each product doc, decodes images, uploads to Cloud Storage, and replaces
`images[]` with public URLs.

### Admin KPIs — on-read aggregation

No `/admin_meta` collection — Spark blocks Cloud Functions, so we cannot keep
aggregates fresh via triggers. Instead the Admin Dashboard computes KPIs at
read time:

- `totalUsers / totalProducts / totalOrders` → `getCountFromServer`
- `totalRevenue` → query orders where `status == "delivered"`, sum
  `totalPrice` client-side

Cached for 5 minutes via TanStack Query. Acceptable up to ~10K orders.

---

## End-to-end smoke test

Run after seed completes, on a real Android device + iOS simulator:

1. Splash → onboarding (3 slides) → role select.
2. **Buyer signup** with `+880 17190 00099` / `demo1234` → home → seeded
   products → search _"চাল"_ → filter by Bogura → tap a product → see
   `WeatherWidget` render → **Place Order** → quantity 5kg + address +
   confirm → land on Order History (status: pending).
3. **Switch device** → seller login (the seller who owns that product) → see
   new order in Pending tab → mark **Confirmed** → mark **Shipped**.
4. Buyer reloads OrderHistory → status now Shipped.
5. **Admin login** with whitelisted email → KPI cards reflect new user/order.
6. Toggle Bangla ↔ English mid-session — every screen reflows, **including
   form validation errors and image-uploader alerts**, and the locale
   persists across an app kill.
7. Kill + reopen app → still signed in.
8. Try second signup with same `+880 17190 00099` → rejected with
   _"এই নম্বর আগে থেকেই ব্যবহার করা হয়েছে"_.
9. Try admin login with non-whitelisted email → rejected.
10. Network off → graceful loading + error states; cached Firestore reads
    still render.
11. **Fertilizer flow:** seller logs in → Products → "+" → category dropdown
    shows Fertilizer (সার) → submit a fertilizer product. Buyer browses Home
    → fertilizer chip filters the list → tap product → "Read more on
    Wikipedia" row appears → tap it → device leaves the app and opens
    `en.wikipedia.org/wiki/Special:Search?search=…` in the system browser.

---

## Caveats

- **No phone-ownership verification.** Replace with real OTP before public
  launch. Tracked as v1.1 work.
- **OpenWeatherMap key is bundled into the JS** (Expo's `EXPO_PUBLIC_*`
  inlines at build time). Move to a server proxy if abuse becomes a concern.
- **`google-services.json` and `GoogleService-Info.plist` are committed**
  for demo convenience. They contain the Firebase project ID and API key,
  both of which are inherently client-side and protected by Firestore
  security rules — not "secret" in the traditional sense, but consider
  gitignoring them for a public repo.
- **No Cloud Functions, no Storage** — both require the Blaze plan. The
  workarounds (base64 images, on-read KPI aggregation, rules-only admin
  authorization) are documented above.

---

## Out of scope (deferred to v1.1+)

bKash / Nagad payments · real OTP · in-app chat · push notifications ·
ratings & reviews · returns / refunds · multi-product cart · product variants
· delivery tracking on map · dark mode · in-app analytics · Sentry crash
reporting · App Store / Play Store submissions.
