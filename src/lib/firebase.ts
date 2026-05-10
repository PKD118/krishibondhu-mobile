/**
 * Firebase JS SDK init for Expo managed.
 *
 * Why JS SDK (not @react-native-firebase): Spark plan + managed workflow + Expo Go
 * compatibility. JS SDK doesn't read google-services.json / GoogleService-Info.plist —
 * those files are kept around for the v1.1 migration to native Firebase.
 *
 * Why initializeAuth + getReactNativePersistence: default getAuth uses in-memory
 * persistence on RN, which signs the user out on every cold start. AsyncStorage
 * persistence keeps them signed in across app kills.
 *
 * Why env-with-fallback: each value is read from `EXPO_PUBLIC_FIREBASE_*` so a
 * self-hoster can drop in their own project via `.env`, while a cloned repo
 * still boots against the demo project without any setup. These are public
 * client-side credentials — they ship in the .apk/.ipa anyway. Real security
 * is enforced by `firestore.rules` plus the `admins.ts` allowlist.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";
// @ts-expect-error - getReactNativePersistence isn't in the public type defs but ships in the SDK
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyBhdaJYwTNJag_fP6LCAEkw0ojj-Nor4tc",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "krishibandhu-fdc33.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? "krishibandhu-fdc33",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "krishibandhu-fdc33.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "1071815601032",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? "1:1071815601032:ios:bbd12d934d23db72fda83d",
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = (() => {
  // initializeAuth throws on a second call — guard for fast refresh.
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Already initialized — fall back to getAuth on the same app.
    const { getAuth } = require("firebase/auth");
    return getAuth(app);
  }
})();

export const db = getFirestore(app);
