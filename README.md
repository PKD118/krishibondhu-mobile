# কৃষিবন্ধু · KRISHIBANDHU

A bilingual (Bangla-first) mobile marketplace connecting Bangladeshi farmers directly with buyers. Buyers browse regional produce and place cash-on-delivery orders, sellers manage inventory and incoming orders, and admins monitor platform activity—all across **21 screens** in a single React Native codebase.

I built this solo in TypeScript with **Expo SDK 54** and **Firebase** as a focused preparatory project to solidify my React Native, Expo, and state-management architecture ahead of building **GenFit** (a production AI fitness app shipped to the App Store). The UI is designed around a warm harvest palette (*ফসল উৎসব*) using DM Serif Display, Plus Jakarta Sans, and Hind Siliguri.

## At a Glance

* **Platforms:** iOS & Android (Expo managed workflow + EAS Build)

* **Languages:** Full Bangla (`BN`) and English (`EN`) support with instant runtime switching

* **Roles:** Buyer, Seller, and Admin behind a single state-driven navigator

* **Stack:** TypeScript, React Native, Expo SDK 54, NativeWind, Zustand, TanStack Query, Zod, Firebase (Auth & Firestore), `i18n-js`

## Engineering Decisions & Trade-offs

Because this build runs on Firebase's free Spark tier (which blocks Cloud Functions and Cloud Storage), several core systems had to be engineered around client-side and security-rule constraints:

* **6-Step Adaptive Image Compression (No Cloud Storage):** Product photos are compressed locally via `expo-image-manipulator` and stored as base64 strings directly inside Firestore documents. Early single-pass compression overshot the 150 KB cap on high-res iPhone originals and blocked sellers from listing. The uploader now walks a 6-step dimension and quality fallback so photos always succeed cleanly, capped at 5 images per product (\~750 KB max per doc) in both client validation and Firestore security rules.

* **Server-Side Order State Machine:** Rather than trusting the client to write arbitrary order statuses, Firestore rules strictly enforce valid transitions (`pending → confirmed → shipped → delivered`, with `cancelled` allowed only prior to shipment) and lock order creation to cash-on-delivery (`cod`) in `pending` state.

* **Render-Time Bilingual Validation:** Switching between Bangla and English mid-session updates every screen—including form errors and upload alerts—without stale strings. Zod schemas emit translation keys rather than hardcoded text, resolved at render time through a `tError()` helper.

* **On-Read Admin KPIs & Role Guarding:** Without Cloud Functions to maintain counter triggers, the Admin Dashboard aggregates user, product, and order counts via `getCountFromServer` and caches delivered revenue client-side for 5 minutes via TanStack Query. Admin access is gated by a server-checked `role == "admin"` rule rather than client-only checks.

## Features by Role

* **Buyer:** Browse and search produce in Bangla or English, filter by 64 Bangladesh districts and 8 categories (including fertilizers with one-tap external English Wikipedia lookup), view local weather context on listings, and track cash-on-delivery orders.

* **Seller:** Create and edit product listings with multi-step photo compression, track stock, and advance incoming orders through confirmation, shipping, and delivery.

* **Admin:** Monitor platform metrics, inspect user accounts, and audit order transactions across the marketplace.

## Architecture

```
src/
├── App.tsx                  # Gesture root, query/auth providers, RootNavigator
├── design/tokens.ts           # Harvest color palette, spacing, radii, shadows
├── components/
│   ├── ui/                    # Reusable primitives (Screen, Card, Button, Input)
│   └── features/              # Domain components (ProductCard, WeatherWidget)
├── screens/                   # Role-separated views: Auth, Buyer, Seller, Admin
├── navigation/                # State machine router + role-specific bottom tabs
├── lib/
│   ├── firebase.ts            # Firebase JS SDK init with AsyncStorage persistence
│   ├── auth/                  # Phone-to-email synthesis, admin allowlist, auth hooks
│   ├── data/                  # 64 districts & product categories
│   ├── queries/               # TanStack Query hooks (products, orders, users, weather)
│   ├── i18n/                  # i18n-js setup + BN/EN dictionaries
│   └── utils/                 # 6-step image compressor, Zod validators, formatters
└── types/                     # Shared TypeScript models (User, Product, Order)

```

## Local Setup

### 1. Install dependencies

```
yarn install

```

### 2. Configure environment variables

Copy the example environment file and add your Firebase and OpenWeatherMap keys:

```
cp .env.example .env

```

```
EXPO_PUBLIC_OWM_KEY=your_openweathermap_key
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id

```

### 3. Deploy Firestore rules & indexes

Create a Firebase project with **Email/Password Auth** and **Firestore** enabled, then deploy the security rules:

```
firebase use <your-project-id>
firebase deploy --only firestore:rules,firestore:indexes

```

### 4. Run the app

```
yarn start      # Start Expo dev server
yarn ios        # Run on iOS Simulator (macOS + Xcode)
yarn android    # Prebuild and run on Android device/emulator

```

### 5. Seed demo data (optional)

To populate sample sellers across Bogura, Rajshahi, and Khulna along with sample products and orders:

1. Create an admin user in **Firebase Console → Authentication** and add their email to `src/lib/auth/admins.ts`.

2. Run the idempotent seed script:

```
npm run seed

```

### Building a Standalone Android APK

To generate an installable release APK without needing Metro running:

```
eas build --platform android --profile preview

```

## Current Limitations & Production Roadmap

This is a functional closed-beta/demo build. Moving to a public production launch would require:

* **Real Phone OTP:** Phone login currently maps numbers to synthetic emails (`<number>@krishibondhu.local`) to run under Firebase's free Email/Password provider. Production requires Firebase Phone Auth or a local Bangladeshi SMS gateway.

* **Cloud Storage Migration:** Moving off the Spark tier allows migrating base64 product images to Cloud Storage buckets via a one-time batch script.

* **Local Mobile Payments:** Integrating bKash / Nagad alongside cash-on-delivery, plus push notifications for order status changes.
