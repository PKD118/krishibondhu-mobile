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
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";
// @ts-expect-error - getReactNativePersistence isn't in the public type defs but ships in the SDK
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBhdaJYwTNJag_fP6LCAEkw0ojj-Nor4tc",
  authDomain: "krishibandhu-fdc33.firebaseapp.com",
  projectId: "krishibandhu-fdc33",
  storageBucket: "krishibandhu-fdc33.firebasestorage.app",
  messagingSenderId: "1071815601032",
  appId: "1:1071815601032:ios:bbd12d934d23db72fda83d",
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
