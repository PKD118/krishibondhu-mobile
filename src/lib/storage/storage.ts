/**
 * Typed AsyncStorage wrapper.
 *
 * AsyncStorage chosen over MMKV because MMKV requires a custom dev client
 * (it's a native module). AsyncStorage works in Expo Go and dev builds —
 * keeps the demo loop tight. Performance is fine for the small number of
 * keys we store (locale, query cache snapshots).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

export const StorageKeys = {
  locale: "krishibondhu:locale",
  hasOnboarded: "krishibondhu:hasOnboarded",
  lastRole: "krishibondhu:lastRole",
} as const;

export const storage = {
  async get<T = unknown>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  },
  async set(key: string, value: unknown): Promise<void> {
    const serialized = typeof value === "string" ? value : JSON.stringify(value);
    await AsyncStorage.setItem(key, serialized);
  },
  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};
